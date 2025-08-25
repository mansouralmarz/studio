"use client";

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/hooks/use-auth';
import type { Message, User } from '@/lib/types';
import { notFound, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';
import { Send, ArrowLeft, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';

export default function ConversationPage({ params }: { params: { username: string } }) {
  const { user: currentUser, users, getMessages, addMessage } = useAuth();
  const [otherUser, setOtherUser] = useState<User | null | undefined>(undefined);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { toast } = useToast();
  
  const otherUsers = users.filter((u) => u.username !== currentUser?.username);

  useEffect(() => {
    const user = users.find(u => u.username === params.username);
    setOtherUser(user);
    if (currentUser && user) {
      setMessages(getMessages(user.username));
    }
  }, [params.username, users, currentUser, getMessages]);

  useEffect(() => {
    // Scroll to bottom
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight });
    }
  }, [messages]);

  const handleSendMessage = () => {
    if (!newMessage.trim() || !currentUser || !otherUser) return;
    addMessage(otherUser.username, newMessage);
    setMessages(getMessages(otherUser.username));
    setNewMessage('');
  };

  if (otherUser === undefined) return <div className="text-center">Loading...</div>;
  if (otherUser === null) return notFound();

  return (
     <div className="h-[calc(100vh-8rem)] md:h-[calc(100vh-6rem)]">
      <Card className="h-full flex">
        <div className="w-1/3 border-r h-full flex flex-col">
          <div className="p-4 border-b">
             <h2 className="text-2xl font-headline font-bold flex items-center gap-2"><Users /> Conversations</h2>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-2">
              {otherUsers.map((u) => (
                <Link key={u.username} href={`/messages/${u.username}`}>
                  <div className={cn(
                      "flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors cursor-pointer",
                      params.username === u.username && "bg-muted"
                  )}>
                    <Avatar>
                      <AvatarImage src={u.profilePictures?.[0]} data-ai-hint="profile picture" />
                      <AvatarFallback>
                        {u.username.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-medium">{u.username}</span>
                  </div>
                </Link>
              ))}
            </div>
          </ScrollArea>
        </div>

        <div className="w-2/3 flex flex-col h-full">
            <div className="p-4 border-b flex items-center gap-4">
                <Button variant="ghost" size="icon" className="md:hidden" onClick={() => router.push('/messages')}>
                    <ArrowLeft />
                </Button>
                <Avatar>
                    <AvatarImage src={otherUser.profilePictures?.[0]} data-ai-hint="profile picture" />
                    <AvatarFallback>{otherUser.username.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <h3 className="text-xl font-bold font-headline">{otherUser.username}</h3>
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
                                "rounded-lg px-4 py-2",
                                msg.sender === currentUser?.username ? 'bg-primary text-primary-foreground' : 'bg-muted'
                            )}>
                                <p>{msg.text}</p>
                                <p className="text-xs opacity-70 mt-1 text-right">
                                    {format(new Date(msg.createdAt), 'p')}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </ScrollArea>
            <div className="p-4 border-t">
                <form
                    onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                    className="flex gap-2"
                >
                    <Input
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder={`Message ${otherUser.username}`}
                        autoComplete="off"
                    />
                    <Button type="submit" disabled={!newMessage.trim()}>
                        Send <Send className="ml-2 h-4 w-4" />
                    </Button>
                </form>
            </div>
        </div>
      </Card>
    </div>
  );
}
