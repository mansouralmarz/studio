
"use client";

import { MessageSquareText } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import ConversationListMobile from "./_components/conversation-list-mobile";


export default function MessagesPage() {
    const { conversationList } = useAuth();
    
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
