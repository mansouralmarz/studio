
"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Hotspot, User } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardContent, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { formatDistanceToNow } from 'date-fns';
import { MapPin, PlusCircle, Check, Users, MoreHorizontal, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { LinkifiedText } from '@/components/linkified-text';
import Link from 'next/link';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";


function DeleteHotspotAlert({ hotspotId }: { hotspotId: string }) {
    const { dispatch } = useAuth();
    const { toast } = useToast();
    const [isOpen, setIsOpen] = useState(false);

    const handleDelete = () => {
        dispatch({ type: 'DELETE_HOTSPOT', payload: { hotspotId } });
        toast({ title: "Hotspot deleted" });
        setIsOpen(false);
    };

    return (
        <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
            <DropdownMenuItem onSelect={(e) => { e.preventDefault(); setIsOpen(true); }} className="text-destructive focus:text-destructive focus:bg-destructive/10">
                <Trash2 className="mr-2 h-4 w-4" />
                <span>Delete</span>
            </DropdownMenuItem>
             <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete this hotspot.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}

const hotspotSchema = z.object({
  location: z.string().min(1, 'Location is required'),
  description: z.string().min(1, 'Description is required'),
});

function AttendeeAvatars({ usernames }: { usernames: string[] }) {
    const { state } = useAuth();
    
    const getUser = (username: string) => {
        return state.users.find(u => u.username === username);
    }

    if (!usernames || usernames.length === 0) return null;

    return (
        <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-muted-foreground" />
            <div className="flex -space-x-2 overflow-hidden">
                 <TooltipProvider>
                    {usernames.map(username => {
                        const user = getUser(username);
                        if (!user) return null;
                        return (
                            <Tooltip key={username}>
                                <TooltipTrigger asChild>
                                    <Link href={`/profile/${username}`}>
                                        <Avatar className="h-7 w-7 border-2 border-background">
                                            <AvatarImage src={user.profilePictures?.[0]} data-ai-hint="profile picture" />
                                            <AvatarFallback>{user.name?.charAt(0).toUpperCase() || user.username.charAt(0).toUpperCase()}</AvatarFallback>
                                        </Avatar>
                                    </Link>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>{user.name || user.username}</p>
                                </TooltipContent>
                            </Tooltip>
                        )
                    })}
                </TooltipProvider>
            </div>
             <span className="text-sm text-muted-foreground">
                {usernames.length} {usernames.length === 1 ? 'person' : 'people'} going
            </span>
        </div>
    )
}

export default function HotspotPage() {
  const { state, dispatch } = useAuth();
  const { currentUser: user, users, hotspots } = state;
  const { toast } = useToast();
  
  const sortedHotspots = [...(hotspots || [])].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const form = useForm<z.infer<typeof hotspotSchema>>({
    resolver: zodResolver(hotspotSchema),
    defaultValues: { location: '', description: '' },
  });

  const onSubmit = (values: z.infer<typeof hotspotSchema>) => {
    if (!user) return;
    const newHotspot: Hotspot = {
      id: Date.now().toString(),
      author: user.username,
      location: values.location,
      description: values.description,
      createdAt: new Date().toISOString(),
      attendees: [],
    };
    dispatch({ type: 'ADD_HOTSPOT', payload: { hotspot: newHotspot } });
    form.reset();
    toast({ title: "Hotspot created!", description: "Your plans have been shared." });
  };
  
  const handleAttend = (hotspotId: string) => {
    if (!user) return;
    const hotspot = hotspots.find(h => h.id === hotspotId);
    const isAttending = hotspot?.attendees?.includes(user.username);

    dispatch({ type: 'TOGGLE_HOTSPOT_ATTENDANCE', payload: { hotspotId, username: user.username } });
    
    if (isAttending) {
        toast({ title: "You left the hotspot.", description: "You are no longer marked as attending." });
    } else {
        toast({ title: "You're going!", description: "Others will see you're attending." });
    }
  }

  const getUser = (username: string) => {
    return users.find(u => u.username === username);
  }
  
  const canModerate = (authorUsername: string) => {
    if (!user) return false;
    if (user.role === 'admin') return true;
    return user.username === authorUsername;
  };

  return (
    <div className="grid md:grid-cols-3 gap-8">
      <div className="md:col-span-1 space-y-8">
        <div>
          <h1 className="text-4xl font-headline font-bold">Hotspot</h1>
          <p className="text-muted-foreground">Ok so where is the next buzz? Tell us where 2 go and what 2 do :)</p>
        </div>
        {user && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><PlusCircle /> Create Hotspot</CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Location</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Downtown Cafe" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea placeholder="e.g., Grabbing coffee around 3 PM, anyone join?" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full">Share</Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="md:col-span-2 space-y-6">
        {sortedHotspots.length > 0 ? (
          sortedHotspots.map((hotspot) => {
            const hasJoined = user ? hotspot.attendees?.includes(user.username) : false;
            const isModerator = canModerate(hotspot.author);
            const authorUser = getUser(hotspot.author);
            if (!authorUser) return null;

            return (
                <Card key={hotspot.id} className="flex flex-col">
                    <div className="flex gap-4 p-4 items-start">
                        <Link href={`/profile/${authorUser.username}`}>
                            <Avatar className="mt-1">
                                <AvatarImage src={authorUser.profilePictures?.[0]} data-ai-hint="profile picture" />
                                <AvatarFallback>{authorUser.name?.charAt(0).toUpperCase() || authorUser.username.charAt(0).toUpperCase()}</AvatarFallback>
                            </Avatar>
                        </Link>
                        <div className="flex-grow">
                        <CardHeader className="p-0 mb-2">
                            <CardTitle className="text-lg flex items-center gap-2"><MapPin className="h-5 w-5 text-primary" />{hotspot.location}</CardTitle>
                            <p className="text-sm text-muted-foreground">
                                Shared by <Link href={`/profile/${authorUser.username}`} className="font-medium text-foreground hover:underline">{authorUser.name || authorUser.username}</Link>
                                {' '}&bull;{' '}
                                {formatDistanceToNow(new Date(hotspot.createdAt), { addSuffix: true })}
                            </p>
                        </CardHeader>
                        <CardContent className="p-0">
                            <p className="text-muted-foreground"><LinkifiedText text={hotspot.description} /></p>
                        </CardContent>
                        </div>
                         {isModerator && (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
                                    <MoreHorizontal className="h-4 w-4" />
                                </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DeleteHotspotAlert hotspotId={hotspot.id} />
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                    </div>
                    <CardFooter className="p-4 pt-2 flex justify-between items-center bg-muted/50">
                        <AttendeeAvatars usernames={hotspot.attendees || []} />
                         <Button onClick={() => handleAttend(hotspot.id)} disabled={!user} className="ml-auto" variant={hasJoined ? "outline" : "default"}>
                            {hasJoined ? (
                                <>
                                 <Check className="mr-2 h-4 w-4" /> You're going
                                </>
                            ) : "Join"}
                        </Button>
                    </CardFooter>
                </Card>
            )
          })
        ) : (
          <div className="text-center py-24 text-muted-foreground border-2 border-dashed rounded-lg">
            <MapPin className="mx-auto h-12 w-12" />
            <p className="font-bold mt-4 text-lg">No active hotspots.</p>
            <p>Be the first to share where you are or where you're going.</p>
          </div>
        )}
      </div>
    </div>
  );
}
