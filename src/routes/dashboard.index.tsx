import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, Bell, Building2, FileText, Users } from "lucide-react";
import { useAppStore } from "@/lib/app-store";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { daysUntil, formatDate } from "@/lib/format";

export const Route = createFileRoute("/dashboard/")({
  component: DashboardHome,
});

function DashboardHome() {
  const { patients, insurances, billings, alerts, closingPeriods } = useAppStore();
  const now = new Date();
  const monthBillings = billings.filter((b) => {
    const d = new Date(b.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const unreadAlerts = alerts.filter((a) => !a.read);

  const cards = [
    {
      label: "Pacientes",
      value: patients.length,
      icon: Users,
      hint: "Cadastrados ativos",
    },
    {
      label: "Convênios Ativos",
      value: insurances.filter((i) => i.active).length,
      icon: Building2,
      hint: `${insurances.length} no total`,
    },
    {
      label: "Lançamentos do mês",
      value: monthBillings.length,
      icon: FileText,
      hint: now.toLocaleDateString("pt-BR", { month: "long", year: "numeric" }),
    },
    {
      label: "Alertas pendentes",
      value: unreadAlerts.length,
      icon: Bell,
      hint: "Fechamentos próximos",
    },
  ];

  const nextClosings = [...closingPeriods]
    .sort(
      (a, b) =>
        new Date(a.closingDate).getTime() - new Date(b.closingDate).getTime(),
    )
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label} className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium uppercase text-muted-foreground">
                  {c.label}
                </p>
                <p className="mt-2 text-3xl font-semibold">{c.value}</p>
                <p className="mt-1 text-xs text-muted-foreground">{c.hint}</p>
              </div>
              <div className="rounded-md bg-primary/10 p-2 text-primary">
                <c.icon className="h-5 w-5" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold">Próximos fechamentos</h2>
          <Link
            to="/dashboard/alertas"
            className="text-xs font-medium text-primary hover:underline"
          >
            Ver alertas
          </Link>
        </div>
        <div className="divide-y">
          {nextClosings.map((cp) => {
            const insurance = insurances.find((i) => i.id === cp.insuranceId);
            const days = daysUntil(cp.closingDate);
            const urgent = days <= 3;
            const warn = days <= 7;
            return (
              <div
                key={cp.id}
                className="flex items-center justify-between py-3"
              >
                <div className="flex items-center gap-3">
                  {urgent && (
                    <AlertTriangle className="h-4 w-4 text-destructive" />
                  )}
                  <div>
                    <p className="text-sm font-medium">{insurance?.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Fecha em {formatDate(cp.closingDate)}
                    </p>
                  </div>
                </div>
                <Badge
                  variant={urgent ? "destructive" : warn ? "secondary" : "outline"}
                >
                  {days < 0
                    ? `${Math.abs(days)} dias atrás`
                    : days === 0
                      ? "Hoje"
                      : `${days} dias`}
                </Badge>
              </div>
            );
          })}
          {nextClosings.length === 0 && (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Nenhum fechamento programado.
            </p>
          )}
        </div>
      </Card>
    </div>
  );
}
