
"use client";

import { MessageSquareText } from "lucide-react";


export default function MessagesPage() {
    return (
        <div className="flex h-full flex-col items-center justify-center text-center text-muted-foreground p-8">
             <MessageSquareText className="w-16 h-16 mb-4" />
            <h2 className="font-bold text-2xl">Select a conversation</h2>
            <p>Choose one of your existing conversations to start chatting.</p>
        </div>
    );
}
