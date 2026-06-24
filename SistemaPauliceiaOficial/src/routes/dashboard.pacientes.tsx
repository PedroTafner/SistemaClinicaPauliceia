import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Plus, Search, Trash2, Users, X } from "lucide-react";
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
import { ATTENDANCE_TYPES, type AttendanceType, type ResponsibleContact } from "@/types";
import { formatDate, maskCPF, maskPhone } from "@/lib/format";

export const Route = createFileRoute("/dashboard/pacientes")({
  component: PacientesPage,
});

function PacientesPage() {
  const {
    patients,
    insurances,
    units,
    doctors,
    therapists,
    addPatient,
    removePatient,
  } = useAppStore();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return patients;
    return patients.filter(
      (p) =>
        p.fullName.toLowerCase().includes(q) ||
        p.cardNumber.toLowerCase().includes(q) ||
        p.phone.includes(q) ||
        p.responsibleContacts.some(
          (r) => r.cpf.includes(q) || r.name.toLowerCase().includes(q),
        ),
    );
  }, [patients, search]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome, CPF, carteirinha ou telefone..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <PatientDialog
          open={open}
          onOpenChange={setOpen}
          onCreate={(p) => {
            addPatient(p);
            toast.success("Paciente cadastrado");
            setOpen(false);
          }}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Users} title="Nenhum paciente cadastrado" />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/50 text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-3 py-2">Nome</th>
                <th className="px-3">Carteirinha</th>
                <th className="px-3">Convênio</th>
                <th className="px-3">Unidade</th>
                <th className="px-3">Tipo</th>
                <th className="px-3">Período</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-b last:border-0">
                  <td className="px-3 py-2 font-medium">{p.fullName}</td>
                  <td className="px-3">{p.cardNumber}</td>
                  <td className="px-3">
                    {insurances.find((i) => i.id === p.insuranceId)?.name}
                  </td>
                  <td className="px-3">
                    {units.find((u) => u.id === p.unitId)?.name}
                  </td>
                  <td className="px-3">{p.attendanceType}</td>
                  <td className="px-3 text-xs text-muted-foreground">
                    {formatDate(p.therapyStart)} → {formatDate(p.therapyEnd)}
                  </td>
                  <td className="px-3">
                    <DeleteConfirm
                      onConfirm={() => {
                        removePatient(p.id);
                        toast.success("Paciente removido");
                      }}
                      trigger={
                        <Button variant="ghost" size="sm">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      }
                    />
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

function PatientDialog({
  open,
  onOpenChange,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onCreate: (
    p: Parameters<ReturnType<typeof useAppStore>["addPatient"]>[0],
  ) => void;
}) {
  const { insurances, units, doctors, therapists } = useAppStore();
  const [f, setF] = useState({
    fullName: "",
    birthDate: "",
    cardNumber: "",
    insuranceId: "",
    unitId: "",
    doctorId: "",
    therapistId: "",
    attendanceType: ATTENDANCE_TYPES[0] as AttendanceType,
    address: "",
    phone: "",
    therapyStart: "",
    therapyEnd: "",
  });
  const [resps, setResps] = useState<ResponsibleContact[]>([
    { name: "", cpf: "", phone: "" },
  ]);

  function submit() {
    if (!f.fullName || !f.cardNumber || !f.insuranceId) {
      toast.error("Preencha os campos obrigatórios");
      return;
    }
    onCreate({
      ...f,
      birthDate: f.birthDate ? new Date(f.birthDate).toISOString() : "",
      therapyStart: f.therapyStart
        ? new Date(f.therapyStart).toISOString()
        : "",
      therapyEnd: f.therapyEnd ? new Date(f.therapyEnd).toISOString() : "",
      responsibleContacts: resps.filter((r) => r.name),
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4" /> Novo Paciente
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Novo paciente</DialogTitle>
        </DialogHeader>

        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-primary">Dados do Paciente</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>Nome completo *</Label>
              <Input
                value={f.fullName}
                onChange={(e) => setF({ ...f, fullName: e.target.value })}
              />
            </div>
            <div>
              <Label>Data de nascimento</Label>
              <Input
                type="date"
                value={f.birthDate}
                onChange={(e) => setF({ ...f, birthDate: e.target.value })}
              />
            </div>
            <div>
              <Label>Nº Carteirinha *</Label>
              <Input
                value={f.cardNumber}
                onChange={(e) => setF({ ...f, cardNumber: e.target.value })}
              />
            </div>
            <div>
              <Label>Convênio *</Label>
              <Select
                value={f.insuranceId}
                onValueChange={(v) => setF({ ...f, insuranceId: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {insurances.map((i) => (
                    <SelectItem key={i.id} value={i.id}>
                      {i.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-primary">Vínculo Clínico</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
            <div>
              <Label>Médico Responsável</Label>
              <Select
                value={f.doctorId}
                onValueChange={(v) => setF({ ...f, doctorId: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {doctors.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Tipo de Atendimento</Label>
              <Select
                value={f.attendanceType}
                onValueChange={(v) =>
                  setF({ ...f, attendanceType: v as AttendanceType })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ATTENDANCE_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Terapeuta</Label>
              <Select
                value={f.therapistId}
                onValueChange={(v) => setF({ ...f, therapistId: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {therapists.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-primary">
              Responsável Principal
            </h3>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() =>
                setResps([...resps, { name: "", cpf: "", phone: "" }])
              }
            >
              <Plus className="h-3 w-3" /> Adicionar responsável
            </Button>
          </div>
          {resps.map((r, idx) => (
            <div key={idx} className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
              <div>
                <Label>{idx === 0 ? "Nome do responsável" : `Responsável ${idx + 1}`}</Label>
                <Input
                  value={r.name}
                  onChange={(e) => {
                    const copy = [...resps];
                    copy[idx] = { ...r, name: e.target.value };
                    setResps(copy);
                  }}
                />
              </div>
              <div>
                <Label>CPF</Label>
                <Input
                  value={r.cpf}
                  onChange={(e) => {
                    const copy = [...resps];
                    copy[idx] = { ...r, cpf: maskCPF(e.target.value) };
                    setResps(copy);
                  }}
                />
              </div>
              <div>
                <Label>Telefone</Label>
                <Input
                  value={r.phone}
                  onChange={(e) => {
                    const copy = [...resps];
                    copy[idx] = { ...r, phone: maskPhone(e.target.value) };
                    setResps(copy);
                  }}
                />
              </div>
              {idx > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setResps(resps.filter((_, i) => i !== idx))}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}
        </section>

        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-primary">Contato e Endereço</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>Endereço completo</Label>
              <Input
                value={f.address}
                onChange={(e) => setF({ ...f, address: e.target.value })}
              />
            </div>
            <div>
              <Label>Telefone do paciente</Label>
              <Input
                value={f.phone}
                onChange={(e) => setF({ ...f, phone: maskPhone(e.target.value) })}
              />
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-primary">Período de Terapia</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>Data início</Label>
              <Input
                type="date"
                value={f.therapyStart}
                onChange={(e) => setF({ ...f, therapyStart: e.target.value })}
              />
            </div>
            <div>
              <Label>Data fim</Label>
              <Input
                type="date"
                value={f.therapyEnd}
                onChange={(e) => setF({ ...f, therapyEnd: e.target.value })}
              />
            </div>
          </div>
        </section>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={submit}>Cadastrar paciente</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
