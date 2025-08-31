
"use client";

import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Home,
  MapPin,
  Users,
  LogOut,
  MessageSquare,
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
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useMemo } from "react";


export function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { state, dispatch } = useAuth();
  const { currentUser: user, messages } = state;

  const unreadCount = useMemo(() => {
    if (!user || !messages) return 0;
    const unread = messages.filter(msg => msg.to === user.username && !msg.read);
    const uniqueSenders = new Set(unread.map(msg => msg.from));
    return uniqueSenders.size;
  }, [user, messages]);

  const handleLogout = () => {
    dispatch({ type: 'LOGOUT' });
    router.push("/login");
  };

  const topNavItems = [
    { href: "/hotspot", label: "Hotspot", icon: MapPin },
    { href: "/", label: "Feed", icon: Home },
    { href: "/people", label: "People", icon: Users },
    { href: "/messages", label: "Messages", icon: MessageSquare, badge: unreadCount },
  ];

  return (
    <header className="sticky top-0 z-10">
        <div className="flex items-center justify-between p-4">
            <Link href="/" className="flex items-center gap-2">
                <h1 className="text-xl font-headline font-bold text-primary">
                    Flare
                </h1>
            </Link>
            
            <div className="absolute left-1/2 -translate-x-1/2">
                <div className="relative">
                    <div className="flex space-x-1 rounded-full bg-muted/80 p-1">
                        {topNavItems.map(item => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "relative rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition focus-visible:outline-2",
                                    "flex items-center gap-2"
                                )}
                                style={{
                                    WebkitTapHighlightColor: "transparent",
                                }}
                            >
                                {pathname.startsWith(item.href) && (
                                    <motion.span
                                        layoutId="bubble"
                                        className="absolute inset-0 z-10 bg-background shadow"
                                        style={{ borderRadius: 9999 }}
                                        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                    />
                                )}
                                <item.icon className={cn("h-5 w-5 relative z-20 transition-colors", pathname.startsWith(item.href) ? "text-foreground" : "")} />
                                <span className={cn("hidden sm:block relative z-20 transition-colors", pathname.startsWith(item.href) ? "text-foreground" : "")}>{item.label}</span>
                                {item.badge && item.badge > 0 && (
                                     <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                                        {item.badge}
                                    </span>
                                )}
                            </Link>
                        ))}
                    </div>
                </div>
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
                                <AvatarFallback>{user.name?.charAt(0).toUpperCase() || user.username.charAt(0).toUpperCase()}</AvatarFallback>
                            </Avatar>
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Hi, {user.name || user.username}!</DropdownMenuLabel>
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
        </div>
    </header>
  );
}
