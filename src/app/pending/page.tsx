
"use client";

import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Hourglass, Trash2, Ticket } from "lucide-react";
import { Separator } from "@/components/ui/separator";

function ReferralCodeSection() {
    const { user, tryReferralCode } = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    const [code, setCode] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleReferralSubmit = () => {
        if (!user || !code.trim()) {
            toast({ variant: "destructive", title: "Please enter a referral code." });
            return;
        }
        setIsLoading(true);
        const success = tryReferralCode(user.username, code);
        if (success) {
            toast({ title: "Access Granted!", description: "Your account is now active. Welcome!" });
            router.push("/");
        } else {
            toast({ variant: "destructive", title: "Invalid Referral Code", description: "Please check the code and try again." });
            setIsLoading(false);
        }
    }

    return (
         <div className="space-y-4">
            <div className="flex items-center gap-2">
                <Ticket className="h-5 w-5 text-primary" />
                <Label htmlFor="referral-code" className="text-base">Have a Referral Code?</Label>
            </div>
            <div className="flex items-center gap-2">
                <Input 
                    id="referral-code"
                    value={code} 
                    onChange={e => setCode(e.target.value)} 
                    placeholder="Enter code for instant access"
                    disabled={isLoading}
                />
            </div>
            <Button onClick={handleReferralSubmit} disabled={isLoading || !code.trim()} className="w-full">
                Activate Account
            </Button>
        </div>
    )
}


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
            <Card className="w-full max-w-lg">
                <CardHeader className="text-center">
                    <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit mb-4">
                        <Hourglass className="h-10 w-10 text-primary" />
                    </div>
                    <CardTitle>Approval Pending</CardTitle>
                    <CardDescription>
                        Your account is currently awaiting approval from a moderator.
                        You can add social media links to help with screening, or enter a referral code for instant access.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-4">
                        <Label>Social Media Links for Screening</Label>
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
                         <Button onClick={handleSaveChanges}>Save Social Links</Button>
                    </div>

                    <Separator className="my-6" />

                    <ReferralCodeSection />
                    
                    <Separator className="my-6" />

                    <Button variant="secondary" onClick={handleLogout} className="w-full">Log Out</Button>
                </CardContent>
            </Card>
        </main>
    );
}
