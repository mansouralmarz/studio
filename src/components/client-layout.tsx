"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthProvider } from "@/hooks/use-auth";

const GATEKEEPER_KEY = "enclave-access-granted";

export function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isVerified, setIsVerified] = useState(false);

  useEffect(() => {
    try {
      const accessGranted = localStorage.getItem(GATEKEEPER_KEY) === "true";
      if (!accessGranted && pathname !== "/gate") {
        router.replace("/gate");
      } else {
        setIsVerified(true);
      }
    } catch (e) {
      // In case localStorage is not available
       if (pathname !== "/gate") {
        router.replace("/gate");
      } else {
        setIsVerified(true);
      }
    }
  }, [pathname, router]);

  if (!isVerified && pathname !== "/gate") {
    return null; // or a loading spinner
  }

  return <AuthProvider>{children}</AuthProvider>;
}
