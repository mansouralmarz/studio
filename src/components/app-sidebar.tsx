
"use client";

import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "./ui/button";
import {
  Home,
  MapPin,
  MessageSquare,
  Users,
  LogOut,
  Settings,
  LockKeyhole
} from "lucide-react";
import Link from "next/link";

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const menuItems = [
    { href: "/", label: "Timeline", icon: Home },
    { href: "/hotspot", label: "Hotspot", icon: MapPin },
    { href: "/messages", label: "Messages", icon: MessageSquare },
    { href: "/participants", label: "Participants", icon: Users },
  ];

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <LockKeyhole className="h-8 w-8 text-primary" />
          <h1 className="text-2xl font-headline font-bold text-primary group-data-[collapsible=icon]:hidden">
            Enclave
          </h1>
          <div className="ml-auto">
             <SidebarTrigger />
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="p-4">
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                  asChild
                  isActive={pathname === item.href}
                  tooltip={item.label}
                >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>

      <SidebarSeparator />

      <SidebarFooter className="p-4">
        {user && (
          <div className="flex items-center gap-3 w-full">
            <Link href={`/profile/${user.username}`} className="flex-shrink-0">
               <Avatar>
                <AvatarImage
                  src={user.profilePictures?.[0]}
                  alt={user.username}
                  data-ai-hint="profile picture"
                />
                <AvatarFallback>{user.username.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
            </Link>
            <div className="flex-grow overflow-hidden group-data-[collapsible=icon]:hidden">
                <Link href={`/profile/${user.username}`}>
                    <p className="font-bold truncate">{user.username}</p>
                </Link>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              className="group-data-[collapsible=icon]:hidden"
            >
              <LogOut />
              <span className="sr-only">Logout</span>
            </Button>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
