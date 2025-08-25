
"use client";

import { useState, useEffect, ChangeEvent } from "react";
import { useAuth } from "@/hooks/use-auth";
import type { Post } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import Image from "next/image";
import { formatDistanceToNow } from "date-fns";
import { ImageIcon, Send, MoreHorizontal, Trash2, Edit, MessageSquare, Heart, X } from "lucide-react";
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
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";


function EditPostDialog({ post, onUpdate }: { post: Post, onUpdate: (updatedPost: Post) => void }) {
    const [text, setText] = useState(post.text || "");
    const [imageUris, setImageUris] = useState(post.imageUrls || []);
    const { updatePost } = useAuth();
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
        updatePost(updatedPost);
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
    const { deletePost } = useAuth();
    const { toast } = useToast();
    const [isOpen, setIsOpen] = useState(false);

    const handleDelete = () => {
        deletePost(postId);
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
    const { user, addPost } = useAuth();
    const [replyText, setReplyText] = useState("");
    const { toast } = useToast();

    const handleReply = () => {
        if (!replyText.trim() || !user) return;
        addPost({ text: replyText, parentId: postId });
        setReplyText("");
        onReply();
        toast({ title: "Reply sent!" });
    };
    
    return (
        <div className="flex gap-4 mt-4">
            <Avatar className="h-9 w-9">
              <AvatarImage src={user?.profilePictures?.[0]} data-ai-hint="profile picture" />
              <AvatarFallback>{user?.username.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="w-full space-y-2">
              <Textarea
                placeholder="Write a reply..."
                className="bg-muted border-0 focus-visible:ring-1 focus-visible:ring-primary text-sm"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                rows={2}
              />
              <div className="flex justify-end">
                <Button onClick={handleReply} disabled={!replyText.trim()} size="sm">
                  Reply <Send className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
        </div>
    );
}

function PostCard({ post, onUpdate, onDelete }: { post: Post, onUpdate: (updatedPost: Post) => void, onDelete: () => void }) {
    const { user, users, getReplies, canModerate, likePost } = useAuth();
    const [replies, setReplies] = useState<Post[]>([]);
    const [showReplyForm, setShowReplyForm] = useState(false);
    
    const isModerator = canModerate(post.author);
    const hasLiked = user ? post.likes?.includes(user.username) : false;

    const getUserAvatar = (username: string) => {
        const postAuthor = users.find(u => u.username === username);
        return postAuthor?.profilePictures?.[0] ?? "";
    };

    const fetchReplies = () => {
        setReplies(getReplies(post.id));
    };

    useEffect(() => {
        fetchReplies();
    }, [post.id, getReplies]);

    const handleReplySuccess = () => {
        fetchReplies();
        setShowReplyForm(false);
    };

    const handleLike = () => {
        if (!user) return;
        likePost(post.id);
        onUpdate({
            ...post,
            likes: hasLiked 
                ? post.likes?.filter(u => u !== user.username) 
                : [...(post.likes || []), user.username],
        });
    }

    return (
         <Card>
            <CardHeader className="p-4">
            <div className="flex items-center gap-3">
                <Avatar>
                <AvatarImage src={getUserAvatar(post.author)} data-ai-hint="profile picture"/>
                <AvatarFallback>{post.author.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-grow">
                <p className="font-bold">{post.author}</p>
                <p className="text-sm text-muted-foreground">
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
                {post.text && <p className="whitespace-pre-wrap">{post.text}</p>}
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
            <CardFooter className="px-4 py-2 border-t flex items-center gap-4">
                 <Button variant="ghost" size="sm" onClick={handleLike} disabled={!user}>
                    <Heart className={cn("h-4 w-4 mr-2", hasLiked && "text-red-500 fill-current")} />
                    Like
                </Button>
                 <Button variant="ghost" size="sm" onClick={() => setShowReplyForm(!showReplyForm)}>
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Reply
                </Button>
                <span className="text-xs text-muted-foreground">
                    {post.likes?.length || 0} {post.likes?.length === 1 ? 'like' : 'likes'}
                </span>
                 {replies.length > 0 && <span className="text-xs text-muted-foreground">{replies.length} {replies.length === 1 ? 'reply' : 'replies'}</span>}
            </CardFooter>
            
            {(showReplyForm || replies.length > 0) && (
                 <div className="p-4 pt-0">
                    {showReplyForm && <ReplyForm postId={post.id} onReply={handleReplySuccess} />}
                    {replies.length > 0 && (
                        <div className="space-y-3 mt-4 ml-4 pl-4 border-l">
                            {replies.map(reply => (
                                <div key={reply.id} className="flex gap-3">
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage src={getUserAvatar(reply.author)} data-ai-hint="profile picture" />
                                        <AvatarFallback>{reply.author.charAt(0).toUpperCase()}</AvatarFallback>
                                    </Avatar>
                                    <div className="bg-muted rounded-lg p-3 flex-1">
                                        <div className="flex items-baseline gap-2">
                                            <p className="font-bold text-sm">{reply.author}</p>
                                             <p className="text-xs text-muted-foreground">
                                                {formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true })}
                                            </p>
                                        </div>
                                        <p className="text-sm mt-1">{reply.text}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                 </div>
            )}
        </Card>
    );
}

function CreatePostDialog({ onPost }: { onPost: () => void }) {
    const { addPost } = useAuth();
    const [newPostText, setNewPostText] = useState("");
    const [imageUris, setImageUris] = useState<string[]>([]);
    const { toast } = useToast();
    const [isPostDialogOpen, setIsPostDialogOpen] = useState(false);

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
            setIsPostDialogOpen(true);
        }
    };
    
    const removeImage = (index: number) => {
        setImageUris(prev => prev.filter((_, i) => i !== index));
    }

    const handlePost = () => {
        if (!newPostText.trim() && imageUris.length === 0) {
            toast({ variant: "destructive", title: "Post cannot be empty." });
            return;
        };
        addPost({ text: newPostText, imageUrls: imageUris });
        resetAndClose();
        onPost();
        toast({ title: "Post created!" });
    };
    
    const openPostDialog = () => {
        if(newPostText.trim() || imageUris.length > 0) {
            setIsPostDialogOpen(true);
        }
    }
    
    const resetAndClose = () => {
        setIsPostDialogOpen(false);
        setTimeout(() => {
            setNewPostText("");
            setImageUris([]);
        }, 300);
    }

    return (
        <>
            <div className="w-full space-y-2">
                <Textarea
                    placeholder="What's on your mind?"
                    className="bg-background border-0 focus-visible:ring-1 focus-visible:ring-primary"
                    value={newPostText}
                    onChange={(e) => setNewPostText(e.target.value)}
                    onFocus={() => { if(newPostText) setIsPostDialogOpen(true); }}
                />
                <div className="flex justify-between items-center">
                    <div className="flex gap-4">
                        <Label htmlFor="post-image-upload" className="cursor-pointer">
                            <ImageIcon className="text-muted-foreground" />
                        </Label>
                        <Input id="post-image-upload" type="file" accept="image/*" className="hidden" onChange={handleFileChange} multiple />
                    </div>
                    <Button onClick={openPostDialog} disabled={!newPostText.trim() && imageUris.length === 0}>
                        Post <Send className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            </div>
            
            <Dialog open={isPostDialogOpen} onOpenChange={setIsPostDialogOpen}>
                <DialogContent onEscapeKeyDown={resetAndClose} onPointerDownOutside={resetAndClose}>
                    <DialogHeader>
                        <DialogTitle>Create Post</DialogTitle>
                    </DialogHeader>
                    <Textarea
                        placeholder="What's on your mind?"
                        className="min-h-[120px]"
                        value={newPostText}
                        onChange={(e) => setNewPostText(e.target.value)}
                    />
                    
                    <div className="grid grid-cols-2 gap-2">
                        {imageUris.map((uri, index) => (
                            <div key={index} className="relative">
                                <Image 
                                    src={uri} 
                                    alt={`Preview ${index}`} 
                                    width={200} 
                                    height={200} 
                                    className="rounded-md object-contain"
                                 />
                                 <Button variant="destructive" size="icon" className="absolute top-1 right-1 h-6 w-6" onClick={() => removeImage(index)}>
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
                    </div>
                    
                    {imageUris.length < 2 && (
                         <div className="grid w-full max-w-sm items-center gap-1.5">
                            <Label htmlFor="post-image-upload-dialog">Add Image</Label>
                            <Input id="post-image-upload-dialog" type="file" accept="image/*" onChange={handleFileChange} multiple />
                        </div>
                    )}


                    <DialogFooter>
                        <Button variant="ghost" onClick={resetAndClose}>Cancel</Button>
                        <Button onClick={handlePost} disabled={!newPostText.trim() && imageUris.length === 0}>Post</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}


export default function TimelinePage() {
  const { user, getPosts } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);

  const fetchPosts = () => {
      setPosts(getPosts());
  };

  useEffect(() => {
    fetchPosts();
  }, [getPosts]);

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
              <AvatarFallback>{user?.username.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <CreatePostDialog onPost={handlePostCreated} />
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
            <p>Be the first to share something on the timeline.</p>
          </div>
        )}
      </div>
    </div>
  );
}
