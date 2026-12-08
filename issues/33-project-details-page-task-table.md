---
id: 33
title: "feat(tasks): project details page with task table, filters and pagination"
day: 7
priority: P0
type: frontend
labels: [P0, frontend, day-7]
milestone: "Week 2 – Frontend and Integration"
assignee: B
reviewer: A
hours: 4
depends_on: [28, 31]
stories: [US-P3, US-T1, US-T7]
branch: feature/33-project-details-page-task-table
pr_title: "feat(tasks): project details page with task table, filters and pagination"
---

## Description
Build the project details page: a project header plus a task table with filters, search and pagination, all driven by the URL. It uses contract endpoint 9 (`GET /projects/:id`) for the header and contract endpoint 13 (`GET /projects/:projectId/tasks`) for the table. Issue #34 later adds create/edit/delete on top of this page and #40 makes the status cell interactive, so keep the structure clean. The wireframe is in [05 §5.5](../docs/05-ui-ux-design.md#55-project-details-projectsprojectid).

## Business context
This is the busiest screen in TeamDesk: it is where a team looks at what has to be done in a project, filters it down to "my high-priority tasks" and clicks into one. If this table is slow, confusing or loses its filters on refresh, people stop using the tool. It also sets the pattern (hooks, URL filters, shared users hook) that the other task screens reuse.

## Technical requirements
1. Route `app/(app)/projects/[projectId]/page.tsx` (thin) rendering components from `features/projects/` (header) and `features/tasks/` (table + filters).
2. Create `features/tasks/types.ts` (`Task`, `TaskFilters`, typed from [04 §3](../docs/04-api-contract.md#3-shared-schemas); `TaskStatus` and `TaskPriority` come from `lib/domain-types.ts` of #28), `api.ts` (list call) and `hooks.ts` (`useTasks(projectId, filters)`).
3. Create `features/projects/use-project.ts` (`useProject(id)`) and a small `features/projects/project-api.ts` (`getProject`). Do **not** edit #32's `hooks.ts`, `api.ts` or `types.ts`; import the `Project` type from #32's `types.ts` once #32 is merged (work on the task table first if it is not).
4. Project header: back link to Projects, name, status badge, description, "Created by X - date". If the project is ARCHIVED show a banner: "This project is archived and read-only" (and later no create/edit controls).
5. Task table (use `DataTable` from #28) with columns: Title (link to `/tasks/[id]`), Status (read-only `StatusBadge` for now), Priority (`PriorityBadge`), Assignee (or a dash), Due (formatted `Mar 20, 2026`), Updated (relative time with absolute time in a `title` tooltip). Create `lib/format.ts` with `formatDate` and `formatRelativeTime`: #32, #35, #37 and #42 reuse them.
6. Filters: search by title (debounced), Status, Priority, Assignee (All / Unassigned / a person) and a "Clear" button. Every filter plus `page` is stored in the URL (`?status=TODO&priority=HIGH&q=login&page=2`). Changing any filter resets `page` to 1. Keep this logic small, e.g. a tiny `hooks/useUrlFilters.ts` if it helps.
7. Assignee options: create `features/users/use-users.ts` (`useUsers({ q, isActive, page, limit })`), `features/users/api.ts` (list call) and `features/users/types.ts` (`User`, `UserFilters`) using contract endpoint 22. #34 and #36 (Intern A) reuse this hook instead of writing their own.
8. All states: skeleton rows (5-10), error with retry, empty (no tasks at all), and "no matches" (filters active).

## References
- **Visual reference:** open the [clickable prototype](../docs/prototype/index.html) and read the [design system and interaction spec](../docs/10-design-system-and-prototype.md) (match spacing, states and behaviour).
- [05 §5.5 Project details](../docs/05-ui-ux-design.md#55-project-details-projectsprojectid), [§3.1-3.2 Badges](../docs/05-ui-ux-design.md#31-status-badges), [§9 Responsive](../docs/05-ui-ux-design.md#9-responsive-behaviour)
- [04 contract endpoint 13 and query table](../docs/04-api-contract.md#4-endpoints), [§1.4 Pagination](../docs/04-api-contract.md#14-pagination-all-list-endpoints)
- [02 §4.1 Principles](../docs/02-architecture.md#41-principles) (URL is state for lists)
- [01 Requirements: US-P3, US-T1, US-T7](../docs/01-requirements.md)

## Implementation hints
- **Endpoint vs issue numbers:** "contract endpoint 13" is the tasks list API; "issue #13" is a backend pagination issue. Do not mix them up when you look things up.
- **Reset page on filter change:** the easiest rule is "any setter other than page also deletes `page` from the params".
- `assigneeId` accepts a UUID or the literal word `unassigned`; the assignee options come from `useUsers({ isActive: true, limit: 50 })`.
- Search the URL, not component state, as the source of truth: derive the filter object from `useSearchParams`, then pass it to `useTasks`.
- Next.js requires `useSearchParams` to be used in a client component; keep the server page thin.

## Acceptance criteria
- [ ] `/projects/<id of Website Redesign>` as `admin@acme.test` shows the header and a table of 10 tasks, with "Page 1 of 2" because the seed has at least 12 tasks there.
- [ ] Clicking Next shows page 2 and the URL becomes `?page=2`; refreshing the browser shows page 2 again.
- [ ] Choosing Status = "To do" updates the URL to `?status=TODO`, resets to page 1 and shows only TODO tasks; same for Priority and Assignee (including "Unassigned").
- [ ] Typing in the search box waits for a short pause (debounce) before the request is sent (visible in the Network tab: one request, not one per keystroke); matching is case-insensitive.
- [ ] Combining filters (e.g. status + priority + search) works, and the query string sent to the API contains only filters that are set (no `status=` or `q=` empty values).
- [ ] "Clear" resets all filters and removes them from the URL.
- [ ] With filters that match nothing, the table shows "No tasks match your filters" and a **Clear filters** button. A project with no tasks shows "No tasks yet".
- [ ] An archived project (Legacy Migration) shows the banner "This project is archived and read-only" and its tasks still list.
- [ ] A project id that does not exist or belongs to Globex (as an Acme user) shows a "Project not found" view (API `404`), not a blank page or a crash. A malformed id (`/projects/abc`) is also handled (API `400`).
- [ ] Task titles link to `/tasks/<id>`; the title cell is keyboard focusable.
- [ ] The first load shows skeleton rows; a failed request shows `ErrorState` inside the card with a **Try again** button that refetches.
- [ ] The Assignee filter lists only active members of your own organization.
- [ ] Overdue formatting is NOT required here (issue #45); due date text is plain.
- [ ] At 375 px filters stack vertically and the table scrolls inside its container only.
- [ ] Screenshots of every new or changed screen (desktop and 375 px, including loading/empty/error states where relevant) are attached to the PR.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #33`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `frontend/src/app/(app)/projects/[projectId]/page.tsx`
- Create `frontend/src/features/projects/use-project.ts`, `project-api.ts` and `components/ProjectHeader.tsx`
- Create `frontend/src/features/tasks/types.ts`, `api.ts`, `hooks.ts` (`useTasks`) and `components/TaskTable.tsx`, `TaskFilters.tsx`
- Create `frontend/src/features/users/types.ts`, `api.ts` and `use-users.ts` (list only)
- Create `frontend/src/lib/format.ts` (`formatDate`, `formatRelativeTime`); optionally `frontend/src/hooks/useUrlFilters.ts`
- Later issues append to your files after this PR is merged: #34 edits `TaskTable.tsx` (New task button, row menu), #35 appends `getTask` to `features/tasks/api.ts`, #36 appends to `features/users/api.ts` and `types.ts`.
Do not touch: `features/projects/hooks.ts`, `api.ts`, `types.ts` (#32), `components/shared/*` (#28, #29), `features/tasks/components/TaskFormDialog.tsx` (#34).

## Out of scope
- "New task", Edit and Delete controls and the dialog (issue #34), inline status change (issues #35/#40).
- Smooth `keepPreviousData` pagination polish (optional issue #39); basic fetching is enough now.
- Overdue indicator (issue #45).
- The Users page itself (issue #36): you only create the shared `useUsers` hook.
