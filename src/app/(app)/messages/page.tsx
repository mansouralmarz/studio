
"use client";

import { MessageSquareText } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import ConversationListMobile from "./_components/conversation-list-mobile";
import { useMemo } from "react";
import type { Conversation } from "@/lib/types";


export default function MessagesPage() {
    const { state } = useAuth();
    const { currentUser, messages, users } = state;

    const conversationList = useMemo((): Conversation[] => {
        if (!currentUser) return [];
        const conversations: { [key: string]: Conversation } = {};

        messages.forEach(msg => {
            const participantUsername = msg.from === currentUser!.username ? msg.to : msg.from;
            const participant = users.find(u => u.username === participantUsername);

            if (participant) {
                const existingConvo = conversations[participantUsername];
                if (!existingConvo || new Date(msg.createdAt) > new Date(existingConvo.lastMessage.createdAt)) {
                    conversations[participantUsername] = {
                        participant,
                        lastMessage: msg
                    };
                }
            }
        });

        return Object.values(conversations).sort((a, b) => new Date(b.lastMessage.createdAt).getTime() - new Date(a.lastMessage.createdAt).getTime());
    }, [currentUser, messages, users]);
    
    return (
        <>
            <div className="hidden md:flex h-full flex-col items-center justify-center text-center text-muted-foreground p-8">
                 <MessageSquareText className="w-16 h-16 mb-4" />
                <h2 className="font-bold text-2xl">Select a conversation</h2>
                <p>Choose one of your existing conversations to start chatting.</p>
            </div>
             <div className="md:hidden">
                <ConversationListMobile conversations={conversationList} />
            </div>
        </>
    );
}
