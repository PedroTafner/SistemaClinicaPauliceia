# Sistema de Faturamento — Clínica Pauliceia

Sistema interno web para gestão de faturamento de convênios médicos do **Grupo Clínica Pauliceia**.

> Documento para acompanhamento por outros agentes/IAs e desenvolvedores.

---

## 1. Stack atual

| Camada | Tecnologia |
|---|---|
| Framework | **TanStack Start v1** (React 19 + Vite 7) |
| Roteamento | File-based em `src/routes/` (`@tanstack/react-router`) |
| Linguagem | TypeScript strict |
| UI | Tailwind CSS v4 + **shadcn/ui** |
| Ícones | `lucide-react` |
| Formulários | `react-hook-form` + `zod` |
| Datas | `date-fns` (locale pt-BR) |
| Notificações | `sonner` |
| Estado global | React Context (`src/lib/app-store.tsx`) |
| Persistência | **Mock em memória + `localStorage` apenas para auth** |
| Deploy alvo | Lovable (Cloudflare Workers). Supabase será habilitado depois. |

### Por que não Next.js?
O brief original pedia Next.js 15 com App Router. Este template **só suporta TanStack Start** — a estrutura foi adaptada preservando 100% das funcionalidades, telas e visual. Mapeamento:

| Conceito Next.js | Equivalente neste projeto |
|---|---|
| `src/app/dashboard/page.tsx` | `src/routes/dashboard.index.tsx` |
| `src/app/dashboard/layout.tsx` | `src/routes/dashboard.tsx` (com `<Outlet />`) |
| `next/link` / `useRouter` | `@tanstack/react-router` (`Link`, `useNavigate`, `useRouterState`) |
| `NEXT_PUBLIC_SUPABASE_URL` | `VITE_SUPABASE_URL` |

---

## 2. Estrutura de pastas

```
src/
  routes/                          # File-based routing
    __root.tsx                     # Shell HTML + providers (QueryClient, AppStore, Toaster)
    index.tsx                      # Redirect "/" → "/dashboard"
    login.tsx                      # /login (auth mockada)
    dashboard.tsx                  # Layout protegido (sidebar + header)
    dashboard.index.tsx            # /dashboard
    dashboard.convenios.tsx        # /dashboard/convenios
    dashboard.lancamentos.tsx      # /dashboard/lancamentos
    dashboard.alertas.tsx          # /dashboard/alertas
    dashboard.pacientes.tsx        # /dashboard/pacientes
    dashboard.medicos.tsx          # /dashboard/medicos
    dashboard.terapeutas.tsx       # /dashboard/terapeutas
    dashboard.unidades.tsx         # /dashboard/unidades
    dashboard.configuracoes.tsx    # /dashboard/configuracoes (admin)
  components/
    app-sidebar.tsx                # Sidebar verde com 3 grupos
    dashboard-header.tsx           # Header com título + user + logout
    shared.tsx                     # DeleteConfirm, EmptyState
    ui/                            # shadcn/ui
  lib/
    app-store.tsx                  # Context global (auth + CRUD de todos os dados mock)
    mock-data.ts                   # Seeds: 3 convênios, 2 unidades, 4 médicos, 6 terapeutas, 10 pacientes, 8 lançamentos, 2 alertas
    format.ts                      # currency / date / CPF / CNPJ / phone / daysUntil
    supabase.ts                    # Cliente comentado, pronto para ativar
  types/
    index.ts                       # User, Unit, Insurance, Doctor, Therapist, Patient, PatientBilling, ClosingPeriod, ClosingAlert, SmtpConfig
  styles.css                       # Design system (tokens verde #166534)
.env.example                       # Variáveis Supabase comentadas
```

---

## 3. Design system

Cor primária: **verde Pauliceia `#166534`** (oklch ≈ `0.43 0.12 148`), aplicada a:
- `--primary` (botões, links, badges, focos)
- `--sidebar` (verde escuro `oklch(0.30 0.08 148)`) com texto claro
- `--ring` (estados de foco)

Tokens semânticos em `src/styles.css` no padrão shadcn (`@theme inline` + `:root`). **Não usar cores hardcoded** em componentes — sempre `bg-primary`, `text-foreground` etc.

---

## 4. Autenticação (mockada)

- `/login` aceita qualquer e-mail/senha válidos pelo zod.
- Usuário é salvo em `localStorage` sob a chave `pauliceia.auth.user` com `role: "admin"`.
- `src/routes/dashboard.tsx` checa autenticação em `useEffect` e redireciona para `/login` se ausente.
- `logout()` limpa o storage e leva ao `/login`.

> **Substituição futura**: trocar `login` / `logout` em `app-store.tsx` por `supabase.auth.signInWithPassword` / `signOut` e usar `onAuthStateChange` para hidratar `user`. A proteção de rota pode então migrar para `beforeLoad` em layout `_authenticated`.

---

## 5. Estado e CRUD

Tudo passa por `useAppStore()`:

```ts
const {
  user, login, logout,
  units, insurances, doctors, therapists, patients, billings, alerts, smtp,
  addPatient, updatePatient, removePatient,
  addBilling, /* ... */
  markAlertRead, updateSmtp,
} = useAppStore();
```

Cada `add*` gera id via `Math.random().toString(36)`. Nada é persistido entre reloads (exceto o usuário logado).

---

## 6. Páginas implementadas

| Rota | Recursos |
|---|---|
| `/login` | Formulário zod + RHF, gradient verde, botão com estado loading |
| `/dashboard` | 4 KPI cards + lista de próximos fechamentos com badges urgente/atenção/ok |
| `/dashboard/convenios` | Grid de cards → drill-in com 3 abas (Lançamentos / Histórico / Configuração de fechamento). Admin pode criar/remover. |
| `/dashboard/lancamentos` | Tabela paginada (10/pág) com filtros por convênio/unidade/status. Modal de novo lançamento auto-preenche unidade/convênio/terapeuta/médico/tipo a partir do paciente; calcula total ao vivo. |
| `/dashboard/alertas` | Lista de alertas com badge colorido por proximidade (≤3d destructive, ≤7d warning, mais que isso outline) + "marcar como lido". |
| `/dashboard/pacientes` | Busca por nome/CPF/carteirinha/telefone. Modal com 5 seções: Dados / Vínculo Clínico (4 colunas) / Responsáveis (lista dinâmica com + Adicionar e × Remover) / Contato / Período. |
| `/dashboard/medicos` | Tabela + modal (CRM, CBO, unidade). Admin-only para mutações. |
| `/dashboard/terapeutas` | Tabela + modal (nome, unidade). Admin-only. |
| `/dashboard/unidades` | Grid de cards + modal (CNPJ com máscara). Admin-only. |
| `/dashboard/configuracoes` | Form SMTP (host, porta, usuário, senha, e-mail/nome remetente) + bloco de info. Apenas admin. |

---

## 7. Validações e UX

- **Toasts** de sucesso/erro em toda mutação (`sonner`).
- **Confirmação de exclusão** via `AlertDialog` (`<DeleteConfirm />`).
- **Empty states** com ícone (`<EmptyState />`).
- **Máscaras** CPF (`maskCPF`), CNPJ (`maskCNPJ`), telefone (`maskPhone`).
- **Formatação** de datas em `dd/MM/yyyy` e valores em `R$ 0,00` (pt-BR).
- **Loading** explícito em botões assíncronos.
- **Responsivo** — sidebar colapsa em mobile via `SidebarTrigger`.
- **Paginação** na tabela de lançamentos.

---

## 8. Próximos passos (quando ativar Supabase / Lovable Cloud)

1. Rodar o tool `supabase--enable` (ou habilitar Lovable Cloud).
2. Criar migrações para tabelas espelhando `src/types/index.ts`:
   - `units`, `insurances`, `doctors`, `therapists`, `patients`, `patient_billings`, `closing_periods`, `closing_alerts`, `smtp_config`.
   - Tabela `user_roles` separada (`admin` / `user`) com função `has_role()` — **nunca** colocar role em `profiles` (privilege escalation).
   - `GRANT SELECT, INSERT, UPDATE, DELETE` ao `authenticated` em cada tabela + RLS.
3. Descomentar `src/lib/supabase.ts` (usar `@/integrations/supabase/client` quando o Lovable injetar).
4. Trocar os `add*/update*/remove*` em `app-store.tsx` por chamadas Supabase (idealmente via TanStack Query: `useQuery` + `useMutation`).
5. Migrar `login` / `logout` para `supabase.auth.signInWithPassword` / `signOut`.
6. Mover proteção de rota para um layout pathless `_authenticated/` com `beforeLoad`.

---

## 9. Como rodar localmente

```bash
bun install
bun run dev      # http://localhost:8080
bun run build    # build de produção
bun run lint     # ESLint
```

---

## 10. Convenções

- Sempre que adicionar uma nova entidade, atualizar: `types/index.ts` → `mock-data.ts` → `app-store.tsx` → rota correspondente.
- Não criar `src/pages/` (TanStack usa `src/routes/`).
- Não importar `react-router-dom`.
- Não usar `@/components/ui/toaster` — usar `@/components/ui/sonner` (já no `__root.tsx`).
- Não hardcodar cores; usar tokens do design system.
