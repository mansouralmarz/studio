"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { User } from "@/lib/types";
import { notFound } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Settings, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";


function EditProfileDialog({ user, onUpdate }: { user: User, onUpdate: (updatedUser: User) => void }) {
    const [bio, setBio] = useState(user.bio || "");
    const [description, setDescription] = useState(user.description || "");
    const [pictures, setPictures] = useState(user.profilePictures || [""]);
    const { toast } = useToast();
    const { updateUser } = useAuth();
    const [isOpen, setIsOpen] = useState(false);

    const handlePictureChange = (index: number, value: string) => {
        const newPictures = [...pictures];
        newPictures[index] = value;
        setPictures(newPictures);
    };

    const addPictureField = () => setPictures([...pictures, ""]);

    const handleSave = () => {
        const updatedUser = { 
            ...user, 
            bio, 
            description, 
            profilePictures: pictures.filter(p => p.trim() !== '') 
        };
        updateUser(updatedUser);
        onUpdate(updatedUser);
        toast({ title: "Profile updated successfully!" });
        setIsOpen(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Settings className="mr-2 h-4 w-4" />
                    Edit Profile
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Edit Profile</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                        <Label htmlFor="bio">Bio</Label>
                        <Input id="bio" value={bio} onChange={e => setBio(e.target.value)} placeholder="A short bio" />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea id="description" value={description} onChange={e => setDescription(e.target.value)} placeholder="Tell us more about yourself" />
                    </div>
                    <div className="grid gap-2">
                        <Label>Profile Pictures (URLs)</Label>
                        {pictures.map((pic, index) => (
                            <Input key={index} value={pic} onChange={e => handlePictureChange(index, e.target.value)} placeholder="https://placehold.co/600x400.png" />
                        ))}
                         <Button variant="outline" size="sm" onClick={addPictureField}>Add another picture</Button>
                    </div>
                </div>
                <Button onClick={handleSave}>Save Changes</Button>
            </DialogContent>
        </Dialog>
    )
}


export default function ProfilePage({ params }: { params: { username: string } }) {
  const { user: currentUser, users, getUser } = useAuth();
  const [profileUser, setProfileUser] = useState<User | null | undefined>(undefined);

  useEffect(() => {
    setProfileUser(getUser(params.username));
  }, [params.username, users, getUser]);

  if (profileUser === undefined) {
    return <div className="text-center">Loading profile...</div>;
  }

  if (profileUser === null) {
    return notFound();
  }
  
  const isOwnProfile = currentUser?.username === profileUser.username;

  const handleProfileUpdate = (updatedUser: User) => {
    setProfileUser(updatedUser);
  };

  const hasPictures = profileUser.profilePictures && profileUser.profilePictures.length > 0;

  return (
    <div className="space-y-8">
      <Card className="overflow-hidden">
        <div className="h-48 bg-muted-foreground/20 relative">
             {hasPictures && (
                <Image
                    src={profileUser.profilePictures![0]}
                    alt={`${profileUser.username}'s banner`}
                    layout="fill"
                    objectFit="cover"
                    className="opacity-50 blur-sm"
                    data-ai-hint="abstract background"
                />
            )}
        </div>
        <CardContent className="p-6 pt-0 -mt-16">
            <div className="flex items-end gap-4">
                 <Avatar className="h-32 w-32 border-4 border-background">
                    <AvatarImage src={hasPictures ? profileUser.profilePictures![0] : ''} alt={profileUser.username} data-ai-hint="profile portrait" />
                    <AvatarFallback className="text-5xl">{profileUser.username.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-grow pb-2">
                    <h1 className="text-4xl font-headline font-bold">{profileUser.username}</h1>
                    <p className="text-muted-foreground">{profileUser.bio}</p>
                </div>
                <div className="pb-2">
                    {isOwnProfile ? (
                        <EditProfileDialog user={profileUser} onUpdate={handleProfileUpdate} />
                    ) : (
                        <Link href={`/messages/${profileUser.username}`} passHref>
                             <Button>
                                <MessageCircle className="mr-2 h-4 w-4" /> Message
                            </Button>
                        </Link>
                    )}
                </div>
            </div>
        </CardContent>
      </Card>
      
      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
            <Card>
                <CardContent className="p-6">
                    <h2 className="text-2xl font-headline font-semibold mb-4">Description</h2>
                    <p className="text-muted-foreground whitespace-pre-wrap">
                        {profileUser.description || "No description provided."}
                    </p>
                </CardContent>
            </Card>
        </div>
        
        <div className="space-y-6">
            <Card>
                 <CardContent className="p-6">
                    <h2 className="text-2xl font-headline font-semibold mb-4">Gallery</h2>
                    {hasPictures ? (
                        <Carousel>
                            <CarouselContent>
                                {profileUser.profilePictures?.map((pic, index) => (
                                    <CarouselItem key={index}>
                                        <div className="aspect-square relative rounded-lg overflow-hidden border">
                                            <Image src={pic} alt={`Profile picture ${index + 1}`} layout="fill" objectFit="cover" data-ai-hint="lifestyle fashion" />
                                        </div>
                                    </CarouselItem>
                                ))}
                            </CarouselContent>
                            <CarouselPrevious />
                            <CarouselNext />
                        </Carousel>
                    ) : (
                        <p className="text-muted-foreground text-sm">No pictures in the gallery.</p>
                    )}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
