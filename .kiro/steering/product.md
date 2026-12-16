# TravelOps: product rules

Context: NexroLab frontend intern assessment (48h). Scoring: design
accuracy 25, responsiveness 20, code quality 25, functionality 20,
README + Git 10. Quality over quantity: a few finished screens beat many
half-finished ones. I must explain all code in a review, so prefer simple,
readable code over clever abstractions.

TravelOps is an internal, multi-tenant CRM and operations platform for
visa/travel agencies. It is NOT a booking site. Frontend only, mock data,
no backend, no real auth.

## Design source

- /design/*.png: 10 Figma exports, ALL 390px mobile. There is no desktop
  reference. The assessment's primary target is desktop 1440/1280 with a
  sidebar, so desktop is a derived design. Mobile frames define the
  visual language (colors, type, radii, components, copy, data); the
  desktop layout is an adaptation of them.
- Do not add gradients, glass effects, illustrations or animations absent
  from the design. If a detail is not visible, copy the nearest pattern
  and list it as an assumption.

## Desktop derivation rules (apply to every page)

- Shell: the mobile top bar (logo, ENT tag, agency switcher) and the
  scrolling section tab-strip become a fixed left sidebar of about 256px,
  same navy. Logo and agency switcher at the top. Nav groups (Overview,
  Customer Management, Work Management, Document Management, Operations,
  Insights & Admin, Team) become labelled sections with a vertical list.
  User card pinned at the bottom. Breadcrumb, search (⌘K), Quick Create,
  bell and help sit in a header row across the content area. At 768px the
  sidebar collapses to an icon rail or drawer. At 390px it is a drawer.
- Content: max-width about 1280px, centered, with page padding scaling up.
- Page header: title and description on the left, action buttons on the
  right (not stacked).
- KPI cards: 6 cards in a 3x2 grid at 1280 and above, 2 columns at 768.
- Dashboard: 2-column grid (trend chart + country distribution; pipeline +
  deadlines; team workload + recent activity).
- Tables: full-width with all columns visible. Drop the "scroll sideways"
  hint when nothing overflows. Mobile keeps horizontal scroll.
- Master-detail pages (Clients, Applications, Documents, Tasks, Officer
  review): the mobile "panel below the list" becomes a right-hand side
  panel or split pane. Mobile keeps the stacked or full-screen version.
- Kanban: columns side by side on desktop, stacked on mobile.
- Document Center: three panes on desktop (folder tree | document list |
  details), stacked on mobile.
- Modals: centered dialogs on desktop, full-width sheets on mobile.
- Same tokens, component styles and copy across breakpoints. Only layout
  changes.

## Tier 1: mandatory (finish and verify before Tier 2)

- App shell: sidebar, agency switcher, header with search, breadcrumb,
  user menu, role switcher, mobile nav drawer, 768px collapsible sidebar.
- Owner dashboard: 6 KPI cards, monthly submitted-vs-approved chart,
  country distribution, pipeline by stage, upcoming deadlines, team
  workload, recent activity.
- Clients: table with search, Country/Staff/Status/Sort filters,
  pagination, row selection, Add Client form with validation, client side
  panel and full profile page.
- Visa applications: list with status chips, search, Country/Priority
  filters; detail page with status badge, stepper, document checklist,
  timeline. Working actions: Request Correction, Assign Officer, Advance
  Status.
- Document center: folder navigation (Agency > Country > Client >
  Application), document list, details panel with preview placeholder,
  Manage Permissions modal (View, Download, Upload, Replace, Approve,
  Reject, Delete, each with a working local demo), delete confirmation.
- Tasks: List view, Kanban board, detail drawer (priority, assignees, due
  date, subtasks; full-screen on mobile). Status and priority changes work.
- Officer portal: dashboard, authorized case queue, document review with
  Approve, Reject, and Request Correction (reason required), plus toasts.

## Tier 2: bonus (only after Tier 1 is verified, in this order)

1. Calendar view and task dependency chain.
2. Roles & Permissions matrix with case grants, then Team & Country
   Officers.
3. Audit logs and notification center.
4. Workflow automation rule builder.
5. Drag-and-drop on Kanban.

Until a Tier 2 screen exists, hide its tab or nav item. Nav items with no
screen (Leads, Bookings, Projects, Workspaces, My Tasks) go to one shared
"not part of this demo" page. No dead clicks.

## Status flow

Inquiry, Documents Pending, Document Verification, Officer Review,
Submitted, Processing, then Approved / Rejected / Cancelled. Use one shared
status config for labels, colors and order.

## Access control (critical)

- Roles: Agency Owner and Country Processing Officer. Management Officer
  and Agency Staff appear only as display rows in the matrix.
- An officer sees ONLY applications and documents explicitly granted to
  them. Country membership grants nothing.
- Model grants from the start (officerId, applicationId, expiresAt) so
  Tier 2 only adds UI on top.
- Filtering lives in lib/permissions.ts and is applied to the data, not
  just the nav. A direct URL to an unassigned record shows a
  restricted-access state.
- The design's greyed "Restricted Client Record" row appears only for a
  record the officer is explicitly flagged on. List this as an assumption.

## Data rules

- Seeded deterministic generator (no Math.random at runtime) plus named
  hero records from the design: Tariq Al-Mansoor (CL-1049, APP-2026-0842),
  Elena Rostova, Kenji Takahashi, Amara Okafor, Mateo Silva; officers
  Alistair Sterling (UK) and Dr. Lukas Weber (DE).
- Totals must match the design: 1,248 clients; 386 active applications;
  countries UK 128, Canada 94, Germany 68, France 54, Australia 42;
  stages Docs Pending 74, Verification 58, Officer Review 84, Submitted
  92, Processing 78; 112 approved in the last 30 days.
- Dashboard numbers are selectors over the data, not hardcoded.
- Fixed demo clock: TODAY = 2026-12-07. Never use Date.now() for business
  logic.
- Where the design contradicts itself (APP-2026-0842 is "Docs Pending" in
  one screen and "Officer Review" in another; checklist counts; subtask
  counts), choose one source of truth, derive every view from it, and
  report the choice.
- Every record has agencyId (Meridian Global, Apex Horizon Travel).
