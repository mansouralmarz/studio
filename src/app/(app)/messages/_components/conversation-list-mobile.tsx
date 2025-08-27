
"use client";

import { useAuth } from "@/hooks/use-auth";
import type { Conversation, Message } from "@/lib/types";
import { ScrollArea } from "@/components/ui/scroll-area";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { MessageSquareText, Users, Image as ImageIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function ConversationListMobile({ conversations, unreadCounts }: { conversations: Conversation[], unreadCounts: { [key: string]: number } }) {
    const { state: { currentUser: user } } = useAuth();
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
             <div className="p-4 border-b">
                <h2 className="text-2xl font-headline font-bold">Messages</h2>
            </div>
            <div className="flex flex-col gap-2 p-2">
                {conversations.map((convo) => {
                    const isActive = pathname === `/messages/${convo.participant.username}`;
                    const unreadCount = unreadCounts[convo.participant.username] || 0;
                    const isUnread = unreadCount > 0;
                    
                    return (
                        <Link
                            key={convo.participant.username}
                            href={`/messages/${convo.participant.username}`}
                            className={cn(
                                "flex items-center gap-3 p-2 rounded-lg transition-colors",
                                isActive ? "bg-primary/10 text-primary" : "hover:bg-muted"
                            )}
                        >
                            <Avatar className={cn("h-12 w-12", isUnread && "border-2 border-primary")}>
                                <AvatarImage src={convo.participant.profilePictures?.[0]} />
                                <AvatarFallback>{convo.participant.username.charAt(0).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 truncate">
                                <div className="flex justify-between items-center">
                                    <p className={cn("font-bold", isActive ? "text-primary" : "text-foreground")}>
                                        {convo.participant.username}
                                    </p>
                                    {isUnread && (
                                        <Badge variant="default" className="h-5 px-2 text-xs">
                                            {unreadCount}
                                        </Badge>
                                    )}
                                </div>
                                {convo.lastMessage && (
                                    <div className={cn(
                                        "text-xs truncate flex items-center gap-1",
                                        isUnread ? "font-bold text-foreground" : "text-muted-foreground"
                                    )}>
                                        {convo.lastMessage.imageUrl && !convo.lastMessage.text && <ImageIcon className="h-3 w-3" />}
                                        <p className="truncate">
                                           {convo.lastMessage.text || (convo.lastMessage.imageUrl ? 'Image' : 'No messages yet')}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </Link>
                    )
                })}
            </div>
        </ScrollArea>
    )
}
