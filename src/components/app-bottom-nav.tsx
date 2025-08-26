
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageSquare, LifeBuoy } from "lucide-react";
import { cn } from "@/lib/utils";

export function AppBottomNav() {
    const pathname = usePathname();

    const navItems = [
        { href: "/messages", label: "Messages", icon: MessageSquare },
        { href: "/support", label: "Support", icon: LifeBuoy },
    ];

    const isActive = (href: string) => pathname.startsWith(href);

    return (
        <footer className="sticky bottom-0 z-10 w-full border-t bg-background/80 backdrop-blur-sm">
            <nav className="grid grid-cols-2 h-14">
                {navItems.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                            "flex flex-col items-center justify-center gap-1 text-xs font-medium",
                            isActive(item.href) ? "text-primary" : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        <item.icon className="h-5 w-5" />
                        <span>{item.label}</span>
                    </Link>
                ))}
            </nav>
        </footer>
    )
}
