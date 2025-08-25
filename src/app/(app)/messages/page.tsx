"use client";

import { useAuth } from "@/hooks/use-auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import { MessageSquare, Users } from "lucide-react";

export default function MessagesPage() {
  const { users, user: currentUser } = useAuth();
  const otherUsers = users.filter((u) => u.username !== currentUser?.username);

  return (
    <div className="h-[calc(100vh-8rem)] md:h-[calc(100vh-6rem)]">
      <Card className="h-full flex">
        <div className="w-1/3 border-r h-full flex flex-col">
          <div className="p-4 border-b">
            <h2 className="text-2xl font-headline font-bold flex items-center gap-2"><Users /> Conversations</h2>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-2">
              {otherUsers.map((user) => (
                <Link key={user.username} href={`/messages/${user.username}`}>
                  <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors cursor-pointer">
                    <Avatar>
                      <AvatarImage src={user.profilePictures?.[0]} data-ai-hint="profile picture"/>
                      <AvatarFallback>
                        {user.username.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-medium">{user.username}</span>
                  </div>
                </Link>
              ))}
            </div>
          </ScrollArea>
        </div>
        <div className="w-2/3 flex flex-col items-center justify-center text-center text-muted-foreground p-8">
            <MessageSquare className="w-16 h-16 mb-4" />
          <h3 className="text-2xl font-bold font-headline">Select a conversation</h3>
          <p>Choose someone from the list to view your message history.</p>
        </div>
      </Card>
    </div>
  );
}
