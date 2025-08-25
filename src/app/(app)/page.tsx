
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
import { ImageIcon, VideoIcon, Send, MoreHorizontal, Trash2, Edit, MessageSquare, Heart } from "lucide-react";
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
    const [imageUri, setImageUri] = useState(post.imageUrl || "");
    const { updatePost } = useAuth();
    const { toast } = useToast();
    const [isOpen, setIsOpen] = useState(false);

    const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (loadEvent) => {
                setImageUri(loadEvent.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = () => {
        if (!text.trim() && !imageUri.trim()) {
            toast({ variant: "destructive", title: "Post cannot be empty." });
            return;
        }
        const updatedPost = { ...post, text, imageUrl: imageUri };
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
                
                {imageUri && <Image src={imageUri} alt="Preview" width={400} height={400} className="rounded-md object-contain" />}
                
                <div className="grid w-full max-w-sm items-center gap-1.5">
                    <Label htmlFor="picture">Image</Label>
                    <Input id="picture" type="file" accept="image/*" onChange={handleFileChange} />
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
        // We rely on the parent component re-rendering to see the change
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
                {post.imageUrl && (
                    <div className="relative aspect-video rounded-lg overflow-hidden border">
                    <Image
                        src={post.imageUrl}
                        alt="Post content"
                        fill
                        objectFit="cover"
                        data-ai-hint="social media post"
                    />
                    </div>
                )}
                 {post.videoUrl && (
                    <div className="relative aspect-video rounded-lg overflow-hidden border">
                        <video
                            src={post.videoUrl}
                            controls
                            className="w-full h-full object-contain"
                            data-ai-hint="social media video"
                        />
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
    const [imageUri, setImageUri] = useState<string | null>(null);
    const [videoUri, setVideoUri] = useState<string | null>(null);
    const { toast } = useToast();
    const [isPostDialogOpen, setIsPostDialogOpen] = useState(false);

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>, fileType: 'image' | 'video') => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (loadEvent) => {
                const result = loadEvent.target?.result as string;
                if (fileType === 'image') {
                    setImageUri(result);
                    setVideoUri(null); // Ensure only one media type is selected
                } else {
                    setVideoUri(result);
                    setImageUri(null); // Ensure only one media type is selected
                }
                setIsPostDialogOpen(true); // Open dialog when file is selected
            };
            reader.readAsDataURL(file);
        }
    };
    

    const handlePost = () => {
        if (!newPostText.trim() && !imageUri && !videoUri) {
            toast({ variant: "destructive", title: "Post cannot be empty." });
            return;
        };
        addPost({ text: newPostText, imageUrl: imageUri || undefined, videoUrl: videoUri || undefined });
        resetAndClose();
        onPost();
        toast({ title: "Post created!" });
    };
    
    const openPostDialog = () => {
        // Open dialog if there's text or any media selected
        if(newPostText.trim() || imageUri || videoUri) {
            setIsPostDialogOpen(true);
        }
    }
    
    const resetAndClose = () => {
        setIsPostDialogOpen(false);
        // Delay reset to avoid flicker
        setTimeout(() => {
            setNewPostText("");
            setImageUri(null);
            setVideoUri(null);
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
                        <Input id="post-image-upload" type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, 'image')} />
                        <Label htmlFor="post-video-upload" className="cursor-pointer">
                            <VideoIcon className="text-muted-foreground" />
                        </Label>
                        <Input id="post-video-upload" type="file" accept="video/*" className="hidden" onChange={(e) => handleFileChange(e, 'video')} />
                    </div>
                    <Button onClick={openPostDialog} disabled={!newPostText.trim() && !imageUri && !videoUri}>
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
                    {imageUri && (
                        <div className="flex flex-col gap-2">
                            <Label>Preview</Label>
                            <Image 
                                src={imageUri} 
                                alt="Preview" 
                                width={400} 
                                height={400} 
                                className="rounded-md object-contain"
                             />
                        </div>
                    )}
                    {videoUri && (
                        <div className="flex flex-col gap-2">
                            <Label>Preview</Label>
                            <video
                                src={videoUri}
                                controls
                                className="w-full rounded-md object-contain"
                            />
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="ghost" onClick={resetAndClose}>Cancel</Button>
                        <Button onClick={handlePost} disabled={!newPostText.trim() && !imageUri && !videoUri}>Post</Button>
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

    