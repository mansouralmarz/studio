
"use client";

import * as React from "react";
import * as SA from "@radix-ui/react-scroll-area";
import { cn } from "@/lib/utils";

const ScrollArea = React.forwardRef<
  React.ElementRef<typeof SA.Root>,
  React.ComponentPropsWithoutRef<typeof SA.Root> & { viewportRef?: React.Ref<HTMLDivElement> }
>(({ className, children, viewportRef, ...props }, forwardedRef) => (
  <SA.Root
    ref={forwardedRef}
    className={cn("relative overflow-hidden", className)}
    {...props}
  >
    <SA.Viewport ref={viewportRef} className="h-full w-full rounded-[inherit]">
      {children}
    </SA.Viewport>
    <ScrollBar />
    <SA.Corner />
  </SA.Root>
));
ScrollArea.displayName = "ScrollArea";

const ScrollBar = React.forwardRef<
  React.ElementRef<typeof SA.Scrollbar>,
  React.ComponentPropsWithoutRef<typeof SA.Scrollbar>
>(({ className, orientation = "vertical", ...props }, ref) => (
  <SA.Scrollbar
    ref={ref}
    orientation={orientation}
    className={cn(
      "flex touch-none select-none transition-colors",
      orientation === "vertical" &&
        "h-full w-2.5 border-l border-l-transparent p-[1px]",
      orientation === "horizontal" &&
        "h-2.5 flex-col border-t border-t-transparent p-[1px]",
      className
    )}
    {...props}
  >
    <SA.Thumb className="relative flex-1 rounded-full bg-border" />
  </SA.Scrollbar>
));
ScrollBar.displayName = SA.Scrollbar.displayName;


export { ScrollArea, ScrollBar };

    