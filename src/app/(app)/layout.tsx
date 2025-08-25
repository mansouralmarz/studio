
import { AppBottomNav } from "@/components/app-bottom-nav";
import { AppHeader } from "@/components/app-header";
import { AuthenticatedLayout } from "@/components/authenticated-layout";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthenticatedLayout>
      <div className="flex flex-col min-h-screen">
        <AppHeader />
        <main className="flex-1 bg-background p-4 sm:p-6 lg:p-8">
            {children}
        </main>
        <AppBottomNav />
      </div>
    </AuthenticatedLayout>
  );
}
