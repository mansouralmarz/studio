

"use client";

import { useState, ChangeEvent, useRef, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import type { Post, User } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import Image from "next/image";
import { formatDistanceToNow } from "date-fns";
import { ImagePlus, Send, MoreHorizontal, Trash2, Edit, MessageSquare, Heart, X, CornerDownRight, User as UserIcon, ShieldQuestion } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { LinkifiedText } from "@/components/linkified-text";
import Link from 'next/link';
import { Checkbox } from "@/components/ui/checkbox";


function EditPostDialog({ post, onUpdate }: { post: Post, onUpdate: (updatedPost: Post) => void }) {
    const [text, setText] = useState(post.text || "");
    const [imageUris, setImageUris] = useState(post.imageUrls || []);
    const { dispatch } = useAuth();
    const { toast } = useToast();
    const [isOpen, setIsOpen] = useState(false);

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            if (imageUris.length + e.target.files.length > 2) {
                toast({ variant: "destructive", title: "You can upload a maximum of 2 images." });
                return;
            }
            Array.from(e.target.files).forEach(file => {
                 const reader = new FileReader();
                reader.onload = (loadEvent) => {
                    const result = loadEvent.target?.result as string;
                    setImageUris(prev => [...prev, result]);
                };
                reader.readAsDataURL(file);
            })
        }
    };
    
    const removeImage = (index: number) => {
        setImageUris(prev => prev.filter((_, i) => i !== index));
    }


    const handleSave = () => {
        if (!text.trim() && imageUris.length === 0) {
            toast({ variant: "destructive", title: "Post cannot be empty." });
            return;
        }
        const updatedPost = { ...post, text, imageUrls: imageUris };
        dispatch({ type: 'UPDATE_POST', payload: { updatedPost } });
        onUpdate(updatedPost);
        toast({ title: "Post updated!" });
        setIsOpen(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DropdownMenuItem onSelect={(e) => { e.preventDefault(); setIsOpen(true); }}>
                <Edit className="mr-2 h-4 w-4" />
                <span>Edit</span>
            </DropdownMenuItem>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit Post</DialogTitle>
                </DialogHeader>
                <Textarea 
                    value={text} 
                    onChange={(e) => setText(e.target.value)} 
                    className="min-h-[120px]"
                    placeholder="What's on your mind?"
                />
                
                <div className="grid grid-cols-2 gap-2">
                    {imageUris.map((uri, index) => (
                        <div key={index} className="relative">
                            <Image src={uri} alt="Preview" width={200} height={200} className="rounded-md object-contain" />
                            <Button variant="destructive" size="icon" className="absolute top-1 right-1 h-6 w-6" onClick={() => removeImage(index)}>
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                    ))}
                </div>
                
                <div className="grid w-full max-w-sm items-center gap-1.5">
                    <Label htmlFor="picture-edit">Image</Label>
                    <Input id="picture-edit" type="file" accept="image/*" onChange={handleFileChange} multiple disabled={imageUris.length >= 2} />
                </div>

                <DialogFooter>
                    <Button variant="ghost" onClick={() => setIsOpen(false)}>Cancel</Button>
                    <Button onClick={handleSave}>Save Changes</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}


function DeletePostAlert({ postId, onDeleted }: { postId: string, onDeleted: () => void }) {
    const { dispatch } = useAuth();
    const { toast } = useToast();
    const [isOpen, setIsOpen] = useState(false);

    const handleDelete = () => {
        dispatch({ type: 'DELETE_POST', payload: { postId } });
        toast({ title: "Post deleted" });
        onDeleted();
        setIsOpen(false);
    };

    return (
        <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
            <DropdownMenuItem onSelect={(e) => { e.preventDefault(); setIsOpen(true); }} className="text-destructive focus:text-destructive focus:bg-destructive/10">
                <Trash2 className="mr-2 h-4 w-4" />
                <span>Delete</span>
            </DropdownMenuItem>
             <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete this post.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}

function ReplyForm({ postId, onReply }: { postId: string, onReply: () => void }) {
    const { state, dispatch } = useAuth();
    const { currentUser: user } = state;
    const [replyText, setReplyText] = useState("");
    const [isAnonymous, setIsAnonymous] = useState(false);
    const { toast } = useToast();

    const handleReply = () => {
        if (!replyText.trim() || !user) return;
        const newPost: Post = {
            id: Date.now().toString(),
            author: user.username,
            text: replyText,
            createdAt: new Date().toISOString(),
            parentId: postId,
            likes: [],
            isAnonymous: isAnonymous,
        };
        dispatch({ type: 'ADD_POST', payload: { post: newPost } });
        setReplyText("");
        setIsAnonymous(false);
        onReply();
        toast({ title: "Reply sent!" });
    };
    
    return (
        <div className="flex gap-4 mt-4">
            <Avatar className="h-9 w-9">
              <AvatarImage src={isAnonymous ? undefined : user?.profilePictures?.[0]} data-ai-hint="profile picture" />
               <AvatarFallback>
                    {isAnonymous ? <ShieldQuestion /> : <>{user?.name?.charAt(0).toUpperCase() || user?.username.charAt(0).toUpperCase()}</>}
                </AvatarFallback>
            </Avatar>
            <div className="w-full space-y-2">
              <Textarea
                placeholder="Write a reply..."
                className="bg-muted border-0 focus-visible:ring-1 focus-visible:ring-primary text-sm"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                rows={2}
              />
              <div className="flex justify-between items-center">
                 <div className="flex items-center space-x-2">
                    <Checkbox id={`anonymous-reply-${postId}`} checked={isAnonymous} onCheckedChange={(checked) => setIsAnonymous(checked as boolean)} />
                    <label
                        htmlFor={`anonymous-reply-${postId}`}
                        className="text-xs font-medium leading-none text-muted-foreground peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                        Reply Anonymously
                    </label>
                </div>
                <Button onClick={handleReply} disabled={!replyText.trim()} size="sm">
                  Reply <Send className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
        </div>
    );
}

function PostCard({ post, onUpdate, onDelete }: { post: Post, onUpdate: (updatedPost: Post) => void, onDelete: () => void }) {
    const { state, dispatch } = useAuth();
    const { currentUser: user, users } = state;
    const [replies, setReplies] = useState<Post[]>([]);
    const [isReplyFormOpen, setReplyFormOpen] = useState(false);
    const [areRepliesVisible, setRepliesVisible] = useState(false);
    
    const postAuthor = users.find(u => u.username === post.author);

    const canModerate = (authorUsername: string) => {
        if (!user) return false;
        if (user.role === 'admin') return true;
        return user.username === authorUsername;
    };
    const isModerator = canModerate(post.author);

    const hasLiked = user ? post.likes?.includes(user.username) : false;
    
    const getUser = (username: string): User | undefined => {
        return users.find(u => u.username === username);
    };

    const fetchReplies = () => {
        setReplies(state.posts.filter(p => p.parentId === post.id)
          .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()));
    };

    useEffect(() => {
        fetchReplies();
    }, [post.id, state.posts]);

    const handleReplySuccess = () => {
        fetchReplies();
        // Do not automatically open reply form or show replies
        // Let the user click to see them
        setReplyFormOpen(false);
    };

    const handleLike = () => {
        if (!user) return;
        dispatch({ type: 'LIKE_POST', payload: { postId: post.id, username: user.username } });
        onUpdate({
            ...post,
            likes: hasLiked 
                ? post.likes?.filter(u => u !== user.username) 
                : [...(post.likes || []), user.username],
        });
    }

    if (!postAuthor) return null;
    
    const isAnonymous = post.isAnonymous;
    const authorDisplayName = isAnonymous ? "Anonymous" : postAuthor.name || postAuthor.username;
    const authorUsername = isAnonymous ? null : `@${postAuthor.username}`;
    const authorAvatar = isAnonymous ? null : postAuthor.profilePictures?.[0];
    const AuthorAvatarFallback = () => isAnonymous ? <ShieldQuestion /> : <>{postAuthor.name?.charAt(0).toUpperCase() || postAuthor.username.charAt(0).toUpperCase()}</>;
    const AuthorLinkWrapper = ({ children }: { children: React.ReactNode }) => 
        isAnonymous ? <>{children}</> : <Link href={`/profile/${postAuthor.username}`}>{children}</Link>;


    return (
         <Card>
            <CardHeader className="p-4">
            <div className="flex items-center gap-3">
                <AuthorLinkWrapper>
                    <Avatar>
                        <AvatarImage src={authorAvatar || undefined} data-ai-hint="profile picture"/>
                        <AvatarFallback><AuthorAvatarFallback /></AvatarFallback>
                    </Avatar>
                </AuthorLinkWrapper>
                <div className="flex-grow">
                     <AuthorLinkWrapper>
                        <span className={cn("font-bold", !isAnonymous && "hover:underline")}>
                            {authorDisplayName}
                        </span>
                    </AuthorLinkWrapper>
                    <p className="text-sm text-muted-foreground">
                        {authorUsername && (
                             <AuthorLinkWrapper>
                                <span className={cn(!isAnonymous && "hover:underline")}>{authorUsername}</span>
                            </AuthorLinkWrapper>
                        )}
                        {authorUsername && ' \u2022 '}
                        {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                    </p>
                </div>
                {isModerator && (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                    <EditPostDialog post={post} onUpdate={onUpdate} />
                    <DeletePostAlert postId={post.id} onDeleted={onDelete} />
                    </DropdownMenuContent>
                </DropdownMenu>
                )}
            </div>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-4">
                <p className="whitespace-pre-wrap"><LinkifiedText text={post.text} /></p>
                {post.imageUrls && post.imageUrls.length > 0 && (
                     <div className={cn(
                        "grid gap-2",
                        post.imageUrls.length === 1 ? "grid-cols-1" : "grid-cols-2",
                    )}>
                        {post.imageUrls.map((url, index) => (
                             <div key={index} className="relative aspect-video rounded-lg overflow-hidden border">
                                <Image
                                    src={url}
                                    alt={`Post content ${index + 1}`}
                                    fill
                                    objectFit="cover"
                                    data-ai-hint="social media post"
                                />
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
            
            <Collapsible open={areRepliesVisible || isReplyFormOpen} onOpenChange={(open) => {
                 if (!open) {
                    setRepliesVisible(false);
                    setReplyFormOpen(false);
                 }
            }}>
                <CardFooter className="px-4 py-2 border-t flex items-center gap-1">
                    <Button variant="ghost" size="sm" onClick={handleLike} disabled={!user}>
                        <Heart className={cn("h-4 w-4 mr-2", hasLiked && "text-red-500 fill-current")} />
                        {post.likes?.length || 0}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setReplyFormOpen(!isReplyFormOpen)}>
                        <MessageSquare className="h-4 w-4 mr-2" />
                        Reply
                    </Button>
                    {replies.length > 0 && (
                        <CollapsibleTrigger asChild>
                            <Button variant="ghost" size="sm" onClick={() => setRepliesVisible(!areRepliesVisible)}>
                                <CornerDownRight className="h-4 w-4 mr-2" />
                                {replies.length} {replies.length === 1 ? 'reply' : 'replies'}
                            </Button>
                        </CollapsibleTrigger>
                    )}
                </CardFooter>
                 <CollapsibleContent>
                     <div className="p-4 pt-0">
                        {isReplyFormOpen && <ReplyForm postId={post.id} onReply={handleReplySuccess} />}
                        {areRepliesVisible && replies.length > 0 && (
                             <div className="space-y-3 mt-4 ml-4 pl-4 border-l">
                                {replies.map(reply => {
                                    const replyAuthorUser = getUser(reply.author);
                                    if (!replyAuthorUser) return null;
                                    
                                    const isReplyAnonymous = reply.isAnonymous;
                                    const replyAuthorDisplayName = isReplyAnonymous ? "Anonymous" : replyAuthorUser.name || replyAuthorUser.username;
                                    const replyAuthorAvatar = isReplyAnonymous ? null : replyAuthorUser.profilePictures?.[0];
                                    const ReplyAuthorAvatarFallback = () => isReplyAnonymous ? <ShieldQuestion /> : <>{replyAuthorUser.name?.charAt(0).toUpperCase() || replyAuthorUser.username.charAt(0).toUpperCase()}</>;
                                    const ReplyAuthorLinkWrapper = ({ children }: { children: React.ReactNode }) => 
                                        isReplyAnonymous ? <>{children}</> : <Link href={`/profile/${replyAuthorUser.username}`}>{children}</Link>;

                                    return (
                                        <div key={reply.id} className="flex gap-3">
                                            <ReplyAuthorLinkWrapper>
                                                <Avatar className="h-8 w-8">
                                                    <AvatarImage src={replyAuthorAvatar || undefined} data-ai-hint="profile picture" />
                                                    <AvatarFallback><ReplyAuthorAvatarFallback /></AvatarFallback>
                                                </Avatar>
                                            </ReplyAuthorLinkWrapper>
                                            <div className="bg-muted rounded-lg p-3 flex-1">
                                                <div className="flex items-baseline gap-2">
                                                     <ReplyAuthorLinkWrapper>
                                                        <span className={cn("font-bold text-sm", !isReplyAnonymous && "hover:underline")}>
                                                            {replyAuthorDisplayName}
                                                        </span>
                                                    </ReplyAuthorLinkWrapper>
                                                     <p className="text-xs text-muted-foreground">
                                                        {formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true })}
                                                    </p>
                                                </div>
                                                <p className="text-sm mt-1"><LinkifiedText text={reply.text} /></p>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                     </div>
                </CollapsibleContent>
            </Collapsible>
        </Card>
    );
}

function CreatePostForm({ onPost }: { onPost: () => void }) {
    const { state, dispatch } = useAuth();
    const { currentUser: user } = state;
    const [newPostText, setNewPostText] = useState("");
    const [imageUris, setImageUris] = useState<string[]>([]);
    const [isAnonymous, setIsAnonymous] = useState(false);
    const { toast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            if (imageUris.length + e.target.files.length > 2) {
                toast({ variant: "destructive", title: "You can upload a maximum of 2 images." });
                return;
            }
            const files = Array.from(e.target.files);
            files.forEach(file => {
                const reader = new FileReader();
                reader.onload = (loadEvent) => {
                    const result = loadEvent.target?.result as string;
                    setImageUris(prev => [...prev, result]);
                };
                reader.readAsDataURL(file);
            });
        }
    };
    
    const removeImage = (index: number) => {
        setImageUris(prev => prev.filter((_, i) => i !== index));
        // Reset file input to allow re-selection of the same file
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }

    const handlePost = () => {
        if (!newPostText.trim() && imageUris.length === 0) {
            toast({ variant: "destructive", title: "Post cannot be empty." });
            return;
        };
        if (!user) return;
        const newPost: Post = {
            id: Date.now().toString(),
            author: user.username,
            text: newPostText,
            imageUrls: imageUris,
            createdAt: new Date().toISOString(),
            parentId: null,
            likes: [],
            isAnonymous: isAnonymous,
        };
        dispatch({ type: 'ADD_POST', payload: { post: newPost } });
        resetForm();
        onPost();
        toast({ title: "Post created!" });
    };
    
    const resetForm = () => {
        setNewPostText("");
        setImageUris([]);
        setIsAnonymous(false);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }

    return (
        <div className="w-full space-y-4">
            <Textarea
                placeholder="What's on your mind?"
                className="bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0 min-h-[80px]"
                value={newPostText}
                onChange={(e) => setNewPostText(e.target.value)}
            />
            
            {imageUris.length > 0 && (
                <div className="grid grid-cols-2 gap-2">
                    {imageUris.map((uri, index) => (
                        <div key={index} className="relative">
                            <Image 
                                src={uri} 
                                alt={`Preview ${index}`} 
                                width={200} 
                                height={200} 
                                className="w-full h-auto rounded-md object-contain border"
                             />
                             <Button variant="destructive" size="icon" className="absolute top-1 right-1 h-6 w-6" onClick={() => removeImage(index)}>
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                    ))}
                </div>
            )}
            
            <div className="flex justify-between items-center">
                <div className="flex gap-4 items-center">
                    <Label htmlFor="post-image-upload" className={cn("cursor-pointer", imageUris.length >= 2 && "cursor-not-allowed opacity-50")}>
                        <ImagePlus className="text-muted-foreground" />
                    </Label>
                    <Input 
                        id="post-image-upload" 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handleFileChange} 
                        multiple
                        disabled={imageUris.length >= 2}
                        ref={fileInputRef}
                    />
                    <div className="flex items-center space-x-2">
                        <Checkbox id="anonymous" checked={isAnonymous} onCheckedChange={(checked) => setIsAnonymous(checked as boolean)} />
                        <label
                            htmlFor="anonymous"
                            className="text-sm font-medium leading-none text-muted-foreground peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                            Post Anonymously
                        </label>
                    </div>
                </div>
                <Button onClick={handlePost} disabled={!newPostText.trim() && imageUris.length === 0}>
                    Post <Send className="ml-2 h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}


export default function FeedPage() {
  const { state } = useAuth();
  const { currentUser: user, posts: allPosts } = state;
  const [posts, setPosts] = useState<Post[]>([]);

  const fetchPosts = () => {
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
    const filteredPosts = (allPosts || []).filter(p => !p.parentId && new Date(p.createdAt) > threeDaysAgo)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    setPosts(filteredPosts);
  };

  useEffect(() => {
    fetchPosts();
  }, [allPosts]);

  const handlePostCreated = () => {
    fetchPosts();
  };
  
  const handlePostUpdate = (updatedPost: Post) => {
     setPosts(currentPosts => currentPosts.map(p => p.id === updatedPost.id ? updatedPost : p));
  }

  const handlePostDelete = () => {
    fetchPosts();
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-20">
      {/* Create Post */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-4">
            <Avatar>
              <AvatarImage src={user?.profilePictures?.[0]} data-ai-hint="profile picture" />
              <AvatarFallback>{user?.name?.charAt(0).toUpperCase() || user?.username.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <CreatePostForm onPost={handlePostCreated} />
          </div>
        </CardContent>
      </Card>
      
      {/* Posts Feed */}
      <div className="space-y-6">
        {posts.length > 0 ? (
          posts.map((post) => (
            <PostCard key={post.id} post={post} onUpdate={handlePostUpdate} onDelete={handlePostDelete} />
          ))
        ) : (
          <div className="text-center py-16 text-muted-foreground">
            <p className="font-bold text-lg">It's quiet here...</p>
            <p>Be the first to share something on the feed.</p>
          </div>
        )}
      </div>
    </div>
  );
}


