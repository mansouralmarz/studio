
"use client";

import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Hourglass, Trash2 } from "lucide-react";

export default function PendingPage() {
    const { user, updateUser, logout } = useAuth();
    const router = useRouter();
    const { toast } = useToast();

    const [socialLinks, setSocialLinks] = useState<string[]>(user?.socialMediaLinks || [""]);

    useEffect(() => {
        // If there's no user, or the user is not pending, redirect them.
        if (!user || user.status !== 'pending') {
            router.replace('/');
        }
    }, [user, router]);

    const handleLinkChange = (index: number, value: string) => {
        const newLinks = [...socialLinks];
        newLinks[index] = value;
        setSocialLinks(newLinks);
    };

    const addLinkField = () => {
        if (socialLinks.length < 5) { // Limit to 5 links
            setSocialLinks([...socialLinks, ""]);
        }
    };

    const removeLinkField = (index: number) => {
        if (socialLinks.length > 1) {
            const newLinks = socialLinks.filter((_, i) => i !== index);
            setSocialLinks(newLinks);
        } else {
            setSocialLinks([""]);
        }
    };

    const handleSaveChanges = () => {
        if (!user) return;
        const updatedUser = {
            ...user,
            socialMediaLinks: socialLinks.filter(link => link && link.trim() !== "")
        };
        updateUser(updatedUser);
        toast({ title: "Social links saved!", description: "Moderators will be able to see these links." });
    };

    const handleLogout = () => {
        logout();
        router.push("/login");
    }

    if (!user || user.status !== 'pending') {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <p>Loading...</p>
            </div>
        );
    }
    
    return (
        <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-muted/40">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit mb-4">
                        <Hourglass className="h-10 w-10 text-primary" />
                    </div>
                    <CardTitle>Approval Pending</CardTitle>
                    <CardDescription>
                        Your account is currently awaiting approval from a moderator.
                        You can add links to your social media profiles to help with the screening process.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-4">
                        <Label>Social Media Links</Label>
                        {socialLinks.map((link, index) => (
                             <div key={index} className="flex items-center gap-2">
                                <Input 
                                    value={link} 
                                    onChange={e => handleLinkChange(index, e.target.value)} 
                                    placeholder="e.g., https://twitter.com/username"
                                />
                                <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    onClick={() => removeLinkField(index)}
                                    disabled={socialLinks.length === 1 && link === ""}
                                    aria-label="Remove link"
                                >
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                            </div>
                        ))}
                         <Button variant="outline" size="sm" onClick={addLinkField} disabled={socialLinks.length >= 5}>
                            Add another link
                        </Button>
                    </div>
                     <div className="flex flex-col gap-2">
                        <Button onClick={handleSaveChanges}>Save Links</Button>
                        <Button variant="secondary" onClick={handleLogout}>Log Out</Button>
                    </div>
                </CardContent>
            </Card>
        </main>
    );
}
