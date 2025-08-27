
"use client";

import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { state } = useAuth();
  const { currentUser, isLoading } = state;
  const isAuthenticated = !!currentUser;
  const router = useRouter();
  const [isVerified, setIsVerified] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.replace("/login");
      } else {
        setIsVerified(true);
      }
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading || !isVerified) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return <>{children}</>;
}
