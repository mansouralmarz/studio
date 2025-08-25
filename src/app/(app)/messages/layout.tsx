
"use client";

import { useAuth } from "@/hooks/use-auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Users, MessageSquareDashed, PlusCircle, Image as ImageIcon, Trash2 } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { User } from "@/lib/types";
import { useState } from "react";
import { LinkifiedText } from "@/components/linkified-text";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";


function NewConversationDialog() {
    const { users, user: currentUser } = useAuth();
    const router = useRouter();
    const [isOpen, setIsOpen] = useState(false);

    const otherUsers = users.filter(u => u.username !== currentUser?.username);

    const handleUserSelect = (user: User) => {
        router.push(`/messages/${user.username}`);
        setIsOpen(false);
    }

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon">
                    <PlusCircle className="h-5 w-5" />
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Start a new conversation</DialogTitle>
                </DialogHeader>
                <ScrollArea className="max-h-[60vh]">
                    <div className="space-y-2 p-1">
                        {otherUsers.map(user => (
                            <div key={user.username} onClick={() => handleUserSelect(user)} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted cursor-pointer">
                                 <Avatar>
                                    <AvatarImage src={user.profilePictures?.[0]} data-ai-hint="profile picture" />
                                    <AvatarFallback>
                                        {user.username.charAt(0).toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                <span className="font-medium">{user.username}</span>
                            </div>
                        ))}
                    </div>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    )
}

function DeleteConversationAlert({ username, onDeleted }: { username: string, onDeleted: () => void }) {
    const { deleteConversation } = useAuth();
    const { toast } = useToast();

    const handleDelete = () => {
        deleteConversation(username);
        toast({ title: "Conversation deleted", description: "The chat history has been cleared." });
        onDeleted();
    };

    return (
        <AlertDialog>
            <AlertDialogTrigger asChild>
                 <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10" onClick={(e) => e.stopPropagation()}>
                    <Trash2 className="h-4 w-4" />
                </Button>
            </AlertDialogTrigger>
             <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This will permanently delete the conversation with <span className="font-bold">@{username}</span> for both you and them. This action cannot be undone.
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

function ConversationList() {
  const { conversationList, user: currentUser, getConversationList } = useAuth();
  const [conversations, setConversations] = useState(getConversationList());
  const pathname = usePathname();
  const router = useRouter();

  // Use the conversationList from the hook as it's state-managed
  // and will update automatically.
  const convos = useAuth().conversationList;

  const handleConversationDeleted = () => {
    // The hook will update the list, no need to manually refresh here.
    // If the currently viewed chat is deleted, navigate back to the root message page
     if (!pathname.startsWith('/messages/')) return;
     const deletedUsername = pathname.split('/')[3];
     const conversationExists = convos.some(c => c.user.username === deletedUsername);
     if (!conversationExists) {
        router.push('/messages');
     }
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2"><Users /> Conversations</CardTitle>
        <NewConversationDialog />
      </CardHeader>
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {convos.length === 0 ? (
             <div className="text-center py-24 text-muted-foreground">
                <MessageSquareDashed className="mx-auto h-12 w-12" />
                <p className="font-bold mt-4 text-lg">No conversations yet.</p>
                <p>Start a new chat from a user's profile.</p>
            </div>
          ) : (
            convos.map(({ user, lastMessage }) => {
              if (!user) return null;
              const isActive = pathname === `/messages/${user.username}`;
              const messageContent = lastMessage.imageUrl && !lastMessage.text 
                ? <span className="flex items-center gap-1"><ImageIcon className="h-4 w-4" /> Photo</span>
                : lastMessage.text;

              return (
                <div key={user.username} className={cn("group relative", isActive && "bg-muted", "rounded-lg")}>
                    <Link href={`/messages/${user.username}`} className="block">
                    <div className={cn(
                        "flex items-start gap-3 p-3 transition-colors cursor-pointer",
                    )}>
                        <Avatar>
                        <AvatarImage src={user.profilePictures?.[0]} data-ai-hint="profile picture" />
                        <AvatarFallback>
                            {user.username.charAt(0).toUpperCase()}
                        </AvatarFallback>
                        </Avatar>
                        <div className="flex-grow overflow-hidden">
                        <div className="flex justify-between items-center">
                            <span className="font-medium truncate">{user.username}</span>
                            <span className="text-xs text-muted-foreground flex-shrink-0">
                                {formatDistanceToNow(new Date(lastMessage.createdAt), { addSuffix: true })}
                            </span>
                        </div>
                        <div className="text-sm text-muted-foreground truncate">
                            {lastMessage.sender === currentUser?.username && 'You: '}
                            {typeof messageContent === "string" ? <LinkifiedText text={messageContent} /> : messageContent}
                        </div>
                        </div>
                    </div>
                    </Link>
                    <div className="absolute right-1 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                         <DeleteConversationAlert username={user.username} onDeleted={handleConversationDeleted} />
                    </div>
                </div>
              )
            })
          )}
        </div>
      </ScrollArea>
    </Card>
  );
}


export default function MessagesLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isRootMessages = pathname === '/messages';

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 h-full md:h-[calc(100vh-6rem)] gap-4">
           {/* On mobile, only show ConversationList if at /messages */}
            <div className={cn("md:col-span-1", !isRootMessages && "hidden md:block")}>
                <ConversationList />
            </div>

            {/* On mobile, only show the chat content if not at /messages */}
            <div className={cn("md:col-span-2", isRootMessages && "hidden md:block")}>
                {isRootMessages ? (
                    <Card className="h-full hidden md:flex flex-col items-center justify-center text-center text-muted-foreground">
                        <MessageSquareDashed className="h-16 w-16" />
                        <CardHeader>
                            <CardTitle>Select a conversation</CardTitle>
                            <CardContent>
                                <p>Choose a friend from the list to start chatting.</p>
                            </CardContent>
                        </CardHeader>
                    </Card>
                ) : (
                   children
                )}
            </div>
        </div>
    );
}
