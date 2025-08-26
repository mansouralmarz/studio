
"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Hotspot, User } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardContent, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { formatDistanceToNow } from 'date-fns';
import { MapPin, PlusCircle, Navigation } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { LinkifiedText } from '@/components/linkified-text';
import Link from 'next/link';

const hotspotSchema = z.object({
  location: z.string().min(1, 'Location is required'),
  description: z.string().min(1, 'Description is required'),
});

export default function HotspotPage() {
  const { user, users, getHotspots, addHotspot } = useAuth();
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    setHotspots(getHotspots());
  }, [getHotspots]);
  
  const form = useForm<z.infer<typeof hotspotSchema>>({
    resolver: zodResolver(hotspotSchema),
    defaultValues: { location: '', description: '' },
  });

  const onSubmit = (values: z.infer<typeof hotspotSchema>) => {
    if (!user) return;
    addHotspot(values);
    setHotspots(getHotspots());
    form.reset();
    toast({ title: "Hotspot created!", description: "Your plans have been shared." });
  };
  
  const getUserAvatar = (username: string) => {
    const hotspotAuthor = users.find(u => u.username === username);
    return hotspotAuthor?.profilePictures?.[0] ?? "";
  }

  return (
    <div className="grid md:grid-cols-3 gap-8">
      <div className="md:col-span-1 space-y-8">
        <div>
          <h1 className="text-4xl font-headline font-bold">Hotspot</h1>
          <p className="text-muted-foreground">Share your location or future plans.</p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><PlusCircle /> Create Hotspot</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Location</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Downtown Cafe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea placeholder="e.g., Grabbing coffee around 3 PM, anyone join?" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full">Share</Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>

      <div className="md:col-span-2 space-y-6">
        {hotspots.length > 0 ? (
          hotspots.map((hotspot) => (
            <Card key={hotspot.id} className="flex flex-col">
              <div className="flex gap-4 p-4">
                <Avatar className="mt-1">
                    <AvatarImage src={getUserAvatar(hotspot.author)} data-ai-hint="profile picture" />
                    <AvatarFallback>{hotspot.author.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                <div className="flex-grow">
                  <CardHeader className="p-0 mb-2">
                      <CardTitle className="text-lg flex items-center gap-2"><MapPin className="h-5 w-5 text-primary" />{hotspot.location}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                          Shared by <span className="font-medium text-foreground">{hotspot.author}</span>
                          {' '}&bull;{' '}
                          {formatDistanceToNow(new Date(hotspot.createdAt), { addSuffix: true })}
                      </p>
                  </CardHeader>
                  <CardContent className="p-0">
                    <p className="text-muted-foreground"><LinkifiedText text={hotspot.description} /></p>
                  </CardContent>
                </div>
              </div>
               <CardFooter className="p-4 pt-0 mt-2">
                    <Button asChild className="ml-auto">
                        <Link href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hotspot.location)}`} target="_blank">
                           <Navigation className="mr-2 h-4 w-4" /> Heading there
                        </Link>
                    </Button>
                </CardFooter>
            </Card>
          ))
        ) : (
          <div className="text-center py-24 text-muted-foreground border-2 border-dashed rounded-lg">
            <MapPin className="mx-auto h-12 w-12" />
            <p className="font-bold mt-4 text-lg">No active hotspots.</p>
            <p>Be the first to share where you are or where you're going.</p>
          </div>
        )}
      </div>
    </div>
  );
}
