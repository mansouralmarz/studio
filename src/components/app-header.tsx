
"use client";

import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "./ui/button";
import {
  Home,
  MapPin,
  Users,
  LogOut,
  LockKeyhole,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"


export function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const topNavItems = [
    { href: "/", label: "Timeline", icon: Home },
    { href: "/hotspot", label: "Hotspot", icon: MapPin },
    { href: "/participants", label: "Participants", icon: Users },
  ];

  if (user?.role === 'admin') {
    topNavItems.push({ href: "/approval", label: "Approval", icon: UserCheck });
  }

  return (
    <header className="sticky top-0 z-10 flex items-center justify-between p-4 border-b bg-background/80 backdrop-blur-sm">
        <Link href="/" className="flex items-center gap-2">
            <LockKeyhole className="h-7 w-7 text-primary" />
            <h1 className="text-xl font-headline font-bold text-primary hidden sm:block">
                Enclave
            </h1>
        </Link>
        
        <div className="absolute left-1/2 -translate-x-1/2">
             <Tabs value={pathname}>
                <TabsList>
                    {topNavItems.map(item => (
                        <TabsTrigger value={item.href} asChild key={item.href}>
                             <Link href={item.href} className="flex flex-col sm:flex-row sm:gap-2 h-full items-center justify-center p-2">
                                <item.icon className="h-5 w-5" />
                                <span className="hidden sm:block text-sm">{item.label}</span>
                            </Link>
                        </TabsTrigger>
                    ))}
                </TabsList>
            </Tabs>
        </div>


        {user && (
           <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <button>
                        <Avatar>
                            <AvatarImage
                            src={user.profilePictures?.[0]}
                            alt={user.username}
                            data-ai-hint="profile picture"
                            />
                            <AvatarFallback>{user.username.charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuLabel>My Account</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                        <Link href={`/profile/${user.username}`}>Profile</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleLogout}>
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>Logout</span>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        )}
    </header>
  );
}
