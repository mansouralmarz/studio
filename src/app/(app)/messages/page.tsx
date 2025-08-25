"use client";

import { useAuth } from "@/hooks/use-auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Users } from "lucide-react";

export default function MessagesPage() {
  const { users, user: currentUser } = useAuth();
  const otherUsers = users.filter((u) => u.username !== currentUser?.username);

  return (
    <div className="h-full">
      <Card className="h-full flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Users /> Conversations</CardTitle>
        </CardHeader>
        <ScrollArea className="flex-1">
          <div className="p-2 space-y-1">
            {otherUsers.map((user) => (
              <Link key={user.username} href={`/messages/${user.username}`} className="block">
                <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors cursor-pointer">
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
      </Card>
    </div>
  );
}
