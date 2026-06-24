import { createFileRoute } from "@tanstack/react-router";
import { Bell, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { useAppStore } from "@/lib/app-store";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared";
import { daysUntil, formatDate } from "@/lib/format";

export const Route = createFileRoute("/dashboard/alertas")({
  component: AlertasPage,
});

function AlertasPage() {
  const { alerts, insurances, markAlertRead } = useAppStore();

  if (alerts.length === 0) {
    return <EmptyState icon={Bell} title="Nenhum alerta no momento" />;
  }

  return (
    <div className="space-y-3">
      {alerts.map((a) => {
        const ins = insurances.find((i) => i.id === a.insuranceId);
        const days = daysUntil(a.closingDate);
        const urgent = days <= 3;
        const warn = days <= 7;
        return (
          <Card
            key={a.id}
            className={`flex items-center justify-between p-4 ${
              a.read ? "opacity-60" : ""
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`rounded-md p-2 ${
                  urgent
                    ? "bg-destructive/10 text-destructive"
                    : warn
                      ? "bg-yellow-500/10 text-yellow-700"
                      : "bg-primary/10 text-primary"
                }`}
              >
                <Bell className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium">{ins?.name}</p>
                <p className="text-xs text-muted-foreground">
                  Fechamento em {formatDate(a.closingDate)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge
                variant={urgent ? "destructive" : warn ? "secondary" : "outline"}
              >
                {days < 0
                  ? `${Math.abs(days)} dias atrás`
                  : days === 0
                    ? "Hoje"
                    : `${days} dias restantes`}
              </Badge>
              {!a.read && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    markAlertRead(a.id);
                    toast.success("Marcado como lido");
                  }}
                >
                  <CheckCircle2 className="h-4 w-4" /> Marcar como lido
                </Button>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
