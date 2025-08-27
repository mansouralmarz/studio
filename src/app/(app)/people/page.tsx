
"use client";

import { useState, useMemo } from "react";
import { useAuth } from "@/hooks/use-auth";
import type { User } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Trash2, Users, User as UserIcon, Search } from "lucide-react";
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
import Image from "next/image";
import { Input } from "@/components/ui/input";


function DeleteUserAlert({ userToDelete }: { userToDelete: User }) {
    const { dispatch } = useAuth();
    const { toast } = useToast();

    const handleDelete = () => {
        dispatch({ type: 'DELETE_USER', payload: { username: userToDelete.username } });
        toast({ title: `User @${userToDelete.username} deleted` });
    };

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


function ActivePeopleSection({ participants }: { participants: User[] }) {
    const { state } = useAuth();
    const { currentUser, users } = state;
    
    // Helper to get the most up-to-date user object from the global state
    const getFullUser = (username: string) => users.find(u => u.username === username);

    return (
        <div className="space-y-4">
            <h2 className="text-2xl font-headline font-bold flex items-center gap-2">
                <Users /> All People
            </h2>
            {participants.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {participants.map((participant: User) => {
                        // Ensure we have the latest user data, especially for the currentUser
                        const fullParticipant = getFullUser(participant.username) || participant;

                        return (
                            <Card key={fullParticipant.username} className="relative group overflow-hidden rounded-lg aspect-[3/4] hover:border-primary transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg">
                                <Link href={`/profile/${fullParticipant.username}`} className="block h-full">
                                    {fullParticipant.profilePictures?.[0] ? (
                                        <Image 
                                            src={fullParticipant.profilePictures[0]} 
                                            alt={fullParticipant.name || fullParticipant.username}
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
                                            <h3 className="font-bold text-lg font-headline drop-shadow-md">{fullParticipant.name || fullParticipant.username}</h3>
                                            {fullParticipant.bio && (
                                                <p className="text-sm text-white/80 line-clamp-2 drop-shadow-sm">{fullParticipant.bio}</p>
                                            )}
                                        </div>
                                    </CardContent>
                                </Link>
                                {currentUser?.role === 'admin' && currentUser.username !== fullParticipant.username && (
                                    <DeleteUserAlert userToDelete={fullParticipant} />
                                )}
                            </Card>
                        )
                    })}
                </div>
            ) : (
                <div className="text-center py-16 text-muted-foreground border-2 border-dashed rounded-lg">
                    <p>No users found.</p>
                </div>
            )}
        </div>
    );
}

export default function PeoplePage() {
  const { state } = useAuth();
  const { users } = state;
  const [searchTerm, setSearchTerm] = useState("");

  const filteredUsers = useMemo(() => {
    return users.filter(user => 
        user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.name && user.name.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [users, searchTerm]);
  
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h1 className="text-4xl font-headline font-bold">People</h1>
        <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input 
                placeholder="Search for people..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
      </div>
      <ActivePeopleSection participants={filteredUsers} />
    </div>
  );
}
