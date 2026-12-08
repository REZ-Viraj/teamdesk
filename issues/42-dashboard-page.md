---
id: 42
title: "feat(dashboard): dashboard page"
day: 9
priority: P1
type: frontend
labels: [P1, frontend, day-9]
milestone: "Week 2 – Frontend and Integration"
assignee: A
reviewer: B
hours: 2.5
depends_on: [31, 28]
stories: [US-D1]
branch: feature/42-dashboard-page
pr_title: "feat(dashboard): dashboard page"
---

## Description
Build the Dashboard page, the first page people see after logging in. It shows four summary numbers, how many tasks are in each status, and the five most recently updated tasks. All the data comes from a single API call, contract endpoint 6 (`GET /dashboard`), built in issue #19. The wireframe is in [05 §5.3](../docs/05-ui-ux-design.md#53-dashboard-dashboard) and the story is US-D1 in [01](../docs/01-requirements.md).

## Business context
Managers and members open the dashboard first to answer "what is going on?" in a few seconds: how much work exists, how much is still open, and what changed recently. If a number is wrong or the page looks broken for a brand-new organization, the whole product loses credibility on the first screen.

## Technical requirements
1. `frontend/src/features/dashboard/` with `api.ts`, `hooks.ts` (`useDashboard()`), `types.ts` (`DashboardSummary` written from [04 contract endpoint 6](../docs/04-api-contract.md#4-endpoints)) and `components/`.
2. `app/(app)/dashboard/page.tsx` stays thin; replace the stub from #27 and keep the `PageHeader`.
3. Four **stat cards**: Projects, Tasks, Open tasks, Assigned to me (numbers only).
4. "Tasks by status": a simple horizontal bar list for the four statuses in this order: To do, In progress, In review, Done. Bars are plain CSS (width in percent of the largest count or of the total); no chart library. Dynamic width is the only allowed inline `style` ([07 §5](../docs/07-code-quality-standards.md#5-frontend-rules) rule 12). Show the number next to each bar and use `StatusBadge`/status labels from #28 for consistency.
5. "Recently updated": the up to 5 `recentTasks`, each row = title (link to `/tasks/[id]`), project name, `StatusBadge`, relative updated time (`formatRelativeTime` from `lib/format.ts`, created in #33) with exact time in a `title` tooltip.
6. States: 4 skeleton cards + skeleton rows while loading; empty state when the organization has no data (`totals.tasks` is 0 and no recent tasks) reading "No tasks yet - create a project to get started" with a link to `/projects`; error state with a **Try again** button.
7. Query settings: choose a small `staleTime` for the dashboard so it refreshes soon after mutations. Mutations elsewhere already invalidate the `dashboard` key per [02 §4.5](../docs/02-architecture.md#45-cache-invalidation-matrix-what-a-mutation-must-refresh). Use `queryKeys.dashboard` if #38 is already merged; otherwise use `['dashboard']` and #38 will migrate it.

## References
- **Visual reference:** open the [clickable prototype](../docs/prototype/index.html) and read the [design system and interaction spec](../docs/10-design-system-and-prototype.md) (match spacing, states and behaviour).
- [05 §5.3 Dashboard](../docs/05-ui-ux-design.md#53-dashboard-dashboard), [§3.1 Status badges](../docs/05-ui-ux-design.md#31-status-badges)
- [04 contract endpoint 6 (`GET /dashboard`)](../docs/04-api-contract.md#4-endpoints)
- [01 Requirements, US-D1](../docs/01-requirements.md)
- [02 §4.5 Invalidation matrix](../docs/02-architecture.md#45-cache-invalidation-matrix-what-a-mutation-must-refresh) and [§4.6 QueryClient defaults](../docs/02-architecture.md#46-defaults-for-queryclient)
- Seed data description: [03 §8](../docs/03-database-design.md)

## Implementation hints
- **Don't recalculate what the API already gives you.** Never add up task lists in the browser; read the numbers from `totals` and `tasksByStatus`.
- **Avoid division by zero:** when computing bar widths, handle a maximum of 0 so you don't render `NaN%`.
- **Why verify with SQL?** A UI can look right and still display wrong numbers; comparing with the database is the only way to know. Use the seed counts as your reference.
- **`recentTasks` already has everything** (project name, assignee) - no extra requests.
- Reuse `StatusBadge`, `EmptyState`, `ErrorState` and `CardSkeleton` (from #28); if one is missing, ask its owner or add it in the shared place, not locally.
- A shorter `staleTime` trades a few extra requests for fresher numbers; mention your chosen value and reason in the PR.

## Acceptance criteria
- [ ] As `admin@acme.test` the four cards show numbers equal to what the API returns; the "Projects" card counts only non-archived projects (3 for the seed: Legacy Migration is archived).
- [ ] "Tasks" and "Open tasks" match the database: verify with SQL (reuse the queries from optional issue #11 if you did it, otherwise write simple `COUNT` queries) and paste the SQL and result in the PR. "Open tasks" is every task whose status is not DONE.
- [ ] "Assigned to me" differs per user (compare `admin@acme.test` and `mike@acme.test`) and matches SQL.
- [ ] The status bar list always shows **four rows**, including statuses with count 0 (a bar of zero width plus "0").
- [ ] The sum of the four status numbers equals the Tasks card number.
- [ ] Exactly up to 5 recent tasks are shown, newest update first; clicking one opens `/tasks/<id>`.
- [ ] After changing a task (create it, or edit it) in another screen and returning to the dashboard, the counts and "Recently updated" list are up to date without a full page reload.
- [ ] Data from the other organization never appears: logging in as `bob@globex.test` shows Globex numbers only (3 tasks).
- [ ] A newly registered organization (via #30) shows the empty state with a working link to `/projects`, and no broken bars or "NaN%".
- [ ] While loading, 4 skeleton cards and skeleton rows are visible (check with Slow 3G); after a failed request an error state with **Try again** appears and refetches.
- [ ] Layout at 375 px: cards stack in 1-2 columns, bars and rows do not overflow horizontally.
- [ ] Every bar shows its label and number as text (colour is never the only signal).
- [ ] Screenshots of every new or changed screen (desktop and 375 px, including loading/empty/error states where relevant) are attached to the PR.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #42`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `frontend/src/features/dashboard/api.ts`, `hooks.ts`, `types.ts`
- Create `frontend/src/features/dashboard/components/StatCards.tsx`, `StatusBars.tsx`, `RecentTasks.tsx`
- Modify `frontend/src/app/(app)/dashboard/page.tsx` (stub from #27): compose the dashboard components
- Import (do not edit) `formatRelativeTime` from `lib/format.ts` (#33) and the shared components from #28.
- If #38 is merged before you finish, rebase and use `queryKeys.dashboard`; if #42 merges first, #38 migrates your key.
Do not touch: `lib/query-keys.ts` (#38), `features/tasks/*`, `features/projects/*`, backend dashboard module (#19).

## Out of scope
- A charting library, pie charts, date-range filters.
- Backend changes: if a number looks wrong, check it against SQL first, then raise it with the mentor rather than "fixing" it in the browser.
- Overdue highlighting (issue #45).
- Optimistic updates on this page.
