import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { HeartHandshake, Plus, Trash2 } from "lucide-react";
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

export const Route = createFileRoute("/dashboard/terapeutas")({
  component: TerapeutasPage,
});

function TerapeutasPage() {
  const { user, therapists, units, addTherapist, removeTherapist } =
    useAppStore();
  const isAdmin = user?.role === "admin";
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: "", unitId: "" });

  function submit() {
    if (!f.name || !f.unitId) {
      toast.error("Preencha nome e unidade");
      return;
    }
    addTherapist(f);
    toast.success("Terapeuta cadastrado");
    setF({ name: "", unitId: "" });
    setOpen(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        {isAdmin && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4" /> Novo Terapeuta
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Novo terapeuta</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <div>
                  <Label>Nome</Label>
                  <Input
                    value={f.name}
                    onChange={(e) => setF({ ...f, name: e.target.value })}
                  />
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

      {therapists.length === 0 ? (
        <EmptyState icon={HeartHandshake} title="Nenhum terapeuta cadastrado" />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/50 text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-3 py-2">Nome</th>
                <th className="px-3">Unidade</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {therapists.map((t) => (
                <tr key={t.id} className="border-b last:border-0">
                  <td className="px-3 py-2 font-medium">{t.name}</td>
                  <td className="px-3">
                    {units.find((u) => u.id === t.unitId)?.name}
                  </td>
                  <td className="px-3">
                    {isAdmin && (
                      <DeleteConfirm
                        onConfirm={() => {
                          removeTherapist(t.id);
                          toast.success("Terapeuta removido");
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
