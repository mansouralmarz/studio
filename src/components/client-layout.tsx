
"use client";

import React, { useState, useEffect } from "react";
import { AuthProvider } from "@/hooks/use-auth";
import { GatekeeperForm } from "./gatekeeper-form";


const GATEKEEPER_KEY = 'flare-gate-passed';

export function ClientLayout({ children }: { children: React.ReactNode }) {
  const [isGatePassed, setIsGatePassed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
        const hasPassed = sessionStorage.getItem(GATEKEEPER_KEY) === 'true';
        setIsGatePassed(hasPassed);
    } catch (e) {
        // sessionStorage is not available
    } finally {
        setIsLoading(false);
    }
  }, []);

  const handleGateSuccess = () => {
    try {
        sessionStorage.setItem(GATEKEEPER_KEY, 'true');
    } catch (e) {
        // sessionStorage is not available
    }
    setIsGatePassed(true);
  };
  
  if (isLoading) {
    return (
        <div className="flex min-h-screen items-center justify-center">
            <p>Loading...</p>
        </div>
    );
  }

  if (!isGatePassed) {
    return <GatekeeperForm onSuccess={handleGateSuccess} />;
  }

  return <AuthProvider>{children}</AuthProvider>;
}
