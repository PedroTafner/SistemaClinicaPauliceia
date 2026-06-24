import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  initialAlerts,
  initialBillings,
  initialClosingPeriods,
  initialDoctors,
  initialInsurances,
  initialPatients,
  initialTherapists,
  initialUnits,
} from "./mock-data";
import type {
  ClosingAlert,
  ClosingPeriod,
  Doctor,
  Insurance,
  Patient,
  PatientBilling,
  SmtpConfig,
  Therapist,
  Unit,
  User,
} from "@/types";

const AUTH_KEY = "pauliceia.auth.user";

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

interface AppStoreValue {
  // auth
  user: User | null;
  login: (email: string) => User;
  logout: () => void;

  // collections
  units: Unit[];
  insurances: Insurance[];
  doctors: Doctor[];
  therapists: Therapist[];
  patients: Patient[];
  billings: PatientBilling[];
  closingPeriods: ClosingPeriod[];
  alerts: ClosingAlert[];
  smtp: SmtpConfig;

  // CRUD
  addUnit: (u: Omit<Unit, "id">) => void;
  updateUnit: (id: string, u: Partial<Unit>) => void;
  removeUnit: (id: string) => void;

  addInsurance: (i: Omit<Insurance, "id">) => void;
  updateInsurance: (id: string, i: Partial<Insurance>) => void;
  removeInsurance: (id: string) => void;

  addDoctor: (d: Omit<Doctor, "id">) => void;
  updateDoctor: (id: string, d: Partial<Doctor>) => void;
  removeDoctor: (id: string) => void;

  addTherapist: (t: Omit<Therapist, "id">) => void;
  updateTherapist: (id: string, t: Partial<Therapist>) => void;
  removeTherapist: (id: string) => void;

  addPatient: (p: Omit<Patient, "id">) => void;
  updatePatient: (id: string, p: Partial<Patient>) => void;
  removePatient: (id: string) => void;

  addBilling: (b: Omit<PatientBilling, "id">) => void;
  updateBilling: (id: string, b: Partial<PatientBilling>) => void;
  removeBilling: (id: string) => void;

  markAlertRead: (id: string) => void;
  updateSmtp: (s: SmtpConfig) => void;
}

const AppStoreContext = createContext<AppStoreValue | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [units, setUnits] = useState<Unit[]>(initialUnits);
  const [insurances, setInsurances] = useState<Insurance[]>(initialInsurances);
  const [doctors, setDoctors] = useState<Doctor[]>(initialDoctors);
  const [therapists, setTherapists] = useState<Therapist[]>(initialTherapists);
  const [patients, setPatients] = useState<Patient[]>(initialPatients);
  const [billings, setBillings] = useState<PatientBilling[]>(initialBillings);
  const [closingPeriods, setClosingPeriods] =
    useState<ClosingPeriod[]>(initialClosingPeriods);
  const [alerts, setAlerts] = useState<ClosingAlert[]>(initialAlerts);
  const [smtp, setSmtp] = useState<SmtpConfig>({
    host: "smtp.clinicapauliceia.com.br",
    port: 587,
    user: "noreply@clinicapauliceia.com.br",
    password: "",
    fromEmail: "noreply@clinicapauliceia.com.br",
    fromName: "Clínica Pauliceia",
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem(AUTH_KEY);
    if (raw) {
      try {
        setUser(JSON.parse(raw) as User);
      } catch {
        /* ignore */
      }
    }
  }, []);

  const login = useCallback((email: string) => {
    const u: User = {
      id: "user-mock",
      name: email.split("@")[0] || "Administrador",
      email,
      role: "admin",
    };
    setUser(u);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(AUTH_KEY, JSON.stringify(u));
    }
    return u;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(AUTH_KEY);
    }
  }, []);

  // generic CRUD helpers
  const value = useMemo<AppStoreValue>(
    () => ({
      user,
      login,
      logout,
      units,
      insurances,
      doctors,
      therapists,
      patients,
      billings,
      closingPeriods,
      alerts,
      smtp,
      addUnit: (u) => setUnits((s) => [...s, { ...u, id: uid() }]),
      updateUnit: (id, u) =>
        setUnits((s) => s.map((x) => (x.id === id ? { ...x, ...u } : x))),
      removeUnit: (id) => setUnits((s) => s.filter((x) => x.id !== id)),
      addInsurance: (i) =>
        setInsurances((s) => [...s, { ...i, id: uid() }]),
      updateInsurance: (id, i) =>
        setInsurances((s) => s.map((x) => (x.id === id ? { ...x, ...i } : x))),
      removeInsurance: (id) => setInsurances((s) => s.filter((x) => x.id !== id)),
      addDoctor: (d) => setDoctors((s) => [...s, { ...d, id: uid() }]),
      updateDoctor: (id, d) =>
        setDoctors((s) => s.map((x) => (x.id === id ? { ...x, ...d } : x))),
      removeDoctor: (id) => setDoctors((s) => s.filter((x) => x.id !== id)),
      addTherapist: (t) =>
        setTherapists((s) => [...s, { ...t, id: uid() }]),
      updateTherapist: (id, t) =>
        setTherapists((s) => s.map((x) => (x.id === id ? { ...x, ...t } : x))),
      removeTherapist: (id) =>
        setTherapists((s) => s.filter((x) => x.id !== id)),
      addPatient: (p) => setPatients((s) => [...s, { ...p, id: uid() }]),
      updatePatient: (id, p) =>
        setPatients((s) => s.map((x) => (x.id === id ? { ...x, ...p } : x))),
      removePatient: (id) => setPatients((s) => s.filter((x) => x.id !== id)),
      addBilling: (b) => setBillings((s) => [...s, { ...b, id: uid() }]),
      updateBilling: (id, b) =>
        setBillings((s) => s.map((x) => (x.id === id ? { ...x, ...b } : x))),
      removeBilling: (id) => setBillings((s) => s.filter((x) => x.id !== id)),
      markAlertRead: (id) =>
        setAlerts((s) =>
          s.map((a) => (a.id === id ? { ...a, read: true } : a)),
        ),
      updateSmtp: (s2) => setSmtp(s2),
    }),
    [
      user,
      login,
      logout,
      units,
      insurances,
      doctors,
      therapists,
      patients,
      billings,
      closingPeriods,
      alerts,
      smtp,
    ],
  );

  // suppress unused warning for closingPeriods setter
  void setClosingPeriods;

  return (
    <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>
  );
}

export function useAppStore() {
  const ctx = useContext(AppStoreContext);
  if (!ctx) throw new Error("useAppStore must be used within AppStoreProvider");
  return ctx;
}
