
"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import type { Post } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import Image from "next/image";
import { formatDistanceToNow } from "date-fns";
import { ImageIcon, Send, MoreHorizontal, Trash2, Edit } from "lucide-react";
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


function EditPostDialog({ post, onUpdate }: { post: Post, onUpdate: (updatedPost: Post) => void }) {
    const [text, setText] = useState(post.text || "");
    const { updatePost } = useAuth();
    const { toast } = useToast();
    const [isOpen, setIsOpen] = useState(false);

    const handleSave = () => {
        if (!text.trim()) {
            toast({ variant: "destructive", title: "Post cannot be empty." });
            return;
        }
        const updatedPost = { ...post, text };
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
                />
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



export default function TimelinePage() {
  const { user, users, getPosts, addPost } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPostText, setNewPostText] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    setPosts(getPosts());
  }, [getPosts]);

  const handlePost = () => {
    if (!newPostText.trim() || !user) return;
    addPost({ text: newPostText });
    setNewPostText("");
    setPosts(getPosts()); // Refresh posts
    toast({ title: "Post created!" });
  };
  
  const getUserAvatar = (username: string) => {
    const postAuthor = users.find(u => u.username === username);
    return postAuthor?.profilePictures?.[0] ?? "";
  }

  const handlePostUpdate = (updatedPost: Post) => {
     setPosts(currentPosts => currentPosts.map(p => p.id === updatedPost.id ? updatedPost : p));
  }

  const handlePostDelete = () => {
    setPosts(getPosts());
  }
  
  const canModerate = (postAuthor: string) => {
    if (!user) return false;
    if (user.role === 'admin') return true;
    return user.username === postAuthor;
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
            <div className="w-full space-y-2">
              <Textarea
                placeholder="What's on your mind?"
                className="bg-background border-0 focus-visible:ring-1 focus-visible:ring-primary"
                value={newPostText}
                onChange={(e) => setNewPostText(e.target.value)}
              />
              <div className="flex justify-between items-center">
                 <Button variant="ghost" size="icon" disabled>
                    <ImageIcon className="text-muted-foreground" />
                 </Button>
                <Button onClick={handlePost} disabled={!newPostText.trim()}>
                  Post <Send className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Posts Feed */}
      <div className="space-y-6">
        {posts.length > 0 ? (
          posts.map((post) => (
            <Card key={post.id}>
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
                  {canModerate(post.author) && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <EditPostDialog post={post} onUpdate={handlePostUpdate} />
                        <DeletePostAlert postId={post.id} onDeleted={handlePostDelete} />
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
                      alt="Post image"
                      fill
                      objectFit="cover"
                      data-ai-hint="social media post"
                    />
                  </div>
                )}
              </CardContent>
            </Card>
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
