# TravelOps: engineering rules

## Stack (check installed versions before using any API)

Next.js App Router, React, TypeScript strict, Tailwind v4 (tokens via
@theme in CSS, not tailwind.config), shadcn/ui, lucide-react.

Allowed when justified: recharts, react-hook-form + zod, date-fns, sonner,
zustand with persist, vitest, Playwright. Ask before adding anything else.

## Structure

Route groups (owner) and (officer) with separate layouts. Feature folders
under components/. Shared primitives: DataTable, StatusBadge, StatCard,
Modal, Drawer, EmptyState, ConfirmDialog. Data in src/data, types in
src/types, access logic in src/lib/permissions.ts.

## State

- One small zustand store with persist for mutable demo data (statuses,
  documents, tasks, grants, notifications). Hydrate after mount to avoid
  hydration mismatches.
- Active role is stored in a cookie and the store so route guards work.
- Add "Reset demo data" to the user menu.
- Server components for static shells; client components only where there
  is interaction. No unnecessary useEffect.

## Quality

- No `any`. Small components. Extract only on real reuse.
- Every data module has loading (skeleton), empty, error, restricted and
  success (sonner) states. No lorem ipsum.
- No decorative buttons. Simulated actions say so honestly (download is a
  sample file or a "demo" toast; never claim secure storage).
- Semantic HTML, labelled controls, visible focus, keyboard-operable
  dialogs and drawers.
- Responsive at 1440, 1280, 768 and 390 with no page-level horizontal
  overflow; wide tables scroll inside their container.

## Explainability

After each task, give me a 3-4 line plain-language summary of what you
built and why, so I can explain it in the review.

## Git and docs

- Commit after each completed task with a meaningful message
  (feat:, fix:, refactor:).
- Only README.md in the repo root (overview, stack, install, commands,
  completed, pending, assumptions). Kiro's .kiro/ files are fine. No
  other markdown files.
- README assumptions must include: "Figma provided mobile frames only;
  desktop layouts were derived from them."
- I will do the GitHub push and Vercel deployment myself.

## Verification (no success claims without evidence)

Run tsc, eslint, vitest (permissions.ts: 6-10 cases including "country
match but no grant is denied" and "expired grant is denied") and
`npm run build`. Use Playwright to screenshot each page at 1440, 1280, 768
and 390. At 390px, compare against /design and list visible mismatches.
At the other widths, check for no overflow and consistent patterns.

Walk through: role switch, officer restrictions via direct URL, document
actions, task status changes, approve / reject / request correction.
