
"use client";

import { useAuth } from "@/hooks/use-auth";
import type { User } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Trash2, Users, User as UserIcon } from "lucide-react";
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
import Image from "next/image";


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
                <Button variant="destructive" size="icon" className="absolute top-2 right-2 h-7 w-7 z-10 opacity-80 hover:opacity-100">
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


function ActivePeopleSection({ participants, onUserUpdate }: { participants: User[], onUserUpdate: () => void }) {
    const { user: currentUser } = useAuth();
    
    return (
        <div className="space-y-4">
            <h2 className="text-2xl font-headline font-bold flex items-center gap-2">
                <Users /> All People
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {participants.map((participant: User) => (
                    <Card key={participant.username} className="relative group overflow-hidden rounded-lg aspect-[3/4] hover:border-primary transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg">
                        <Link href={`/profile/${participant.username}`} className="block h-full">
                             {participant.profilePictures?.[0] ? (
                                <Image 
                                    src={participant.profilePictures[0]} 
                                    alt={participant.username}
                                    fill
                                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                                    data-ai-hint="profile portrait"
                                />
                            ) : (
                                <div className="w-full h-full bg-muted flex items-center justify-center">
                                    <UserIcon className="w-1/2 h-1/2 text-muted-foreground" />
                                </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />
                            <CardContent className="p-4 flex flex-col justify-end h-full relative text-white">
                                <div className="space-y-1">
                                    <h3 className="font-bold text-lg font-headline drop-shadow-md">{participant.username}</h3>
                                    {participant.bio && (
                                        <p className="text-sm text-white/80 line-clamp-2 drop-shadow-sm">{participant.bio}</p>
                                    )}
                                </div>
                            </CardContent>
                        </Link>
                        {currentUser?.role === 'admin' && currentUser?.username !== participant.username && (
                            <DeleteUserAlert userToDelete={participant} onDeleted={onUserUpdate} />
                        )}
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
    // This is a bit of a hack to force a re-render.
    // In a real app with a proper state management library or fetching strategy,
    // this would be handled more elegantly.
    setUserList(JSON.parse(JSON.stringify(users))); 
  }
  
  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-headline font-bold">People</h1>
      <ActivePeopleSection participants={userList} onUserUpdate={handleUserUpdate} />
    </div>
  );
}
