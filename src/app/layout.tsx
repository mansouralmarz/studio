
"use client";

import type { Metadata } from "next";
import { Toaster } from "@/components/ui/toaster";
import "./globals.css";
import React, { useState, useEffect } from 'react';
import { AuthProvider } from '@/hooks/use-auth';
import { GatekeeperForm } from '@/components/gatekeeper-form';


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [isGatePassed, setIsGatePassed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
        const hasPassed = sessionStorage.getItem('flare-gate-passed') === 'true';
        setIsGatePassed(hasPassed);
    } catch (e) {
        // sessionStorage is not available
    } finally {
        setIsLoading(false);
    }
  }, []);

  const handleGateSuccess = () => {
    try {
        sessionStorage.setItem('flare-gate-passed', 'true');
    } catch (e) {
        // sessionStorage is not available
    }
    setIsGatePassed(true);
  };
  
  const metadata: Metadata = {
    title: "Flare",
    description: "An exclusive social space.",
    icons: {
      icon: '/favicon.ico',
    },
  };

  return (
    <html lang="en" className="dark">
      <head>
         <title>{String(metadata.title)}</title>
        <meta name="description" content={String(metadata.description)} />
        {metadata.icons && <link rel="icon" href={(metadata.icons as any).icon} />}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&family=PT+Sans:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased">
         {isLoading ? (
             <div className="flex min-h-screen items-center justify-center">
                <p>Loading...</p>
            </div>
         ) : !isGatePassed ? (
          <GatekeeperForm onSuccess={handleGateSuccess} />
        ) : (
          <AuthProvider>{children}</AuthProvider>
        )}
        <Toaster />
      </body>
    </html>
  );
}