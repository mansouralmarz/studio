
"use client";

import { AuthProvider } from "@/hooks/use-auth";

export function ClientLayout({ children }: { children: React.ReactNode }) {
  // The gatekeeper logic has been removed.
  // AuthProvider now handles the entire auth lifecycle, including persistence.
  return <AuthProvider>{children}</AuthProvider>;
}
