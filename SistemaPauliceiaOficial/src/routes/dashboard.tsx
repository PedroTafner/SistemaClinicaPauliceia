import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { DashboardHeader } from "@/components/dashboard-header";
import { useAppStore } from "@/lib/app-store";

export const Route = createFileRoute("/dashboard")({
  component: DashboardLayout,
});

function DashboardLayout() {
  const { user } = useAppStore();
  const navigate = useNavigate();

  useEffect(() => {
    // Verifica autenticação após hidratação do storage
    const t = setTimeout(() => {
      if (typeof window === "undefined") return;
      const raw = window.localStorage.getItem("pauliceia.auth.user");
      if (!raw && !user) navigate({ to: "/login", replace: true });
    }, 50);
    return () => clearTimeout(t);
  }, [user, navigate]);

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <SidebarInset className="flex flex-1 flex-col">
          <DashboardHeader />
          <main className="flex-1 overflow-x-hidden bg-muted/30 p-4 md:p-6">
            <Outlet />
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
