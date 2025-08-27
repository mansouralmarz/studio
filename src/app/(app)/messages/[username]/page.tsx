
"use client";

import { useEffect, useState, useRef, ChangeEvent, KeyboardEvent } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";


function ImagePreviewModal({ imageUrl, onClose }: { imageUrl: string; onClose: () => void }) {
    return (
        <div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
            onClick={onClose}
        >
            <div className="relative max-w-4xl max-h-[80vh] w-full h-full" onClick={(e) => e.stopPropagation()}>
                 <Image src={imageUrl} alt="Expanded view" layout="fill" objectFit="contain" />
            </div>
            <Button
                variant="ghost"
                size="icon"
                className="absolute top-4 right-4 h-10 w-10 text-white hover:text-white hover:bg-white/20"
                onClick={onClose}
            >
                <X className="h-6 w-6" />
            </Button>
        </div>
    );
}

export default function ConversationPage() {
    const params = useParams();
    const router = useRouter();
    const username = params.username as string;

    const { state, dispatch } = useAuth();
    const { currentUser, users, messages: allMessages } = state;
    
    const [newMessageText, setNewMessageText] = useState("");
    const [imageUri, setImageUri] = useState<string | null>(null);
    const [participant, setParticipant] = useState<User | null>(null);
    const [expandedImageUrl, setExpandedImageUrl] = useState<string | null>(null);
    const viewportRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { toast } = useToast();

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
            viewportRef.current.scrollTo({ top: viewportRef.current.scrollHeight, behavior: 'smooth' });
        }
    }, [allMessages, participant]);
    
    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const result = event.target?.result as string;
                setImageUri(result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSendMessage = () => {
        if ((!newMessageText.trim() && !imageUri) || !participant || !currentUser) {
            return;
        }

        const message: Message = {
            id: Date.now().toString(),
            from: currentUser.username,
            to: participant.username,
            text: newMessageText,
            imageUrl: imageUri || undefined,
            createdAt: new Date().toISOString(),
            read: false,
        };
        dispatch({ type: 'ADD_MESSAGE', payload: { message } });
        setNewMessageText("");
        setImageUri(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };
    
    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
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
            {expandedImageUrl && <ImagePreviewModal imageUrl={expandedImageUrl} onClose={() => setExpandedImageUrl(null)} />}
            {/* Header */}
            <header className="flex items-center gap-4 p-3 border-b bg-background">
                <Button variant="ghost" size="icon" className="md:hidden" onClick={() => router.push('/messages')}>
                    <ArrowLeft />
                </Button>
                <Link href={`/profile/${participant.username}`}>
                    <Avatar>
                        <AvatarImage src={participant.profilePictures?.[0]} />
                        <AvatarFallback>{participant.name?.charAt(0).toUpperCase() || participant.username.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                </Link>
                <h3 className="font-bold text-lg">{participant.name || participant.username}</h3>
            </header>

            {/* Messages */}
            <ScrollArea className="flex-1 p-4" viewportRef={viewportRef}>
                 <div className="space-y-4">
                    {messages.map((msg) => {
                        const isSentByCurrentUser = msg.from === currentUser.username;
                        const sender = isSentByCurrentUser ? currentUser : participant;
                        return (
                        <div
                            key={msg.id}
                            className={cn(
                                "flex items-end gap-2",
                                isSentByCurrentUser ? "ml-auto flex-row-reverse" : "mr-auto"
                            )}
                        >
                            <Avatar className="h-8 w-8 self-end">
                                <AvatarImage src={sender.profilePictures?.[0]} />
                                <AvatarFallback>{sender.name?.charAt(0).toUpperCase() || sender.username.charAt(0).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div
                                className={cn(
                                 "rounded-lg text-sm max-w-sm sm:max-w-md",
                                 isSentByCurrentUser
                                     ? "bg-primary text-primary-foreground rounded-br-none"
                                     : "bg-card text-card-foreground rounded-bl-none",
                                 msg.text && msg.imageUrl ? "p-2" : "p-0"
                                )}
                            >
                                {msg.imageUrl && (
                                    <div 
                                        className="relative aspect-video w-64 rounded-md overflow-hidden border cursor-pointer"
                                        onClick={() => setExpandedImageUrl(msg.imageUrl!)}
                                    >
                                        <Image src={msg.imageUrl} alt="Sent image" fill objectFit="cover" data-ai-hint="message image" />
                                    </div>
                                )}
                                {msg.text && (
                                    <p className={cn(
                                        "whitespace-pre-wrap p-2",
                                        msg.imageUrl && "mt-2"
                                    )}>
                                        {msg.text}
                                    </p>
                                )}
                            </div>
                        </div>
                    )})}
                </div>
            </ScrollArea>
            
            {/* Input Form */}
            <footer className="p-4 border-t bg-background">
                {imageUri && (
                    <div className="relative w-24 h-24 mb-2">
                        <Image src={imageUri} alt="Preview" fill className="rounded-md object-cover" />
                        <Button
                            variant="destructive"
                            size="icon"
                            className="absolute -top-2 -right-2 h-6 w-6"
                            onClick={() => {
                                setImageUri(null)
                                if (fileInputRef.current) fileInputRef.current.value = "";
                            }}
                        >
                            <X className="h-4 w-4"/>
                        </Button>
                    </div>
                )}
                <form 
                    className="flex gap-2"
                    onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                >
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => fileInputRef.current?.click()}
                    >
                       <ImagePlus />
                    </Button>
                    <Input 
                        type="file" 
                        className="hidden" 
                        ref={fileInputRef} 
                        accept="image/*"
                        onChange={handleFileChange}
                    />
                    <Textarea
                        value={newMessageText}
                        onChange={(e) => setNewMessageText(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Type a message..."
                        autoComplete="off"
                        rows={1}
                        className="max-h-24"
                    />
                    <Button type="submit" disabled={!newMessageText.trim() && !imageUri}>
                        <Send />
                    </Button>
                </form>
            </footer>
        </div>
    );
}
