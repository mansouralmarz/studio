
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
import { useAuth } from "@/hooks/use-auth";
import { LogIn } from "lucide-react";
import { seedUsers } from "@/lib/seed-data";

const formSchema = z.object({
  username: z.string().min(1, { message: "Username is required." }),
  password: z.string().min(1, { message: "Password is required." }),
});

export function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const { state, dispatch } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);

    const userInSeed = seedUsers.find(u => u.username === values.username);
    if (userInSeed && userInSeed.password === values.password) {
        dispatch({ type: 'LOGIN_SUCCESS', payload: { user: userInSeed } });
        toast({ title: "Login Successful", description: "Redirecting to your feed..." });
        router.push("/");
        return;
    }

    const userInState = state.users.find(u => u.username === values.username && u.password === values.password);
    if (userInState) {
        dispatch({ type: 'LOGIN_SUCCESS', payload: { user: userInState } });
        toast({ title: "Login Successful", description: "Redirecting to your feed..." });
        router.push("/");
        return;
    }
    
    toast({
        variant: "destructive",
        title: "Login Failed",
        description: "Invalid username or password.",
    });
    setIsLoading(false);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="username"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Username</FormLabel>
              <FormControl>
                <Input placeholder="your_username" {...field} disabled={isLoading} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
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
          Login <LogIn />
        </Button>
      </form>
    </Form>
  );
}
