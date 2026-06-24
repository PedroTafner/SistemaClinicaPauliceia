import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MapPin, Plus, Trash2 } from "lucide-react";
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
import { DeleteConfirm, EmptyState } from "@/components/shared";
import { maskCNPJ } from "@/lib/format";

export const Route = createFileRoute("/dashboard/unidades")({
  component: UnidadesPage,
});

function UnidadesPage() {
  const { user, units, addUnit, removeUnit } = useAppStore();
  const isAdmin = user?.role === "admin";
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({
    name: "",
    legalName: "",
    cnpj: "",
    address: "",
  });

  function submit() {
    if (!f.name || !f.cnpj) {
      toast.error("Preencha nome e CNPJ");
      return;
    }
    addUnit(f);
    toast.success("Unidade cadastrada");
    setF({ name: "", legalName: "", cnpj: "", address: "" });
    setOpen(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        {isAdmin && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4" /> Nova Unidade
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Nova unidade</DialogTitle>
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
                  <Label>Razão social</Label>
                  <Input
                    value={f.legalName}
                    onChange={(e) => setF({ ...f, legalName: e.target.value })}
                  />
                </div>
                <div>
                  <Label>CNPJ</Label>
                  <Input
                    value={f.cnpj}
                    onChange={(e) =>
                      setF({ ...f, cnpj: maskCNPJ(e.target.value) })
                    }
                  />
                </div>
                <div>
                  <Label>Endereço</Label>
                  <Input
                    value={f.address}
                    onChange={(e) => setF({ ...f, address: e.target.value })}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={submit}>Cadastrar</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {units.length === 0 ? (
        <EmptyState icon={MapPin} title="Nenhuma unidade cadastrada" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {units.map((u) => (
            <Card key={u.id} className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold">{u.name}</h3>
                  <p className="text-xs text-muted-foreground">{u.legalName}</p>
                  <p className="mt-2 text-sm">CNPJ: {u.cnpj}</p>
                  <p className="text-sm text-muted-foreground">{u.address}</p>
                </div>
                {isAdmin && (
                  <DeleteConfirm
                    onConfirm={() => {
                      removeUnit(u.id);
                      toast.success("Unidade removida");
                    }}
                    trigger={
                      <Button variant="ghost" size="sm">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    }
                  />
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
