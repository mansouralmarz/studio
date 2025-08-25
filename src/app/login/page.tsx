import { LoginForm } from "@/components/login-form";
import { LockKeyhole } from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
            <div className="inline-block bg-primary/10 p-3 rounded-full">
                <LockKeyhole className="h-8 w-8 text-primary" />
            </div>
          <h1 className="text-3xl font-headline font-bold">Welcome Back</h1>
          <p className="text-muted-foreground">
            Sign in to continue to your Enclave.
          </p>
        </div>
        <LoginForm />
         <p className="text-center text-sm text-muted-foreground">
            {"Don't have an account? "}
            <Link
              href="/signup"
              className="font-medium text-primary hover:underline"
            >
              Sign up
            </Link>
          </p>
      </div>
    </main>
  );
}
