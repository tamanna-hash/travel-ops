# TravelOps

Internal multi-tenant CRM and operations platform for visa/travel agencies.  
NexroLab Frontend Intern Assessment — 48 h build.

---

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 App Router |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 (tokens via `@theme` in CSS) |
| Components | shadcn/ui, lucide-react |
| State | Zustand with persist (localStorage) |
| Testing | Vitest (permissions suite), Playwright (screenshots) |
| Data | Deterministic seed generator — no backend, no real auth |

---

## Install & Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run lint       # ESLint
npx tsc --noEmit   # TypeScript check
npx vitest run     # permission tests
```

---

## Demo Credentials

No login required. Use the role switcher in the sidebar user card.

| Role | Entry point | Demo officer switcher |
|---|---|---|
| Agency Owner | `/` | — |
| Country Processing Officer | `/officer` | Dropdown on the dashboard |

**Officers available in demo:**
- Alistair Sterling — UK (14 active grants, 1 expired)
- Dr. Lukas Weber — Germany (8 active grants)

---

## Completed Phases

| Phase | Description |
|---|---|
| 0 | Types, seed data, permissions.ts, constants |
| 1 | App shell — sidebar, header, mobile drawer, role switcher |
| 2 | Owner dashboard — 6 KPI cards, charts, pipeline, activity |
| 3 | Clients module — table, filters, side panel, profile page, Add Client |
| 4 | Visa applications — list, detail, stepper, document checklist, working actions |
| 5 | Document center — 3-pane layout, folder navigation, permissions modal |
| 6 | Tasks — List/Kanban views, detail drawer, status/priority/subtask persistence |
| **7** | **Officer portal — dashboard, authorized case queue, application review, access guards** |

---

## Pending (Tier 2)

- Calendar view and task dependency chain
- Roles & Permissions matrix with case grant UI
- Team & Country Officers management
- Audit logs and notification center
- Workflow automation rule builder
- Drag-and-drop Kanban

Tier 2 nav items are hidden until implemented. Unimplemented routes resolve to `/not-implemented`.

---

## Key Commands

```bash
# Data verification
npx tsx scripts/verify-data.ts

# Phase 7 access-control audit (33 assertions)
npx tsx scripts/audit-phase7.ts

# Phase 6 task data audit
npx tsx scripts/audit-phase6.ts

# Responsive screenshots
npx tsx scripts/screenshot-phase7.ts
```

---

## Assumptions

- Figma provided mobile frames only; desktop layouts were derived from them.
- The "Restricted Client Record" greyed row appears only for applications explicitly flagged `restricted: true` in the grant, not for all inaccessible records. Inaccessible records are simply not shown in the list.
- APP-2026-0842 status conflict (Docs Pending vs Officer Review across screens): **Officer Review** was chosen as the source of truth. All views derive from this.
- Document checklist counts and subtask counts in the design are approximations; exact counts come from the seed generator.
- Officer portal access uses explicit grants only. Country membership is verified in `officerCountryMatches()` but is **not** used for access decisions — `canAccessApplication()` requires an active, non-expired grant.
- No drag-and-drop on Kanban (Tier 2).
- Document preview is a placeholder; production would require secure backend storage.
- All Approve / Reject / Request Correction actions update Zustand local state only. The app never claims they are persisted to a server.
- Demo clock is fixed at TODAY = 2026-12-07. `Date.now()` is never used for business logic.
- Each record carries `agencyId` (Meridian Global Mobility or Apex Horizon Travel). The agency switcher filters context but all seed records remain accessible for demo purposes.
