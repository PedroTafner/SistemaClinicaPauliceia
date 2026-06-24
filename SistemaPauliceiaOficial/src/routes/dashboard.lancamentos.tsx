import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { FileText, Plus } from "lucide-react";
import { toast } from "sonner";
import { useAppStore } from "@/lib/app-store";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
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
import { EmptyState } from "@/components/shared";
import { ATTENDANCE_TYPES, type AttendanceType, type BillingStatus } from "@/types";
import { formatCurrency, formatDate } from "@/lib/format";

export const Route = createFileRoute("/dashboard/lancamentos")({
  component: LancamentosPage,
});

const STATUSES: BillingStatus[] = ["Pendente", "Autorizado", "Não autorizado"];
const PAGE_SIZE = 10;

function LancamentosPage() {
  const {
    billings,
    patients,
    insurances,
    units,
    therapists,
    doctors,
    addBilling,
  } = useAppStore();

  const [filters, setFilters] = useState({
    insurance: "all",
    unit: "all",
    status: "all",
  });
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);

  const filtered = useMemo(() => {
    return billings.filter(
      (b) =>
        (filters.insurance === "all" || b.insuranceId === filters.insurance) &&
        (filters.unit === "all" || b.unitId === filters.unit) &&
        (filters.status === "all" || b.status === filters.status),
    );
  }, [billings, filters]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[150px]">
          <Label className="text-xs">Convênio</Label>
          <Select
            value={filters.insurance}
            onValueChange={(v) => setFilters({ ...filters, insurance: v })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              {insurances.map((i) => (
                <SelectItem key={i.id} value={i.id}>
                  {i.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1 min-w-[150px]">
          <Label className="text-xs">Unidade</Label>
          <Select
            value={filters.unit}
            onValueChange={(v) => setFilters({ ...filters, unit: v })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              {units.map((u) => (
                <SelectItem key={u.id} value={u.id}>
                  {u.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1 min-w-[150px]">
          <Label className="text-xs">Status</Label>
          <Select
            value={filters.status}
            onValueChange={(v) => setFilters({ ...filters, status: v })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <NewBillingDialog
          open={open}
          onOpenChange={setOpen}
          onCreate={(b) => {
            addBilling(b);
            toast.success("Lançamento criado");
            setOpen(false);
          }}
        />
      </div>

      <Card className="overflow-x-auto p-0">
        {filtered.length === 0 ? (
          <EmptyState icon={FileText} title="Nenhum lançamento encontrado" />
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/50 text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-3 py-2">Paciente</th>
                <th className="px-3">Convênio</th>
                <th className="px-3">Unidade</th>
                <th className="px-3">Terapeuta</th>
                <th className="px-3">Tipo</th>
                <th className="px-3">Qtd</th>
                <th className="px-3">Valor</th>
                <th className="px-3">Total</th>
                <th className="px-3">Guia</th>
                <th className="px-3">Status</th>
                <th className="px-3">Data</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((b) => (
                <tr key={b.id} className="border-b last:border-0">
                  <td className="px-3 py-2">
                    {patients.find((p) => p.id === b.patientId)?.fullName}
                  </td>
                  <td className="px-3">
                    {insurances.find((i) => i.id === b.insuranceId)?.name}
                  </td>
                  <td className="px-3">
                    {units.find((u) => u.id === b.unitId)?.name}
                  </td>
                  <td className="px-3">
                    {therapists.find((t) => t.id === b.therapistId)?.name}
                  </td>
                  <td className="px-3">{b.attendanceType}</td>
                  <td className="px-3">{b.sessions}</td>
                  <td className="px-3">{formatCurrency(b.unitValue)}</td>
                  <td className="px-3 font-medium">
                    {formatCurrency(b.unitValue * b.sessions)}
                  </td>
                  <td className="px-3">{b.guideNumber}</td>
                  <td className="px-3">
                    <Badge variant="outline">{b.status}</Badge>
                  </td>
                  <td className="px-3">{formatDate(b.date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {totalPages > 1 && (
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            Anterior
          </Button>
          <span className="text-xs text-muted-foreground">
            {page} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page === totalPages}
            onClick={() => setPage(page + 1)}
          >
            Próxima
          </Button>
        </div>
      )}
    </div>
  );
}

function NewBillingDialog({
  open,
  onOpenChange,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onCreate: (
    b: Parameters<ReturnType<typeof useAppStore>["addBilling"]>[0],
  ) => void;
}) {
  const { patients, insurances, units, therapists, doctors } = useAppStore();
  const [f, setF] = useState({
    patientId: "",
    unitId: "",
    insuranceId: "",
    therapistId: "",
    doctorId: "",
    attendanceType: ATTENDANCE_TYPES[0] as AttendanceType,
    procedureCode: "",
    sessions: 1,
    unitValue: 0,
    guideNumber: "",
    authorization: "",
    status: "Pendente" as BillingStatus,
    medicalAccounts: "",
    grd: "",
    notes: "",
    date: new Date().toISOString().slice(0, 10),
  });

  function submit() {
    if (!f.patientId || !f.unitId || !f.therapistId || !f.doctorId) {
      toast.error("Preencha os campos obrigatórios");
      return;
    }
    onCreate({
      patientId: f.patientId,
      insuranceId: f.insuranceId,
      unitId: f.unitId,
      therapistId: f.therapistId,
      doctorId: f.doctorId,
      attendanceType: f.attendanceType,
      procedureCode: f.procedureCode,
      sessions: f.sessions,
      unitValue: f.unitValue,
      guideNumber: f.guideNumber,
      authorization: f.authorization,
      status: f.status,
      medicalAccounts: f.medicalAccounts,
      grd: f.grd,
      notes: f.notes,
      date: new Date(f.date).toISOString(),
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4" /> Novo Lançamento
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Novo lançamento de faturamento</DialogTitle>
        </DialogHeader>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label>Paciente *</Label>
            <Select
              value={f.patientId}
              onValueChange={(v) => {
                const p = patients.find((x) => x.id === v);
                setF({
                  ...f,
                  patientId: v,
                  insuranceId: p?.insuranceId ?? f.insuranceId,
                  unitId: p?.unitId ?? f.unitId,
                  therapistId: p?.therapistId ?? f.therapistId,
                  doctorId: p?.doctorId ?? f.doctorId,
                  attendanceType: p?.attendanceType ?? f.attendanceType,
                });
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                {patients.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.fullName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Unidade *</Label>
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
            <Label>Convênio</Label>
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
          <div>
            <Label>Terapeuta *</Label>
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
          <div>
            <Label>Médico responsável *</Label>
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
            <Label>Tipo de atendimento</Label>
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
            <Label>Código do procedimento</Label>
            <Input
              value={f.procedureCode}
              onChange={(e) => setF({ ...f, procedureCode: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Qtd. sessões</Label>
              <Input
                type="number"
                min={1}
                value={f.sessions}
                onChange={(e) =>
                  setF({ ...f, sessions: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <Label>Valor unitário</Label>
              <Input
                type="number"
                step="0.01"
                value={f.unitValue}
                onChange={(e) =>
                  setF({ ...f, unitValue: Number(e.target.value) })
                }
              />
            </div>
          </div>
          <div>
            <Label>Nº da guia</Label>
            <Input
              value={f.guideNumber}
              onChange={(e) => setF({ ...f, guideNumber: e.target.value })}
            />
          </div>
          <div>
            <Label>Senha de autorização</Label>
            <Input
              value={f.authorization}
              onChange={(e) => setF({ ...f, authorization: e.target.value })}
            />
          </div>
          <div>
            <Label>Status</Label>
            <Select
              value={f.status}
              onValueChange={(v) => setF({ ...f, status: v as BillingStatus })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Contas médicas</Label>
            <Input
              value={f.medicalAccounts}
              onChange={(e) =>
                setF({ ...f, medicalAccounts: e.target.value })
              }
            />
          </div>
          <div>
            <Label>GRD</Label>
            <Input value={f.grd} onChange={(e) => setF({ ...f, grd: e.target.value })} />
          </div>
          <div>
            <Label>Data do lançamento</Label>
            <Input
              type="date"
              value={f.date}
              onChange={(e) => setF({ ...f, date: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <Label>Observações</Label>
            <Textarea
              value={f.notes}
              onChange={(e) => setF({ ...f, notes: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2 rounded-md bg-muted p-3 text-sm">
            <strong>Total:</strong>{" "}
            {formatCurrency(f.sessions * f.unitValue)}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={submit}>Criar lançamento</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
