
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LifeBuoy, MessageSquare } from "lucide-react";
import Link from "next/link";

const ADMIN_USERNAME = "Donotfuckingtrashthis";

export default function SupportPage() {
  return (
    <div className="max-w-3xl mx-auto">
        <Card>
            <CardHeader className="text-center">
                <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit mb-4">
                    <LifeBuoy className="h-10 w-10 text-primary" />
                </div>
                <CardTitle>Contact Support</CardTitle>
                <CardDescription>
                    Need help? Send a message directly to the administrator.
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
