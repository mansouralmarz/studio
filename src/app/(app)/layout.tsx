import { AppSidebar } from "@/components/app-sidebar";
import { AuthenticatedLayout } from "@/components/authenticated-layout";
import {
  SidebarProvider,
  SidebarInset,
} from "@/components/ui/sidebar";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthenticatedLayout>
      <SidebarProvider>
        <div className="flex min-h-screen">
          <AppSidebar />
          <SidebarInset className="flex-1">
            <main className="p-4 sm:p-6 lg:p-8 h-full">{children}</main>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </AuthenticatedLayout>
  );
}
