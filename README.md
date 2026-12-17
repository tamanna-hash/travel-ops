# TravelOps

Internal multi-tenant CRM and operations platform for visa/travel agencies.  

---

## Purpose

TravelOps is a frontend-only demo of an agency back-office tool. It covers client management, visa application tracking, document centre, task management, and a separate officer review portal with strict access control. There is no backend, no real authentication, and no data is ever sent to a server.

---

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 — App Router |
| Language | TypeScript (strict, `noImplicitAny`) |
| Styling | Tailwind CSS v4 — tokens via `@theme` in CSS, no `tailwind.config` |
| Components | shadcn/ui primitives, lucide-react icons |
| State | Zustand with `persist` middleware (localStorage) |
| Charts | Recharts |
| Forms | react-hook-form + zod |
| Dates | date-fns |
| Toasts | Sonner |
| Testing | Vitest (permissions unit suite), Playwright (screenshot automation) |
| Data | Deterministic seed generator — no `Math.random()` at runtime |

---

## Install

```bash
npm install
```

## Run

```bash
npm run dev        # development server — http://localhost:3000
npm run build      # production build
npm run lint       # ESLint
npx tsc --noEmit   # TypeScript type check
npx vitest run     # permission unit tests (15 cases)
```

## Audit & screenshot scripts

```bash
# Data integrity checks
npx tsx scripts/verify-data.ts

# Phase 7 officer access-control assertions (33 cases)
npx tsx scripts/audit-phase7.ts

# Phase 6 task data audit (data integrity)
npx tsx scripts/audit-phase6.ts

# Responsive screenshots — officer portal
npx tsx scripts/screenshot-phase7.ts
```

---

## Demo walkthrough

No login screen. Open `http://localhost:3000` to start as Agency Owner.

**Role switching:** open the user card at the bottom of the sidebar → "Switch to Officer View".

**Officer switcher:** visible on the Officer Dashboard — toggle between Alistair Sterling (UK, 14 active grants) and Dr. Lukas Weber (Germany, 8 active grants).

**Reset demo data:** user card → "Reset Demo Data" clears all Zustand state back to seed defaults.

---

## Completed features

| Phase | Module | Key capabilities |
|---|---|---|
| 0 | Foundation | Types, deterministic seed (1248 clients, 386 apps, 23 grants), permissions.ts, constants |
| 1 | App Shell | Fixed sidebar with nav groups, agency switcher, breadcrumb header, mobile drawer, role-aware layout |
| 2 | Owner Dashboard | 6 KPI cards (3×2 grid), monthly submitted/approved chart, country distribution, pipeline by stage, upcoming deadlines, team workload, recent activity |
| 3 | Clients | Searchable table with Country/Staff/Status filters, pagination, row selection, Add Client modal with zod validation, side panel, full profile page |
| 4 | Visa Applications | List with status chips and Priority/Country filters; detail page with status stepper, document checklist, timeline; working actions: Request Correction, Assign Officer, Advance Status |
| 5 | Document Centre | Three-pane layout (folder tree → document list → detail), Manage Permissions modal (6 permission types with local demo), delete confirmation dialog |
| 6 | Tasks | List view + Kanban board, detail drawer (status/priority dropdowns, subtask checkboxes), combined search + status/priority/assignee filters, Zustand persistence |
| 7 | Officer Portal | Officer Dashboard (metrics derived from granted apps only), Authorized Case Queue (explicit-grant filter), Application Review with Approve / Reject / Request Correction modals (reason required for reject and correction), restricted-access screen for direct-URL attempts |

---

## Pending (Tier 2 — not implemented)

The following items are hidden from navigation until implemented:

- Calendar view and task dependency chain
- Roles & Permissions matrix with case-grant UI
- Team & Country Officers management screen
- Audit logs and notification centre
- Workflow automation rule builder
- Drag-and-drop Kanban

Unimplemented nav links resolve to `/not-implemented` — no dead clicks.

---

## Access control model

- Roles: **Agency Owner** and **Country Processing Officer**.
- An officer sees **only** applications with an explicit, non-expired grant `(officerId, applicationId, expiresAt)`.
- Country membership is stored but never used for access decisions (`officerCountryMatches()` is a display utility only).
- `canAccessApplication()` in `lib/permissions.ts` is the single gate — called on every officer detail page and every list filter.
- 15 Vitest cases cover all denial scenarios including "country match without grant" and "expired grant denied".

---

## Demo limitations (honest labelling)

- **No backend** — all data is seed-generated in the browser. Nothing persists to a server.
- **No real auth** — the role cookie and officer cookie are set client-side with no verification.
- **Document preview** is a placeholder — production would require a secure document storage backend.
- **Approve / Reject / Request Correction** update Zustand local state only. Toasts label this as demo behaviour.
- **Search (⌘K)** and **Quick Create** in the header show info toasts explaining they require backend integration.
- **Sign Out** shows an info toast — there is no session to sign out of.
- **Download** actions in the Document Centre produce demo toasts; no file is transferred.

---

## Assumptions

- Figma provided mobile frames only; desktop layouts were derived from them.
- APP-2026-0842 appears as "Docs Pending" in one Figma screen and "Officer Review" in another. **Officer Review** was chosen as the source of truth; every view derives from it.
- The "Restricted Client Record" greyed row in the design appears only for applications explicitly flagged `restricted: true` in the grant object — not for all inaccessible records. Inaccessible records simply do not appear in officer lists.
- Document checklist counts and subtask counts in the design are approximations; exact values come from the seed generator.
- Officer portal access uses explicit grants only. `officerCountryMatches()` is never used for access decisions.
- Demo clock is fixed at **TODAY = 2026-12-07**. `Date.now()` and `new Date()` are never used for business logic.
- Each record carries `agencyId` (Meridian Global Mobility or Apex Horizon Travel). The agency switcher sets context but all seed records remain visible for demo purposes.
- Owner name shown as Sarah Jenkins (seed assignee name). The design hero records use Tariq Al-Mansoor, Elena Rostova, Kenji Takahashi, Amara Okafor, Mateo Silva as clients, not staff.
- The Figma correction-request count on the Officer Dashboard shows "3 Awaiting staff"; the seed produces 8 documents with `correctionNeeded: true` for Alistair's authorized apps. This is a data-volume difference, not a logic error.

---

## Project structure

```
app/
  page.tsx                   Owner dashboard
  clients/                   Clients list + profile
  applications/              Applications list + detail
  documents/                 Document centre
  tasks/                     Tasks list + Kanban
  officer/                   Officer portal (dashboard + case queue + review)
  not-implemented/           Shared placeholder for Tier 2 routes
components/
  shell/                     AppShell, AppSidebar, TopHeader, UserCard, MobileNavDrawer
  dashboard/                 Chart components
  clients/                   ClientsTable, ClientSidePanel, AddClientModal
  applications/              ApplicationsTable, ApplicationDetail, action modals
  documents/                 DocumentCentre, PermissionsModal, DeleteDialog
  tasks/                     TaskFiltersBar, TaskListView, KanbanView, TaskDetailDrawer
  officer/                   ApplicationReview, ReviewActionModals, RestrictedAccess
  shared/                    StatusBadge, StatCard, EmptyState, TableSkeleton
lib/
  constants.ts               TODAY, STATUS_CONFIG, PRIORITY_CONFIG, targets, officer IDs
  permissions.ts             canAccessApplication, filterApplicationsForOfficer, etc.
  officer-data.ts            Officer dashboard metrics, case queue filter, checklist
  tasks-data.ts              Task filtering, sorting, grouping
  cookies.ts                 Role + officer cookie helpers
data/
  seed.ts                    Deterministic data generator
store/
  demo.ts                    Zustand persist store (all mutable demo state)
types/
  index.ts                   All TypeScript types
scripts/                     Audit + screenshot automation (not shipped)
```
