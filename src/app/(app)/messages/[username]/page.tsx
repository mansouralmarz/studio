
"use client";

import { useState, useEffect, useRef, ChangeEvent } from 'react';
import { useAuth } from '@/hooks/use-auth';
import type { Message, User } from '@/lib/types';
import { notFound, useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';
import { Send, ArrowLeft, Image as ImageIcon, X, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { LinkifiedText } from '@/components/linkified-text';
import Image from 'next/image';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';


function DeleteConversationAlert({ username, onDeleted }: { username: string, onDeleted: () => void }) {
    const { deleteConversation } = useAuth();
    const { toast } = useToast();

    const handleDelete = () => {
        deleteConversation(username);
        toast({ title: "Conversation deleted", description: "The chat history has been cleared." });
        onDeleted();
    };

    return (
        <AlertDialog>
            <AlertDialogTrigger asChild>
                 <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive hover:bg-destructive/10">
                    <Trash2 className="h-5 w-5" />
                </Button>
            </AlertDialogTrigger>
             <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This will permanently delete the conversation with <span className="font-bold">@{username}</span> for both you and them. This action cannot be undone.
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

export default function ConversationPage() {
  const params = useParams();
  const username = typeof params.username === 'string' ? params.username : '';
  const { user: currentUser, users, getMessages, addMessage, getUser, markConversationAsRead } = useAuth();
  const [otherUser, setOtherUser] = useState<User | null | undefined>(undefined);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessageText, setNewMessageText] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (username) {
        const user = getUser(username);
        setOtherUser(user);
        if (currentUser && user) {
        setMessages(getMessages(user.username));
        markConversationAsRead(user.username);
        }
    }
  }, [username, users, currentUser, getMessages, getUser, markConversationAsRead]);

  useEffect(() => {
    // Scroll to bottom
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight });
    }
  }, [messages]);

  const handleSendMessage = () => {
    if ((!newMessageText.trim() && !imageUri) || !currentUser || !otherUser) return;
    addMessage(otherUser.username, { text: newMessageText, imageUrl: imageUri || undefined });
    setMessages(getMessages(otherUser.username)); // Refresh messages
    setNewMessageText('');
    setImageUri(null);
    if(fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            setImageUri(event.target?.result as string);
        };
        reader.readAsDataURL(file);
    }
  };

  const onConversationDeleted = () => {
      router.push('/messages');
  }

  if (otherUser === undefined) return <div className="text-center">Loading...</div>;
  if (otherUser === null) return notFound();

  return (
    <Card className="h-full flex flex-col">
      <div className="p-4 border-b flex items-center gap-4">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => router.push('/messages')}>
              <ArrowLeft />
          </Button>
          <Avatar>
              <AvatarImage src={otherUser.profilePictures?.[0]} data-ai-hint="profile picture" />
              <AvatarFallback>{otherUser.username.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex-grow">
            <h3 className="text-xl font-bold font-headline">{otherUser.username}</h3>
          </div>
          <DeleteConversationAlert username={otherUser.username} onDeleted={onConversationDeleted} />
      </div>
      <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
          <div className="space-y-4">
              {messages.map((msg) => (
                  <div
                      key={msg.id}
                      className={cn(
                          "flex items-end gap-2 max-w-lg",
                          msg.sender === currentUser?.username ? 'ml-auto flex-row-reverse' : 'mr-auto'
                      )}
                  >
                      <div className={cn(
                          "rounded-lg px-3 py-2",
                           msg.sender === currentUser?.username ? 'bg-primary text-primary-foreground' : 'bg-muted'
                      )}>
                           {msg.imageUrl && (
                                <Image
                                    src={msg.imageUrl}
                                    alt="Sent image"
                                    width={300}
                                    height={300}
                                    className="rounded-md object-cover mb-2"
                                    data-ai-hint="private message image"
                                />
                            )}
                          {msg.text && <p className="whitespace-pre-wrap"><LinkifiedText text={msg.text} /></p>}
                          <p className="text-xs opacity-70 mt-1 text-right">
                              {format(new Date(msg.createdAt), 'p')}
                          </p>
                      </div>
                  </div>
              ))}
          </div>
      </ScrollArea>
      <div className="p-4 border-t space-y-2">
        {imageUri && (
            <div className="relative w-fit">
                <Image src={imageUri} alt="Preview" width={100} height={100} className="rounded-md" />
                <Button variant="destructive" size="icon" className="absolute -top-2 -right-2 h-6 w-6" onClick={() => {setImageUri(null); if(fileInputRef.current) fileInputRef.current.value = "";}}>
                    <X className="h-4 w-4" />
                </Button>
            </div>
        )}
          <form
              onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
              className="flex gap-2"
          >
              <Label htmlFor="message-image-upload" className="flex items-center">
                <Button variant="ghost" size="icon" asChild>
                    <div className="cursor-pointer">
                        <ImageIcon />
                    </div>
                </Button>
              </Label>
              <Input id="message-image-upload" type="file" accept="image/*" className="hidden" onChange={handleFileChange} ref={fileInputRef} />

              <Input
                  value={newMessageText}
                  onChange={(e) => setNewMessageText(e.target.value)}
                  placeholder={`Message ${otherUser.username}`}
                  autoComplete="off"
              />
              <Button type="submit" disabled={!newMessageText.trim() && !imageUri}>
                  Send <Send className="ml-2 h-4 w-4" />
              </Button>
          </form>
      </div>
    </Card>
  );
}
