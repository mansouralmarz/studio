"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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

// In a real app, this would be an environment variable.
const GATEKEEPER_PASSWORD = "password123";
const GATEKEEPER_KEY = "enclave-access-granted";

const formSchema = z.object({
  password: z.string().min(1, { message: "Password is required." }),
});

export function GatekeeperForm() {
  const router = useRouter();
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
    if (values.password === GATEKEEPER_PASSWORD) {
      try {
        localStorage.setItem(GATEKEEPER_KEY, "true");
        toast({
          title: "Access Granted",
          description: "Welcome to the Enclave.",
        });
        router.push("/login");
      } catch (e) {
         toast({
          variant: "destructive",
          title: "Error",
          description: "Could not save access permission. Please enable cookies/localStorage.",
        });
        setIsLoading(false);
      }
    } else {
      toast({
        variant: "destructive",
        title: "Access Denied",
        description: "The password you entered is incorrect.",
      });
      setIsLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input
                  type="password"
                  placeholder="Enter access password"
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
  );
}
