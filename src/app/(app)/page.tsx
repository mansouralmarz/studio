"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import type { Post, User } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import Image from "next/image";
import { formatDistanceToNow } from "date-fns";
import { ImageIcon, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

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

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <h1 className="text-4xl font-headline font-bold">Timeline</h1>
      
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
                  <div>
                    <p className="font-bold">{post.author}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="px-4 pb-4 space-y-4">
                {post.text && <p className="whitespace-pre-wrap">{post.text}</p>}
                {post.imageUrl && (
                  <div className="relative aspect-video rounded-lg overflow-hidden border">
                    <Image
                      src={post.imageUrl}
                      alt="Post image"
                      layout="fill"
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
