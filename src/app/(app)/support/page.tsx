
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LifeBuoy, MessageSquare, ShieldCheck, Handshake, Ban } from "lucide-react";
import Link from "next/link";

const ADMIN_USERNAME = "Donotfuckingtrashthis";

const rules = [
    {
        icon: Handshake,
        title: "This is a test-run",
        description: "This is still a test run. We are not fully operating as an app/website. idk we might even delete it. unless its fun. make it fun."
    },
    {
        icon: Ban,
        title: "Do not post shit that will take this down.",
        description: "This platform is under constant moderation. Do not post anything that could jeopardize it. Do not post explicit content. Be smart."
    },
    {
        icon: ShieldCheck,
        title: "Do not trust everyone.",
        description: "You are here because you are trusted. Help maintain a positive community by being mindful of who you invite and how you interact. Be mindful, not weird."
    }
]

export default function SupportPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
            <h1 className="text-4xl font-headline font-bold">Community Guidelines</h1>
            <p className="text-muted-foreground">Help us keep Flare a safe and welcoming space for everyone.</p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6">
            {rules.map((rule, index) => (
                 <Card key={rule.title} className="relative">
                    <div className="absolute top-2 left-2 flex items-center justify-center h-6 w-6 rounded-full bg-primary text-primary-foreground font-bold text-sm">
                        {index + 1}
                    </div>
                    <CardHeader className="items-center text-center pt-10">
                         <div className="p-3 rounded-full bg-primary/10 w-fit">
                            <rule.icon className="h-8 w-8 text-primary" />
                        </div>
                        <CardTitle>{rule.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="text-center">
                        <p className="text-muted-foreground">{rule.description}</p>
                    </CardContent>
                </Card>
            ))}
        </div>

        <Card className="!mt-12">
            <CardHeader className="text-center">
                <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit mb-4">
                    <LifeBuoy className="h-10 w-10 text-primary" />
                </div>
                <CardTitle>Contact Support</CardTitle>
                <CardDescription>
                    Still need help or need to report an issue? Send a message directly to the administrator.
                </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
                <Button asChild size="lg">
                    <Link href={`/messages/${ADMIN_USERNAME}`}>
                        <MessageSquare className="mr-2 h-5 w-5" />
                        Message Admin
                    </Link>
                </Button>
            </CardContent>
        </Card>
    </div>
  );
}
