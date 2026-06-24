// Tipos centrais do sistema de faturamento da Clínica Pauliceia.
// Toda a aplicação consome estes tipos. Quando o Supabase for plugado,
// estes mesmos contratos devem refletir as tabelas equivalentes.

export type UserRole = "admin" | "user";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Unit {
  id: string;
  name: string;
  legalName: string;
  cnpj: string;
  address: string;
}

export interface Insurance {
  id: string;
  name: string;
  code: string;
  active: boolean;
  closingDay: number; // dia do mês em que fecha o faturamento
}

export interface Doctor {
  id: string;
  name: string;
  crm: string;
  cbo: string;
  unitId: string;
}

export interface Therapist {
  id: string;
  name: string;
  unitId: string;
}

export interface ResponsibleContact {
  name: string;
  cpf: string;
  phone: string;
}

export const ATTENDANCE_TYPES = [
  "Fisioterapia",
  "Fonoaudiologia",
  "Fonoaudiologia ABA",
  "Nutricionista",
  "Psicologia",
  "Psicologia ABA",
  "Psicopedagogia",
  "Psicomotricidade",
  "Terapia Ocupacional",
  "Terapia Ocupacional ABA",
] as const;

export type AttendanceType = (typeof ATTENDANCE_TYPES)[number];

export interface Patient {
  id: string;
  fullName: string;
  birthDate: string; // ISO
  cardNumber: string;
  insuranceId: string;
  unitId: string;
  doctorId: string;
  therapistId: string;
  attendanceType: AttendanceType;
  responsibleContacts: ResponsibleContact[];
  address: string;
  phone: string;
  therapyStart: string; // ISO
  therapyEnd: string; // ISO
}

export type BillingStatus = "Pendente" | "Autorizado" | "Não autorizado";

export interface PatientBilling {
  id: string;
  patientId: string;
  insuranceId: string;
  unitId: string;
  therapistId: string;
  doctorId: string;
  attendanceType: AttendanceType;
  procedureCode: string;
  sessions: number;
  unitValue: number;
  guideNumber: string;
  authorization: string;
  status: BillingStatus;
  medicalAccounts: string;
  grd: string;
  notes: string;
  date: string; // ISO
}

export interface ClosingPeriod {
  id: string;
  insuranceId: string;
  month: number; // 1-12
  year: number;
  closingDate: string; // ISO
  closed: boolean;
}

export interface ClosingAlert {
  id: string;
  insuranceId: string;
  closingDate: string; // ISO
  read: boolean;
}

export interface SmtpConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  fromEmail: string;
  fromName: string;
}
