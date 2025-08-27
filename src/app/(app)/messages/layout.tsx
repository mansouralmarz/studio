
"use client";

import { useAuth } from "@/hooks/use-auth";
import type { Conversation } from "@/lib/types";
import { ScrollArea } from "@/components/ui/scroll-area";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { MessageSquareText, Users } from "lucide-react";
import Image from "next/image";

function ConversationList({ conversations }: { conversations: Conversation[] }) {
    const pathname = usePathname();

    if (conversations.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-4">
                <MessageSquareText className="w-12 h-12 mb-4" />
                <h3 className="font-bold text-lg">No conversations yet</h3>
                <p className="text-sm">Start a new conversation by visiting a user's profile.</p>
                 <Link href="/people" className="mt-4 inline-flex items-center gap-2 text-sm text-primary hover:underline">
                    <Users className="w-4 h-4" />
                    View People
                </Link>
            </div>
        );
    }
    
    return (
         <ScrollArea className="h-full">
            <div className="flex flex-col gap-2 p-2">
                {conversations.map((convo) => {
                    const isActive = pathname === `/messages/${convo.participant.username}`;
                    return (
                        <Link
                            key={convo.participant.username}
                            href={`/messages/${convo.participant.username}`}
                            className={cn(
                                "flex items-center gap-3 p-2 rounded-lg transition-colors",
                                isActive ? "bg-primary/10 text-primary" : "hover:bg-muted"
                            )}
                        >
                            <Avatar className={cn("h-12 w-12", !convo.lastMessage?.read && "border-2 border-primary")}>
                                <AvatarImage src={convo.participant.profilePictures?.[0]} />
                                <AvatarFallback>{convo.participant.username.charAt(0).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 truncate">
                                <div className="flex justify-between items-baseline">
                                    <p className={cn("font-bold", isActive ? "text-primary" : "text-foreground")}>
                                        {convo.participant.username}
                                    </p>
                                     {convo.lastMessage && (
                                        <p className="text-xs text-muted-foreground">
                                            {new Date(convo.lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    )}
                                </div>
                                {convo.lastMessage && (
                                    <p className={cn(
                                        "text-sm truncate",
                                        !convo.lastMessage.read && convo.lastMessage.to === useAuth().user?.username ? "font-bold text-foreground" : "text-muted-foreground"
                                    )}>
                                        {convo.lastMessage.text}
                                    </p>
                                )}
                            </div>
                        </Link>
                    )
                })}
            </div>
        </ScrollArea>
    )
}


export default function MessagesLayout({ children }: { children: React.ReactNode }) {
    const { conversationList } = useAuth();

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 h-[calc(100vh-8rem)]">
            <aside className="hidden md:flex flex-col border-r">
                <div className="p-4 border-b">
                    <h2 className="text-2xl font-headline font-bold">Messages</h2>
                </div>
                <ConversationList conversations={conversationList} />
            </aside>
            <main className="md:col-span-2 lg:col-span-3 bg-muted/30">
                {children}
            </main>
        </div>
    );
}
