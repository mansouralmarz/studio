"use client";

import { useAuth } from "@/hooks/use-auth";
import type { User } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import Link from "next/link";

export default function ParticipantsPage() {
  const { users } = useAuth();

  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-headline font-bold">Participants</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {users.map((participant: User) => (
          <Link href={`/profile/${participant.username}`} key={participant.username}>
            <Card className="hover:border-primary transition-colors duration-300 transform hover:-translate-y-1 hover:shadow-lg">
              <CardContent className="p-6 flex flex-col items-center text-center gap-4">
                <Avatar className="h-24 w-24 border-2 border-primary">
                  <AvatarImage src={participant.profilePictures?.[0]} alt={participant.username} data-ai-hint="profile portrait" />
                  <AvatarFallback className="text-4xl">
                    {participant.username.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="space-y-1">
                  <h3 className="font-bold text-lg font-headline">{participant.username}</h3>
                  {participant.bio && (
                    <p className="text-sm text-muted-foreground line-clamp-2">{participant.bio}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
