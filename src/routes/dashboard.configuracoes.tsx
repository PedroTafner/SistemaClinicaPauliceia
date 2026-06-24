import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { useAppStore } from "@/lib/app-store";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/dashboard/configuracoes")({
  component: ConfigPage,
});

function ConfigPage() {
  const { user, smtp, updateSmtp } = useAppStore();
  const [f, setF] = useState(smtp);
  const [loading, setLoading] = useState(false);

  if (user && user.role !== "admin") {
    return <Navigate to="/dashboard" />;
  }

  function save() {
    setLoading(true);
    setTimeout(() => {
      updateSmtp(f);
      toast.success("Configurações salvas");
      setLoading(false);
    }, 400);
  }

  return (
    <div className="space-y-6">
      <Card className="space-y-4 p-6">
        <div>
          <h2 className="text-lg font-semibold">Configuração de SMTP</h2>
          <p className="text-sm text-muted-foreground">
            Servidor de envio de e-mails do sistema.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label>Host</Label>
            <Input
              value={f.host}
              onChange={(e) => setF({ ...f, host: e.target.value })}
            />
          </div>
          <div>
            <Label>Porta</Label>
            <Input
              type="number"
              value={f.port}
              onChange={(e) => setF({ ...f, port: Number(e.target.value) })}
            />
          </div>
          <div>
            <Label>Usuário</Label>
            <Input
              value={f.user}
              onChange={(e) => setF({ ...f, user: e.target.value })}
            />
          </div>
          <div>
            <Label>Senha</Label>
            <Input
              type="password"
              value={f.password}
              onChange={(e) => setF({ ...f, password: e.target.value })}
            />
          </div>
          <div>
            <Label>E-mail remetente</Label>
            <Input
              type="email"
              value={f.fromEmail}
              onChange={(e) => setF({ ...f, fromEmail: e.target.value })}
            />
          </div>
          <div>
            <Label>Nome remetente</Label>
            <Input
              value={f.fromName}
              onChange={(e) => setF({ ...f, fromName: e.target.value })}
            />
          </div>
        </div>
        <Button onClick={save} disabled={loading}>
          {loading ? "Salvando..." : "Salvar configurações"}
        </Button>
      </Card>

      <Card className="space-y-2 p-6">
        <h2 className="text-lg font-semibold">Informações do sistema</h2>
        <ul className="text-sm text-muted-foreground">
          <li>Versão: 1.0.0 (mock)</li>
          <li>Banco de dados: pendente (Supabase a ser conectado)</li>
          <li>Ambiente: desenvolvimento</li>
        </ul>
      </Card>
    </div>
  );
}
