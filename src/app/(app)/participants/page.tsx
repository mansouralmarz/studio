
"use client";

import { useAuth } from "@/hooks/use-auth";
import type { User } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Trash2, Users } from "lucide-react";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";


function DeleteUserAlert({ userToDelete, onDeleted }: { userToDelete: User, onDeleted: () => void }) {
    const { user: currentUser, deleteUser } = useAuth();
    const { toast } = useToast();

    const handleDelete = () => {
        if (currentUser?.username === userToDelete.username) {
            toast({ variant: "destructive", title: "Cannot delete yourself." });
            return;
        }
        deleteUser(userToDelete.username);
        toast({ title: `User @${userToDelete.username} deleted` });
        onDeleted();
    };

    if (currentUser?.role !== 'admin' || currentUser?.username === userToDelete.username) {
        return null;
    }

    return (
        <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button variant="destructive" size="icon" className="absolute top-2 right-2 h-7 w-7">
                    <Trash2 className="h-4 w-4" />
                </Button>
            </AlertDialogTrigger>
             <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the account for 
                        <span className="font-bold"> @{userToDelete.username}</span> and all of their associated data.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">Delete User</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}


function ActiveParticipantsSection({ participants, onUserUpdate }: { participants: User[], onUserUpdate: () => void }) {
    return (
        <div className="space-y-4">
            <h2 className="text-2xl font-headline font-bold flex items-center gap-2">
                <Users /> Active Participants
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {participants.map((participant: User) => (
                <Card key={participant.username} className="relative group hover:border-primary transition-colors duration-300 transform hover:-translate-y-1 hover:shadow-lg">
                    <Link href={`/profile/${participant.username}`} >
                        <CardContent className="p-6 flex flex-col items-center text-center gap-4">
                            <Avatar className="h-24 w-24 border-2 border-primary">
                            <AvatarImage src={participant.profilePictures?.[0]} alt={participant.username} data-ai-hint="profile portrait" />
                            <AvatarFallback className="text-4xl">
                                {participant.username.charAt(0).toUpperCase()}
                            </AvatarFallback>
                            </Avatar>
                            <div className="space-y-1">
                            <h3 className="font-bold text-lg font-headline">{participant.username}</h3>
                            {participant.role === 'admin' && <p className="text-xs text-primary font-bold">(Admin)</p>}
                            {participant.bio && (
                                <p className="text-sm text-muted-foreground line-clamp-2">{participant.bio}</p>
                            )}
                            </div>
                        </CardContent>
                    </Link>
                    <DeleteUserAlert userToDelete={participant} onDeleted={onUserUpdate} />
                </Card>
                ))}
            </div>
        </div>
    );
}

export default function ParticipantsPage() {
  const { users } = useAuth();
  const [userList, setUserList] = useState(users);

  const handleUserUpdate = () => {
    setUserList([...users]); 
  }
  
  const activeParticipants = userList.filter(u => u.status === 'active');

  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-headline font-bold">Participants</h1>
      <ActiveParticipantsSection participants={activeParticipants} onUserUpdate={handleUserUpdate} />
    </div>
  );
}
