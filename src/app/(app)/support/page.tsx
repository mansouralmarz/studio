
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LifeBuoy } from "lucide-react";

export default function SupportPage() {
  return (
    <div className="max-w-3xl mx-auto">
        <Card>
            <CardHeader className="text-center">
                <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit mb-4">
                    <LifeBuoy className="h-10 w-10 text-primary" />
                </div>
                <CardTitle>Support</CardTitle>
                <CardDescription>
                    How can we help you?
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-center text-muted-foreground">
                    This is a placeholder page for support content.
                    In a real application, you might find FAQs, contact forms, or other help resources here.
                </p>
            </CardContent>
        </Card>
    </div>
  );
}
