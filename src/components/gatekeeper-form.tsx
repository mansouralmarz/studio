
"use client";

import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { ArrowRight } from "lucide-react";

// In a real app, this would be a secret environment variable.
const GATE_PASSWORD = process.env.NEXT_PUBLIC_GATE_PASSWORD || "password123";

const formSchema = z.object({
  password: z.string().min(1, { message: "Password is required." }),
});

export function GatekeeperForm({ onSuccess }: { onSuccess: () => void }) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      password: "",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    // In a real app, you'd verify this against a backend endpoint
    // that checks the process.env variable.
    // For this prototype, we'll check it client-side.
    if (values.password === GATE_PASSWORD) {
      toast({
        title: "Access Granted",
        description: "Welcome to Flare.",
      });
      onSuccess();
    } else {
      toast({
        variant: "destructive",
        title: "Access Denied",
        description: "Invalid password.",
      });
      setIsLoading(false);
      form.reset();
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
       <div className="w-full max-w-sm space-y-6">
         <div className="text-center space-y-2">
          <h1 className="text-3xl font-headline font-bold">Enter Flare</h1>
          <p className="text-muted-foreground">
            This space is password protected.
          </p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Site Password</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="••••••••"
                      {...field}
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full font-bold" disabled={isLoading}>
              Enter <ArrowRight />
            </Button>
          </form>
        </Form>
      </div>
    </main>
  );
}
