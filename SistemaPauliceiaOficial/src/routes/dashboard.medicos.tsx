import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Stethoscope, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAppStore } from "@/lib/app-store";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DeleteConfirm, EmptyState } from "@/components/shared";

export const Route = createFileRoute("/dashboard/medicos")({
  component: MedicosPage,
});

function MedicosPage() {
  const { user, doctors, units, addDoctor, removeDoctor } = useAppStore();
  const isAdmin = user?.role === "admin";
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: "", crm: "", cbo: "", unitId: "" });

  function submit() {
    if (!f.name || !f.crm || !f.unitId) {
      toast.error("Preencha nome, CRM e unidade");
      return;
    }
    addDoctor(f);
    toast.success("Médico cadastrado");
    setF({ name: "", crm: "", cbo: "", unitId: "" });
    setOpen(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        {isAdmin && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4" /> Novo Médico
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Novo médico</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <div>
                  <Label>Nome</Label>
                  <Input
                    value={f.name}
                    onChange={(e) => setF({ ...f, name: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>CRM</Label>
                    <Input
                      value={f.crm}
                      onChange={(e) => setF({ ...f, crm: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>CBO</Label>
                    <Input
                      value={f.cbo}
                      onChange={(e) => setF({ ...f, cbo: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <Label>Unidade</Label>
                  <Select
                    value={f.unitId}
                    onValueChange={(v) => setF({ ...f, unitId: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {units.map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={submit}>Cadastrar</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {doctors.length === 0 ? (
        <EmptyState icon={Stethoscope} title="Nenhum médico cadastrado" />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/50 text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-3 py-2">Nome</th>
                <th className="px-3">CRM</th>
                <th className="px-3">CBO</th>
                <th className="px-3">Unidade</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {doctors.map((d) => (
                <tr key={d.id} className="border-b last:border-0">
                  <td className="px-3 py-2 font-medium">{d.name}</td>
                  <td className="px-3">{d.crm}</td>
                  <td className="px-3">{d.cbo}</td>
                  <td className="px-3">
                    {units.find((u) => u.id === d.unitId)?.name}
                  </td>
                  <td className="px-3">
                    {isAdmin && (
                      <DeleteConfirm
                        onConfirm={() => {
                          removeDoctor(d.id);
                          toast.success("Médico removido");
                        }}
                        trigger={
                          <Button variant="ghost" size="sm">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        }
                      />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
