import { useNavigate, useRouterState } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { useAppStore } from "@/lib/app-store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { toast } from "sonner";

const titles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/dashboard/convenios": "Convênios",
  "/dashboard/lancamentos": "Lançamentos",
  "/dashboard/alertas": "Alertas de Fechamento",
  "/dashboard/pacientes": "Pacientes",
  "/dashboard/medicos": "Médicos",
  "/dashboard/terapeutas": "Terapeutas",
  "/dashboard/unidades": "Unidades",
  "/dashboard/configuracoes": "Configurações do Sistema",
};

export function DashboardHeader() {
  const { user, logout } = useAppStore();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const title =
    titles[pathname] ??
    Object.entries(titles)
      .filter(([k]) => pathname.startsWith(k))
      .sort((a, b) => b[0].length - a[0].length)[0]?.[1] ??
    "Dashboard";

  return (
    <header className="flex h-14 items-center justify-between border-b bg-background px-4">
      <div className="flex items-center gap-3">
        <SidebarTrigger />
        <h1 className="text-base font-semibold text-foreground">{title}</h1>
      </div>
      <div className="flex items-center gap-3">
        {user && (
          <>
            <div className="hidden text-right sm:block">
              <div className="text-sm font-medium leading-tight">{user.name}</div>
              <div className="text-xs text-muted-foreground">{user.email}</div>
            </div>
            <Badge variant={user.role === "admin" ? "default" : "secondary"}>
              {user.role === "admin" ? "Admin" : "Usuário"}
            </Badge>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                logout();
                toast.success("Sessão encerrada");
                navigate({ to: "/login" });
              }}
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sair</span>
            </Button>
          </>
        )}
      </div>
    </header>
  );
}
