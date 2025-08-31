
import type { Metadata } from "next";
import { Toaster } from "@/components/ui/toaster";
import "./globals.css";
import React from 'react';
import { ClientLayout } from "@/components/client-layout";


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  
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
         <ClientLayout>{children}</ClientLayout>
        <Toaster />
      </body>
    </html>
  );
}
