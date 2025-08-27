
"use client";

import { useEffect, useState, useRef, ChangeEvent } from "react";
import { useParams, useRouter, notFound } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import type { Message, User } from "@/lib/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { ArrowLeft, Send, ImagePlus, X } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Label } from "@/components/ui/label";


export default function ConversationPage() {
    const params = useParams();
    const router = useRouter();
    const username = params.username as string;

    const { state, dispatch } = useAuth();
    const { currentUser, users, messages: allMessages } = state;
    
    const [newMessage, setNewMessage] = useState("");
    const [imageUri, setImageUri] = useState<string | null>(null);
    const [participant, setParticipant] = useState<User | null>(null);
    const viewportRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

     useEffect(() => {
        const otherUser = users.find(u => u.username === username);
        if (otherUser) {
            setParticipant(otherUser);
        } else {
             notFound();
        }
    }, [username, users]);
    
     useEffect(() => {
        if (participant && currentUser) {
            dispatch({ 
                type: 'MARK_CONVERSATION_AS_READ', 
                payload: { 
                    participantUsername: participant.username, 
                    currentUsername: currentUser.username 
                } 
            });
        }
    }, [participant, currentUser, dispatch]);

    useEffect(() => {
        if (viewportRef.current) {
            viewportRef.current.scrollTo({ top: viewportRef.current.scrollHeight, behavior: 'auto' });
        }
    }, [allMessages, participant]);


    const handleSendMessage = () => {
        if ((!newMessage.trim() && !imageUri) || !participant || !currentUser) {
            return;
        }

        const message: Message = {
            id: Date.now().toString(),
            from: currentUser.username,
            to: participant.username,
            text: newMessage,
            imageUrl: imageUri || undefined,
            createdAt: new Date().toISOString(),
            read: false,
        };
        dispatch({ type: 'ADD_MESSAGE', payload: { message } });
        setNewMessage("");
        setImageUri(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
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

    const messages = currentUser && participant ? allMessages.filter(
        msg => (msg.from === currentUser.username && msg.to === participant.username) ||
               (msg.from === participant.username && msg.to === currentUser.username)
    ).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) : [];


    if (!participant || !currentUser) {
        return <div className="flex h-full items-center justify-center text-muted-foreground">Loading conversation...</div>;
    }


    return (
        <div className="flex flex-col h-full max-h-[calc(100vh-8rem)]">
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
            <ScrollArea className="flex-1 p-4" viewportRef={viewportRef}>
                 <div className="space-y-4">
                    {messages.map((msg) => {
                        const isSentByCurrentUser = msg.from === currentUser.username;
                        return (
                        <div
                            key={msg.id}
                            className={cn(
                                "flex items-end gap-2 max-w-sm sm:max-w-md",
                                isSentByCurrentUser ? "ml-auto flex-row-reverse" : "mr-auto"
                            )}
                        >
                            <Avatar className="h-8 w-8">
                                <AvatarImage src={isSentByCurrentUser ? currentUser.profilePictures?.[0] : participant.profilePictures?.[0]} />
                                <AvatarFallback>{msg.from.charAt(0).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div
                                className={cn(
                                 "rounded-lg text-sm",
                                 msg.text ? 'p-3' : 'p-1',
                                 isSentByCurrentUser
                                     ? "bg-primary text-primary-foreground rounded-br-none"
                                     : "bg-card text-card-foreground rounded-bl-none"
                                )}
                            >
                                {msg.imageUrl && (
                                    <div className={cn(
                                        "relative aspect-square rounded-md overflow-hidden max-w-xs",
                                        msg.text && "mb-2" // Add margin bottom if there's text as well
                                    )}>
                                        <Image src={msg.imageUrl} alt="Sent image" fill className="object-cover" />
                                    </div>
                                )}
                                {msg.text && <p className="whitespace-pre-wrap">{msg.text}</p>}
                            </div>
                        </div>
                    )})}
                </div>
            </ScrollArea>
            
            {/* Input Form */}
            <footer className="p-4 border-t bg-background">
                 {imageUri && (
                    <div className="relative mb-2 w-32 h-32">
                        <Image src={imageUri} alt="Preview" fill className="object-cover rounded-md" />
                        <Button
                            variant="destructive"
                            size="icon"
                            className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                            onClick={() => {
                                setImageUri(null);
                                if(fileInputRef.current) fileInputRef.current.value = "";
                            }}
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                )}
                <form 
                    className="flex gap-2"
                    onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                >
                     <Input
                        id="message-image-upload"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileChange}
                        ref={fileInputRef}
                    />
                    <Button variant="ghost" size="icon" asChild>
                        <Label htmlFor="message-image-upload" className="cursor-pointer">
                            <ImagePlus />
                        </Label>
                    </Button>
                    <Input
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        autoComplete="off"
                    />
                    <Button type="submit" disabled={!newMessage.trim() && !imageUri}>
                        <Send />
                    </Button>
                </form>
            </footer>
        </div>
    );
}
