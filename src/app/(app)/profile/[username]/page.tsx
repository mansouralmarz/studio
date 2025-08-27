
"use client";

import { useEffect, useState, ChangeEvent } from "react";
import { useAuth } from "@/hooks/use-auth";
import { User } from "@/lib/types";
import { notFound, useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Settings, User as UserIcon, X, Plus, ArrowLeft, MessageSquare } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";

function EditProfileDialog({ user, onUpdate }: { user: User, onUpdate: (updatedUser: User) => void }) {
    const [name, setName] = useState(user.name || "");
    const [bio, setBio] = useState(user.bio || "");
    const [description, setDescription] = useState(user.description || "");
    const [pictures, setPictures] = useState(user.profilePictures || [""]);
    const { toast } = useToast();
    const { dispatch } = useAuth();
    const [isOpen, setIsOpen] = useState(false);

    const handleFileChange = (index: number, e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const newPictures = [...pictures];
                newPictures[index] = event.target?.result as string;
                setPictures(newPictures);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const addPictureField = () => setPictures([...pictures, ""]);
    
    const removePictureField = (index: number) => {
        const newPictures = pictures.filter((_, i) => i !== index);
        setPictures(newPictures.length > 0 ? newPictures : [""]);
    };

    const handleSave = () => {
        const updatedUser = { 
            ...user, 
            name,
            bio, 
            description, 
            profilePictures: pictures.filter(p => p && p.trim() !== '') 
        };
        dispatch({ type: 'UPDATE_USER', payload: { updatedUser } });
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
                        <Label htmlFor="name">Name</Label>
                        <Input id="name" value={name} onChange={e => setName(e.target.value)} placeholder="Your display name" />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="bio">Bio</Label>
                        <Input id="bio" value={bio} onChange={e => setBio(e.target.value)} placeholder="A short bio" />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea id="description" value={description} onChange={e => setDescription(e.target.value)} placeholder="Tell us more about yourself" className="min-h-[120px]" />
                    </div>
                    <div className="grid gap-4">
                        <Label>Profile Pictures</Label>
                        {pictures.map((pic, index) => (
                             <div key={index} className="flex flex-col gap-2">
                                {pic && <Image src={pic} alt={`Preview ${index}`} width={100} height={100} className="rounded-md object-cover" />}
                                <div className="flex items-center gap-2">
                                   <Input id={`picture-${index}`} type="file" accept="image/*" onChange={(e) => handleFileChange(index, e)} />
                                   <Button variant="destructive" size="icon" onClick={() => removePictureField(index)}>
                                       <X className="h-4 w-4" />
                                   </Button>
                                </div>
                            </div>
                        ))}
                         <Button variant="outline" size="sm" onClick={addPictureField}>
                            <Plus className="mr-2 h-4 w-4" />
                            Add Picture
                         </Button>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setIsOpen(false)}>Cancel</Button>
                    <Button onClick={handleSave}>Save Changes</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}


export default function ProfilePage() {
  const params = useParams();
  const router = useRouter();
  const username = typeof params.username === 'string' ? params.username : '';
  const { state } = useAuth();
  const { currentUser, users } = state;
  const [profileUser, setProfileUser] = useState<User | null | undefined>(undefined);

  useEffect(() => {
    if (username) {
        setProfileUser(users.find(u => u.username === username) || null);
    }
  }, [username, users]);

  if (profileUser === undefined) {
    return <div className="text-center">Loading profile...</div>;
  }

  if (!profileUser) {
    return notFound();
  }
  
  const isOwnProfile = currentUser?.username === profileUser.username;

  const handleProfileUpdate = (updatedUser: User) => {
    setProfileUser(updatedUser);
  };

  const hasPictures = profileUser.profilePictures && profileUser.profilePictures.length > 0;
  const mainPicture = hasPictures ? profileUser.profilePictures![0] : null;
  const galleryPictures = hasPictures ? profileUser.profilePictures!.slice(1) : [];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
        <Card className="relative">
             <Button variant="ghost" size="icon" className="absolute top-4 left-4 z-10 bg-background/50 hover:bg-background/80" onClick={() => router.back()}>
                <ArrowLeft />
            </Button>
            <CardContent className="p-6">
                <div className="flex flex-col items-center gap-6">
                    {mainPicture ? (
                        <div className="w-full aspect-square max-w-md relative rounded-lg overflow-hidden border">
                            <Image src={mainPicture} alt={profileUser.username} fill objectFit="cover" data-ai-hint="profile portrait" />
                        </div>
                    ) : (
                         <div className="w-full aspect-square max-w-md relative rounded-lg overflow-hidden border bg-muted flex items-center justify-center">
                            <UserIcon className="w-1/2 h-1/2 text-muted-foreground" />
                        </div>
                    )}
                    <div className="text-center space-y-2">
                         <h1 className="text-4xl font-headline font-bold">{profileUser.name || profileUser.username}</h1>
                         <p className="text-muted-foreground">@{profileUser.username}</p>
                         <p className="text-muted-foreground text-lg">{profileUser.bio}</p>
                    </div>
                    {isOwnProfile ? (
                        <EditProfileDialog user={profileUser} onUpdate={handleProfileUpdate} />
                    ) : (
                         <Button asChild>
                            <Link href={`/messages/${profileUser.username}`}>
                                <MessageSquare className="mr-2 h-4 w-4" /> Message
                            </Link>
                        </Button>
                    )}
                </div>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground whitespace-pre-wrap">
                    {profileUser.description || "No description provided."}
                </p>
            </CardContent>
        </Card>

        {galleryPictures.length > 0 && (
             <Card>
                <CardHeader>
                    <CardTitle>Gallery</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {galleryPictures.map((pic, index) => (
                            <div key={index} className="aspect-square relative rounded-lg overflow-hidden border">
                                <Image src={pic} alt={`Profile picture ${index + 2}`} fill objectFit="cover" data-ai-hint="lifestyle fashion" />
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        )}
    </div>
  );
}
