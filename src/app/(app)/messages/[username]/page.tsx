
"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter, notFound } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import type { Message, User } from "@/lib/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { ArrowLeft, Send } from "lucide-react";
import Link from "next/link";


export default function ConversationPage() {
    const params = useParams();
    const router = useRouter();
    const username = params.username as string;

    const { 
        user: currentUser, 
        users, 
        getMessages, 
        addMessage,
        getUser,
        markConversationAsRead
    } = useAuth();
    
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState("");
    const [participant, setParticipant] = useState<User | null>(null);

    const scrollAreaRef = useRef<HTMLDivElement>(null);

     useEffect(() => {
        const otherUser = getUser(username);
        if (otherUser) {
            setParticipant(otherUser);
        } else {
             notFound();
        }
    }, [username, getUser]);
    
     useEffect(() => {
        if (participant && currentUser) {
            setMessages(getMessages(participant.username));
            markConversationAsRead(participant.username);
        }
    }, [participant, currentUser, getMessages, markConversationAsRead]);

    useEffect(() => {
        // Scroll to bottom when messages change
        if (scrollAreaRef.current) {
            const scrollableView = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
            if (scrollableView) {
                scrollableView.scrollTo({ top: scrollableView.scrollHeight, behavior: 'smooth' });
            }
        }
    }, [messages]);


    const handleSendMessage = () => {
        if (newMessage.trim() && participant) {
            addMessage(participant.username, newMessage);
            setMessages(getMessages(participant.username));
            setNewMessage("");
        }
    };
    
    if (!participant || !currentUser) {
        return <div className="flex h-full items-center justify-center text-muted-foreground">Loading conversation...</div>;
    }


    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <header className="flex items-center gap-4 p-3 border-b bg-background">
                <Button variant="ghost" size="icon" className="md:hidden" onClick={() => router.push('/messages')}>
                    <ArrowLeft />
                </Button>
                <Link href={`/profile/${participant.username}`}>
                    <Avatar>
                        <AvatarImage src={participant.profilePictures?.[0]} />
                        <AvatarFallback>{participant.username.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                </Link>
                <h3 className="font-bold text-lg">{participant.username}</h3>
            </header>

            {/* Messages */}
            <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
                 <div className="space-y-4">
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={cn(
                                "flex items-end gap-2 max-w-xs sm:max-w-md",
                                msg.from === currentUser.username ? "ml-auto flex-row-reverse" : "mr-auto"
                            )}
                        >
                            <Avatar className="h-8 w-8">
                                <AvatarImage src={msg.from === currentUser.username ? currentUser.profilePictures?.[0] : participant.profilePictures?.[0]} />
                                <AvatarFallback>{msg.from.charAt(0).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div
                                className={cn(
                                    "p-3 rounded-lg text-sm",
                                    msg.from === currentUser.username
                                        ? "bg-primary text-primary-foreground rounded-br-none"
                                        : "bg-card text-card-foreground rounded-bl-none"
                                )}
                            >
                                <p>{msg.text}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </ScrollArea>
            
            {/* Input Form */}
            <footer className="p-4 border-t bg-background">
                <form 
                    className="flex gap-2"
                    onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                >
                    <Input
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        autoComplete="off"
                    />
                    <Button type="submit" disabled={!newMessage.trim()}>
                        <Send />
                    </Button>
                </form>
            </footer>
        </div>
    );
}

