import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  Building2,
  FileText,
  HeartHandshake,
  LayoutDashboard,
  MapPin,
  Settings,
  Stethoscope,
  Users,
} from "lucide-react";
import { useAppStore } from "@/lib/app-store";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const groups = [
  {
    label: "Visão Geral",
    items: [{ title: "Dashboard", url: "/dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Faturamento",
    items: [
      { title: "Convênios", url: "/dashboard/convenios", icon: Building2 },
      { title: "Lançamentos", url: "/dashboard/lancamentos", icon: FileText },
      { title: "Alertas de Fechamento", url: "/dashboard/alertas", icon: Bell },
    ],
  },
  {
    label: "Cadastros",
    items: [
      { title: "Pacientes", url: "/dashboard/pacientes", icon: Users },
      { title: "Médicos", url: "/dashboard/medicos", icon: Stethoscope },
      { title: "Terapeutas", url: "/dashboard/terapeutas", icon: HeartHandshake },
      { title: "Unidades", url: "/dashboard/unidades", icon: MapPin },
    ],
  },
] as const;

export function AppSidebar() {
  const { user, alerts } = useAppStore();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const unread = alerts.filter((a) => !a.read).length;

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex items-center gap-2 px-2 py-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground font-bold">
            CP
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-semibold text-sidebar-foreground">
              Clínica Pauliceia
            </span>
            <span className="text-[11px] text-sidebar-foreground/70">
              Gestão de Faturamento
            </span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {groups.map((g) => (
          <SidebarGroup key={g.label}>
            <SidebarGroupLabel>{g.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {g.items.map((item) => {
                  const active =
                    item.url === "/dashboard"
                      ? pathname === "/dashboard"
                      : pathname.startsWith(item.url);
                  return (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton asChild isActive={active}>
                        <Link to={item.url} className="flex items-center gap-2">
                          <item.icon className="h-4 w-4" />
                          <span>{item.title}</span>
                          {item.url === "/dashboard/alertas" && unread > 0 && (
                            <span className="ml-auto rounded-full bg-destructive px-1.5 text-[10px] font-semibold text-destructive-foreground">
                              {unread}
                            </span>
                          )}
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}

        {user?.role === "admin" && (
          <SidebarGroup>
            <SidebarGroupLabel>Configurações</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname.startsWith("/dashboard/configuracoes")}
                  >
                    <Link
                      to="/dashboard/configuracoes"
                      className="flex items-center gap-2"
                    >
                      <Settings className="h-4 w-4" />
                      <span>Configurações do Sistema</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
    </Sidebar>
  );
}
