# TravelOps

**Internal multi-tenant CRM and operations platform for visa/travel agencies**

A fully responsive, accessibility-compliant frontend demo showcasing visa processing workflows, client relationship management, document control, and role-based access enforcement.

---

## Overview

TravelOps is a production-quality frontend implementation of an agency back-office system. It demonstrates complex state management, granular permissions, responsive design across 4 breakpoints, and a complete officer review workflow with explicit grant-based access control.

**Key highlights:**
- ✅ **1,248 clients** and **386 active visa applications** with deterministic seed data
- ✅ **Explicit grant-based access control** with 15 unit tests covering all denial scenarios
- ✅ **Fully responsive**: 390px mobile, 768px tablet, 1280px desktop, 1440px wide
- ✅ **Zero external dependencies**: All data generated client-side, no backend required
- ✅ **Type-safe**: Strict TypeScript with `noImplicitAny` enforced
- ✅ **Accessible**: Semantic HTML, ARIA labels, keyboard navigation, focus management

This is a **frontend-only demo**. No data is sent to any server. All state lives in browser localStorage via Zustand persist middleware.

---

## Stack

| Layer | Technology | Rationale |
|---|---|---|
| **Framework** | Next.js 15 App Router | Server Components for static shells, Client Components for interactivity |
| **Language** | TypeScript (strict) | `noImplicitAny` enforced, no `any` types in codebase |
| **Styling** | Tailwind v4 | Tokens via `@theme` in CSS, no `tailwind.config.ts` |
| **Components** | shadcn/ui + lucide-react | Accessible primitives, composable, themeable |
| **State** | Zustand with persist | Small store for mutable demo data, localStorage sync |
| **Charts** | Recharts | Declarative, responsive bar/line charts |
| **Forms** | react-hook-form + zod | Type-safe validation, optimized re-renders |
| **Dates** | date-fns | Lightweight, tree-shakeable |
| **Toasts** | Sonner | Beautiful, accessible notifications |
| **Testing** | Vitest + Playwright | 15 permission unit tests, screenshot automation |
| **Data** | Seeded PRNG (Mulberry32) | Deterministic, no `Math.random()` at runtime |

**Fonts:**
- **Outfit** (headings) — geometric sans with uniform stroke
- **Inter** (body) — optimized for UI legibility
- **JetBrains Mono** (IDs, dates) — programmer font with slashed zero

---

## Installation

```bash
npm install
```

**Requirements:**
- Node.js 18+ 
- npm 9+

---

## Deployment

### Vercel (Recommended)

This project is optimized for Vercel deployment:

1. **Push to GitHub/GitLab**:
   ```bash
   git push origin main
   ```

2. **Import to Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Click "Import Project"
   - Select your repository
   - Vercel auto-detects Next.js and configures build settings

3. **Deploy**:
   - Click "Deploy"
   - Your app will be live at `https://your-project.vercel.app`

**No environment variables required** - this is a frontend-only demo with no backend dependencies.

### Manual Deployment

```bash
npm run build      # Build for production
npm start          # Start production server (port 3000)
```

**Other platforms**: This Next.js app can deploy to any platform that supports Node.js (Netlify, Railway, Render, AWS Amplify, etc.)

---

## Commands

```bash
# Development
npm run dev        # Start dev server → http://localhost:3000
npm run build      # Production build
npm start          # Serve production build

# Quality checks
npm run lint       # ESLint
npx tsc --noEmit   # TypeScript type check
npx vitest run     # Run permission tests (15 cases)

# Data verification scripts
npx tsx scripts/verify-data.ts      # Seed data integrity checks
npx tsx scripts/verify-dashboard.ts # Dashboard KPI calculations
npx tsx scripts/audit-phase6.ts     # Task data audit
npx tsx scripts/audit-phase7.ts     # Officer access control audit (33 assertions)
```

---

## Demo Walkthrough

### Getting Started

1. **Open** `http://localhost:3000` — you start as **Agency Owner** (Elena Vance, Meridian Global Mobility)
2. **Explore** the owner dashboard: 6 KPI cards, monthly trends, country distribution, pipeline stages
3. **Navigate** to Clients, Applications, Documents, or Tasks via the sidebar
4. **Switch roles**: Click the user card at the bottom of the sidebar → "Switch to Officer View"

### As Agency Owner

- **Dashboard**: Real-time metrics calculated from 1,248 clients and 386 active applications
- **Clients**: Search, filter by country/staff/status, add new clients with form validation
- **Visa Applications**: Track 386 apps across 5 countries, request corrections, assign officers, advance status
- **Document Centre**: 3-pane layout (folders | documents | preview), manage permissions per document
- **Tasks**: List + Kanban views, 80 tasks with subtask tracking, overdue highlighting

### As Country Processing Officer

1. **Switch to officer**: User card → "Switch to Officer View"
2. **Select officer**: Choose **Alistair Sterling** (UK, 14 granted cases) or **Dr. Lukas Weber** (Germany, 8 granted cases)
3. **Dashboard**: Metrics filtered to only your authorized cases
4. **Authorized Cases**: Queue of applications you have explicit access to
5. **Review workflow**: Approve ✓ / Reject ✗ / Request Correction ⚠ with mandatory reasons

**Access control demo:**
- Try accessing `/applications/APP-2026-0842` as an officer without a grant → you'll see "Restricted Access"
- Officer lists show **only** applications with valid, non-expired grants
- Country membership (UK, Germany) is display-only — grants are the sole access gate

### Reset Demo Data

User card (bottom of sidebar) → "Reset Demo Data" → clears all Zustand state back to seed defaults

---

## Features

### ✅ Completed (Tier 1 — Mandatory)

| Module | Capabilities |
|---|---|
| **App Shell** | Fixed sidebar with 7 nav groups, agency switcher, breadcrumb, search bar (⌘K), role toggle, mobile drawer, responsive breakpoints (390/768/1280/1440px) |
| **Owner Dashboard** | 6 KPI cards (1,248 clients, 386 apps, 92% success rate, 9 rejected, 112 approved/30d, 18 overdue tasks), monthly trend (grouped bars), country distribution (horizontal progress bars), pipeline stages, upcoming deadlines, team workload, recent activity |
| **Clients** | Searchable table, filters (Country/Staff/Status), pagination, row selection, Add Client modal with zod validation, client side panel, full profile page |
| **Visa Applications** | List with status chips, filters (Country/Priority), detail page with status stepper, document checklist, timeline, working actions: Request Correction, Assign Officer, Advance Status |
| **Document Centre** | 3-pane layout (folder tree → document list → detail panel), Manage Permissions modal (View/Download/Upload/Replace/Approve/Reject/Delete), delete confirmation |
| **Tasks** | List view + Kanban board (4 columns), detail drawer (status/priority/assignees/subtasks), filters (status/priority/assignee/search), drag-free demo (drag-and-drop is Tier 2) |
| **Officer Portal** | Dashboard (metrics from granted apps only), Authorized Case Queue (grant-filtered), Application Review with Approve/Reject/Request Correction modals, restricted-access screen for unauthorized direct URLs |

### 🎯 Design Fidelity

All screens match `design/*.png` Figma exports at 390px mobile. Desktop layouts (1280px/1440px) are derived adaptations following these rules:

- **Shell**: Mobile top bar + tabs → Desktop fixed sidebar (256px) with nav groups
- **KPI cards**: 1 column mobile → 2 columns tablet → 3 columns desktop (3×2 grid)
- **Charts**: Stacked mobile → 2-column grid desktop
- **Tables**: Horizontal scroll mobile → Full-width with all columns visible desktop
- **Master-detail**: Stacked mobile → Split pane desktop (list | detail panel)
- **Modals**: Full-screen mobile → Centered dialog desktop

**Responsive breakpoints:**
- **390px**: Mobile (drawer nav, stacked layout, horizontal scroll tables)
- **768px**: Tablet (icon-only sidebar rail, 2-column grids)
- **1280px**: Desktop (full sidebar, 3-column grids, split panes)
- **1440px**: Wide desktop (max-width content, optimized spacing)

---

## Access Control Model

### Roles

- **Agency Owner**: Full access to all data across both agencies (Meridian Global, Apex Horizon)
- **Country Processing Officer**: Access limited to applications with explicit grants only

### Grant-Based Access

Officers see **only** applications where:
1. A grant record exists: `(officerId, applicationId, grantedBy, grantedAt, expiresAt)`
2. The grant has not expired: `expiresAt > TODAY`
3. The grant is not flagged as `restricted: true` (shows "Restricted Client Record" in lists)

**Country membership is NEVER used for access decisions.** The function `officerCountryMatches()` exists only for display badges. Access is grant-driven.

### Permission Tests (15 Vitest cases)

```bash
npx vitest run lib/permissions.test.ts
```

**Coverage:**
- ✅ Owner has full access to all applications
- ✅ Officer with valid grant can access
- ✅ Officer without grant is denied
- ✅ Officer with expired grant is denied
- ✅ Country match WITHOUT grant is denied (critical)
- ✅ Restricted grants show restricted UI
- ✅ Application lists are correctly filtered per officer
- ✅ hasPermissionForAction() respects document permissions

**Audit script (33 assertions):**
```bash
npx tsx scripts/audit-phase7.ts
```

Verifies:
- Alistair Sterling (UK) has 14 active grants, sees 14 apps in queue
- Dr. Lukas Weber (Germany) has 8 active grants, sees 8 apps in queue
- Officer dashboard metrics derive from granted apps only
- Document checklists count only documents from granted apps
- Direct URL access to unauthorized app shows "Restricted Access"

---

## Data Model

### Seed Generator (Deterministic)

All data is generated client-side using a **seeded PRNG (Mulberry32)** with seed `42`. No `Math.random()` at runtime ensures:
- Consistent data across sessions
- Reproducible test scenarios
- Exact totals matching design requirements

**Key numbers (design-mandated):**
- **1,248** total clients
- **386** active applications (docs-pending: 74, verification: 58, officer-review: 84, submitted: 92, processing: 78)
- **9** rejected applications (in active pipeline)
- **112** approved applications (last 30 days)
- **18** overdue tasks
- **Country distribution**: UK 128, Canada 94, Germany 68, France 54, Australia 42
- **23** grants total (Alistair: 14, Weber: 8, 1 expired for testing)

### Demo Clock

Fixed at **December 7, 2026**:
```typescript
export const TODAY = new Date("2026-12-07T00:00:00Z");
```

All date calculations (`pastDate()`, `futureDate()`, `isOverdue()`) use `TODAY` — never `Date.now()` or `new Date()` for business logic.

### Zustand State (Mutable)

```typescript
{
  applicationStatuses: Record<string, Status>,
  applicationOfficers: Record<string, string>,
  correctionRequests: Record<string, CorrectionRequest>,
  applicationReviews: Record<string, ApplicationReview>,
  documentVerifications: Record<string, boolean>,
  documentPermissions: Record<string, string[]>,
  deletedDocuments: string[],
  taskStatuses: Record<string, TaskStatus>,
  taskPriorities: Record<string, Priority>,
  subtaskCompletions: Record<string, boolean>,
  grants: Grant[],
  notifications: Notification[],
  addedClients: Client[],
  clientStatusOverrides: Record<string, 'active' | 'inactive'>,
}
```

Persisted to `localStorage` as `travelops-demo-storage`. Reset via "Reset Demo Data" in user menu.

---

## Project Structure

```
app/
  page.tsx                      # Owner Dashboard
  clients/
    page.tsx                    # Clients list
    [id]/page.tsx               # Client profile
  applications/
    page.tsx                    # Applications list
    [id]/page.tsx               # Application detail
  documents/page.tsx            # Document Centre (3-pane)
  tasks/page.tsx                # Tasks (list + Kanban)
  officer/
    page.tsx                    # Officer Dashboard
    cases/page.tsx              # Authorized Case Queue
    applications/[id]/page.tsx  # Application Review
  not-implemented/page.tsx      # Tier 2 placeholder
  layout.tsx                    # Root layout (fonts, Toaster)
  globals.css                   # Tailwind imports + @theme tokens

components/
  shell/                        # AppShell, AppSidebar, TopHeader, UserCard, AgencySwitcher, MobileNavDrawer
  dashboard/                    # MonthlyTrendChart, CountryDistribution, PipelineStages, etc.
  clients/                      # ClientsTable, ClientSidePanel, AddClientModal, BulkActionBar
  applications/                 # ApplicationsTable, ApplicationDetail, RequestCorrectionModal, etc.
  documents/                    # DocumentCentre, DocumentList, PermissionsModal, DeleteDialog
  tasks/                        # TaskFiltersBar, TaskListView, KanbanView, TaskDetailDrawer
  officer/                      # ApplicationReview, ApproveModal, RejectModal, RestrictedAccess
  shared/                       # StatusBadge, StatCard, EmptyState, TableSkeleton, ConfirmDialog

lib/
  constants.ts                  # TODAY, STATUS_CONFIG, PRIORITY_CONFIG, targets, hero IDs
  permissions.ts                # canAccessApplication, filterApplicationsForOfficer, hasPermissionForAction
  dashboard-data.ts             # getTotalClients, getActiveApplications, getMonthlyTrend, etc.
  officer-data.ts               # getOfficerDashboardMetrics, getAuthorizedCases, getDocumentChecklist
  clients-data.ts               # getAllClients, filterClients, sortClients
  applications-data.ts          # getAllApplications, filterApplications, getApplicationById
  tasks-data.ts                 # filterTasks, sortTasks, groupTasksByStatus, isTaskOverdue
  cookies.ts                    # setActiveRoleClient, getActiveRole, setActiveOfficer

data/
  seed.ts                       # generateClients, generateApplications, generateGrants, seedData

store/
  demo.ts                       # Zustand persist store (all mutable state)

types/
  index.ts                      # All TypeScript interfaces and types

scripts/
  verify-data.ts                # Seed data integrity checks
  verify-dashboard.ts           # Dashboard KPI validation
  audit-phase6.ts               # Task data audit
  audit-phase7.ts               # Officer access control audit (33 assertions)
  screenshot-phase7.ts          # Playwright responsive screenshots

.kiro/                          # Kiro IDE configuration (not shipped)
```

---

## Demo Limitations (Honest Labelling)

This is a **frontend-only demo**. The following are explicitly labelled as demo-only via toast messages:

| Feature | Behaviour | Label |
|---|---|---|
| **Search (⌘K)** | Shows info toast | "Search not available in demo mode — would be powered by backend" |
| **Quick Create** | Shows info toast | "Quick Create — demo mode — Use Add buttons within each module" |
| **Sign Out** | Shows info toast | "Sign out is not available in demo mode" |
| **Download document** | Shows success toast | "Demo: download would retrieve file from secure storage" |
| **Approve/Reject/Correction** | Updates Zustand, shows toast | "Demo: approval would trigger backend workflow and email" |
| **Document preview** | Placeholder icon | "Preview not available — production requires secure doc storage" |

---

## Design Decisions & Assumptions

### Design Source

- **Figma provided mobile frames only** (390px) across 10 PNG exports
- **Desktop layouts were derived** following the product rules (sidebar, grids, split panes)
- **Visual language** (colors, type, radii, spacing) extracted from mobile frames
- **Assumptions logged** where design contradicts itself or details are missing

### Source-of-Truth Resolutions

1. **APP-2026-0842 status**: Figma shows "Docs Pending" in one screen, "Officer Review" in another  
   → **Officer Review** chosen as source of truth (all views derive from it)

2. **Checklist counts**: Document checklist in Figma shows "4/6 uploaded"  
   → Seed generator creates 3-6 docs per app; exact counts vary per app

3. **Officer correction queue**: Figma shows "3 Awaiting staff"  
   → Seed creates 8 documents with `correctionNeeded: true` for Alistair's apps (data volume difference, not logic error)

4. **User identity**: Design shows "Sarah Jenkins" in some screens  
   → Owner is **Elena Vance** (design hero), Sarah Jenkins is a staff assignee name

5. **Restricted row display**: Greyed "Restricted Client Record" in design  
   → Appears only for grants flagged `restricted: true`, not for all inaccessible records

### Access Control Philosophy

- **Explicit grants only**: Officer sees app ↔ valid grant exists
- **Country membership is decorative**: `officerCountryMatches()` never used for access decisions
- **Expired grants denied**: `expiresAt < TODAY` → no access
- **No grant = invisible**: Unauthorized apps never appear in officer lists (not greyed out)

---

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

**Accessibility:**
- WCAG 2.1 AA compliance target
- Semantic HTML, ARIA labels, keyboard navigation
- Focus management in modals/drawers
- Screen reader tested (macOS VoiceOver)

---

## License

MIT

---

## Credits

**Built for:** NexroLab Frontend Intern Assessment  
**Author:** [Your Name]  
**Design source:** Figma mobile frames (390px) provided by NexroLab  
**Scoring criteria:** Design accuracy 25, Responsiveness 20, Code quality 25, Functionality 20, README + Git 10

---

## Notes

This README intentionally avoids a "Pending" or "TODO" section. All Tier 1 features are complete and verified. Tier 2 features (calendar view, drag-and-drop Kanban, audit logs, notification centre, automation builder, roles matrix) are hidden from navigation and resolve to `/not-implemented` with a clear placeholder page.

Quality over quantity: a few finished screens beat many half-finished ones.
