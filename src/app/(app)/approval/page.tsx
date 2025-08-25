
"use client";

import { useAuth } from "@/hooks/use-auth";
import type { User } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Check, Link as LinkIcon, UserCheck } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";


function PendingApprovalSection({ onUserUpdate }: { onUserUpdate: () => void }) {
    const { users, approveUser } = useAuth();
    const pendingUsers = users.filter(u => u.status === 'pending');

    if (pendingUsers.length === 0) {
        return (
             <div className="text-center py-24 text-muted-foreground border-2 border-dashed rounded-lg">
                <UserCheck className="mx-auto h-12 w-12" />
                <p className="font-bold mt-4 text-lg">No pending approvals.</p>
                <p>All users are currently active.</p>
            </div>
        );
    }

    const handleApprove = (username: string) => {
        approveUser(username);
        onUserUpdate();
    }

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {pendingUsers.map(user => (
                    <Card key={user.username} className="flex flex-col">
                        <CardContent className="p-6 flex flex-col items-center text-center gap-4 flex-grow">
                            <Avatar className="h-24 w-24 border-2 border-amber-500">
                                <AvatarImage src={user.profilePictures?.[0]} alt={user.username} data-ai-hint="profile portrait" />
                                <AvatarFallback className="text-4xl">{user.username.charAt(0).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <h3 className="font-bold text-lg font-headline">{user.username}</h3>

                            {user.socialMediaLinks && user.socialMediaLinks.length > 0 && (
                                <div className="text-left w-full space-y-2 text-sm">
                                    <p className="font-bold">Social Links:</p>
                                    <ul className="space-y-1">
                                    {user.socialMediaLinks.map((link, index) => (
                                        <li key={index} className="flex items-center gap-2">
                                            <LinkIcon className="h-4 w-4 text-muted-foreground"/>
                                            <a href={link} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline truncate" title={link}>
                                                {link.replace('https://', '').replace('www.','')}
                                            </a>
                                        </li>
                                    ))}
                                    </ul>
                                </div>
                            )}

                        </CardContent>
                        <div className="p-4 border-t">
                             <Button className="w-full" onClick={() => handleApprove(user.username)}>
                                <Check className="mr-2 h-4 w-4" /> Approve
                            </Button>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    )
}


export default function ApprovalPage() {
  const { user: currentUser, users } = useAuth();
  const [userList, setUserList] = useState(users);
  const router = useRouter();

  // Redirect if not an admin
  if (currentUser?.role !== 'admin') {
    router.replace('/');
    return null;
  }

  const handleUserUpdate = () => {
    setUserList([...users]); 
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
          <h1 className="text-4xl font-headline font-bold">Pending Approvals</h1>
          <p className="text-muted-foreground">Review and approve new users who have signed up without a referral code.</p>
      </div>
      <PendingApprovalSection onUserUpdate={handleUserUpdate} />
    </div>
  );
}

