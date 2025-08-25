import { GatekeeperForm } from "@/components/gatekeeper-form";
import { LockKeyhole } from "lucide-react";

export default function GatePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
            <div className="inline-block bg-primary/10 p-3 rounded-full">
                <LockKeyhole className="h-8 w-8 text-primary" />
            </div>
          <h1 className="text-3xl font-headline font-bold text-primary">
            Enclave
          </h1>
          <p className="text-muted-foreground">
            Access to this space is restricted. Please enter the password to proceed.
          </p>
        </div>
        <GatekeeperForm />
      </div>
    </main>
  );
}
