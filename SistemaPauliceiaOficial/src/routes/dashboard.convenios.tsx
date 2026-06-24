import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Building2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAppStore } from "@/lib/app-store";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { DeleteConfirm, EmptyState } from "@/components/shared";
import { formatCurrency, formatDate } from "@/lib/format";

export const Route = createFileRoute("/dashboard/convenios")({
  component: ConveniosPage,
});

function ConveniosPage() {
  const {
    user,
    insurances,
    billings,
    patients,
    closingPeriods,
    addInsurance,
    updateInsurance,
    removeInsurance,
  } = useAppStore();
  const isAdmin = user?.role === "admin";

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = insurances.find((i) => i.id === selectedId) ?? null;

  const [openNew, setOpenNew] = useState(false);
  const [form, setForm] = useState({
    name: "",
    code: "",
    closingDay: 25,
    active: true,
  });

  function submitNew() {
    if (!form.name || !form.code) {
      toast.error("Preencha nome e código");
      return;
    }
    addInsurance(form);
    toast.success("Convênio criado");
    setForm({ name: "", code: "", closingDay: 25, active: true });
    setOpenNew(false);
  }

  if (selected) {
    const insBillings = billings.filter((b) => b.insuranceId === selected.id);
    const periods = closingPeriods.filter((p) => p.insuranceId === selected.id);
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <Button variant="ghost" size="sm" onClick={() => setSelectedId(null)}>
              ← Voltar
            </Button>
            <h2 className="mt-2 text-xl font-semibold">{selected.name}</h2>
            <p className="text-sm text-muted-foreground">
              Código {selected.code} · Fechamento dia {selected.closingDay}
            </p>
          </div>
          <Badge variant={selected.active ? "default" : "secondary"}>
            {selected.active ? "Ativo" : "Inativo"}
          </Badge>
        </div>

        <Tabs defaultValue="atual">
          <TabsList>
            <TabsTrigger value="atual">Lançamentos do período</TabsTrigger>
            <TabsTrigger value="hist">Histórico</TabsTrigger>
            <TabsTrigger value="config">Período de fechamento</TabsTrigger>
          </TabsList>
          <TabsContent value="atual">
            <Card className="p-4">
              {insBillings.length === 0 ? (
                <EmptyState
                  icon={Building2}
                  title="Nenhum lançamento neste convênio"
                />
              ) : (
                <table className="w-full text-sm">
                  <thead className="border-b text-left text-xs uppercase text-muted-foreground">
                    <tr>
                      <th className="py-2">Paciente</th>
                      <th>Guia</th>
                      <th>Sessões</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {insBillings.map((b) => (
                      <tr key={b.id} className="border-b last:border-0">
                        <td className="py-2">
                          {patients.find((p) => p.id === b.patientId)?.fullName}
                        </td>
                        <td>{b.guideNumber}</td>
                        <td>{b.sessions}</td>
                        <td>{formatCurrency(b.sessions * b.unitValue)}</td>
                        <td>
                          <Badge variant="outline">{b.status}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Card>
          </TabsContent>
          <TabsContent value="hist">
            <Card className="p-4">
              {periods.length === 0 ? (
                <EmptyState icon={Building2} title="Sem histórico de períodos" />
              ) : (
                <ul className="divide-y">
                  {periods.map((p) => (
                    <li key={p.id} className="flex justify-between py-3 text-sm">
                      <span>
                        {String(p.month).padStart(2, "0")}/{p.year}
                      </span>
                      <span className="text-muted-foreground">
                        Fechamento: {formatDate(p.closingDate)}
                      </span>
                      <Badge variant={p.closed ? "default" : "secondary"}>
                        {p.closed ? "Fechado" : "Aberto"}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </TabsContent>
          <TabsContent value="config">
            <Card className="space-y-4 p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Label>Dia de fechamento</Label>
                  <Input
                    type="number"
                    min={1}
                    max={31}
                    value={selected.closingDay}
                    onChange={(e) =>
                      updateInsurance(selected.id, {
                        closingDay: Number(e.target.value),
                      })
                    }
                    disabled={!isAdmin}
                  />
                </div>
                <div className="flex items-end gap-2">
                  <Switch
                    checked={selected.active}
                    onCheckedChange={(v) =>
                      updateInsurance(selected.id, { active: v })
                    }
                    disabled={!isAdmin}
                  />
                  <Label>Convênio ativo</Label>
                </div>
              </div>
              {isAdmin && (
                <Button
                  size="sm"
                  onClick={() => toast.success("Configuração salva")}
                >
                  Salvar
                </Button>
              )}
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Clique em um convênio para acessar o módulo completo.
        </p>
        {isAdmin && (
          <Dialog open={openNew} onOpenChange={setOpenNew}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4" /> Novo Convênio
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Novo convênio</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <div>
                  <Label>Nome</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Código</Label>
                    <Input
                      value={form.code}
                      onChange={(e) =>
                        setForm({ ...form, code: e.target.value.toUpperCase() })
                      }
                    />
                  </div>
                  <div>
                    <Label>Dia de fechamento</Label>
                    <Input
                      type="number"
                      min={1}
                      max={31}
                      value={form.closingDay}
                      onChange={(e) =>
                        setForm({ ...form, closingDay: Number(e.target.value) })
                      }
                    />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={submitNew}>Criar</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {insurances.length === 0 ? (
        <EmptyState icon={Building2} title="Nenhum convênio cadastrado" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {insurances.map((ins) => (
            <Card
              key={ins.id}
              className="cursor-pointer p-4 transition hover:border-primary hover:shadow-md"
              onClick={() => setSelectedId(ins.id)}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="rounded-md bg-primary/10 p-2 text-primary">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold">{ins.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Código {ins.code} · Fecha dia {ins.closingDay}
                    </p>
                  </div>
                </div>
                <Badge variant={ins.active ? "default" : "secondary"}>
                  {ins.active ? "Ativo" : "Inativo"}
                </Badge>
              </div>
              {isAdmin && (
                <div className="mt-4 flex justify-end">
                  <DeleteConfirm
                    onConfirm={() => {
                      removeInsurance(ins.id);
                      toast.success("Convênio removido");
                    }}
                    trigger={
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    }
                  />
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
