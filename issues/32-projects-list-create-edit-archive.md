---
id: 32
title: "feat(projects): projects list with create, edit and archive"
day: 7
priority: P0
type: frontend
labels: [P0, frontend, day-7]
milestone: "Week 2 – Frontend and Integration"
assignee: A
reviewer: B
hours: 3.5
depends_on: [28, 29, 30, 31]
stories: [US-P1, US-P2, US-P4, US-P5]
branch: feature/32-projects-list-create-edit-archive
pr_title: "feat(projects): projects list with create, edit and archive"
---

## Description
Build the Projects page: a searchable, filterable, paginated list of projects with create, edit, archive and unarchive for ADMINs. It consumes contract endpoints 7 (list), 8 (create), 10 (edit), 11 (archive) and 12 (unarchive). Layout and behaviour are defined in [05 §5.4](../docs/05-ui-ux-design.md#54-projects-list-projects). This is the first "real" list screen and the pattern for the task table (#33) and the Users page (#36).

## Business context
Projects are how a team organises its work, so this is where most people start after the dashboard. Admins need a fast way to create and tidy projects (archive old ones), and members need a clear, read-only list so they can jump into the right project. Without this page there is nothing to attach tasks to.

## Technical requirements
1. Create `frontend/src/features/projects/` with `api.ts`, `hooks.ts`, `schemas.ts`, `types.ts` and `components/`. Types (`Project`, `ProjectFilters`) are written from `ProjectDto` in [04 §3](../docs/04-api-contract.md#3-shared-schemas). Do **not** create `useProject(id)` (single project): #33 (Intern B) adds it in its own file.
2. Hooks in `hooks.ts`: `useProjects(filters)`, `useCreateProject`, `useUpdateProject`, `useArchiveProject` (and unarchive). Use simple, **non-optimistic** mutations: on success invalidate `projects` and `dashboard` as listed in [02 §4.5](../docs/02-architecture.md#45-cache-invalidation-matrix-what-a-mutation-must-refresh).
3. `app/(app)/projects/page.tsx` stays thin and renders a `ProjectsPage`-style component. Search text, status filter (Active / Archived / All) and page live in the **URL** search params (`?q=&status=&page=`), so refresh and sharing work.
4. Table columns: Name (link to `/projects/[id]`), Status (badge), Tasks (`taskCount`), Created (use `formatDate` from `lib/format.ts`, created by #33; format `Mar 01, 2026`), and an actions menu.
5. `ProjectFormDialog` for create and edit (one component, a `mode` prop), fields Name and Description (textarea with a `x/500` counter), Zod schema mirroring contract endpoint 8 rules (name 2-80, description up to 500, empty description sent as `null`).
6. Archive and Unarchive go through `ConfirmDialog` with `isPending`.
7. Role-aware UI: derive `isAdmin` from `useCurrentUser` (#31). Only ADMINs see "+ New project" and the row actions menu.
8. All four states: loading skeleton rows, empty, error with retry, populated.

## References
- **Visual reference:** open the [clickable prototype](../docs/prototype/index.html) and read the [design system and interaction spec](../docs/10-design-system-and-prototype.md) (match spacing, states and behaviour).
- [05 §5.4 Projects list](../docs/05-ui-ux-design.md#54-projects-list-projects), [§7 Forms](../docs/05-ui-ux-design.md#7-forms), [§8 Toast copy](../docs/05-ui-ux-design.md#8-toast-copy-consistency)
- [04 §4.4 Projects, contract endpoints 7-12](../docs/04-api-contract.md#4-endpoints)
- [02 §4.4 Query keys](../docs/02-architecture.md#44-query-keys-libquery-keysts) and [§4.5 Invalidation matrix](../docs/02-architecture.md#45-cache-invalidation-matrix-what-a-mutation-must-refresh)

## Implementation hints
- **URL as state:** read filters with `useSearchParams`, write with `router.replace`. When search or status changes, remove `page` (or set it to 1) in the same update.
- Keep the `ProjectFilters` object stable and put it in the query key so each filter combination is cached separately.
- The `status` default in the API is `ACTIVE`; decide whether to omit it from the URL when it is the default. Either is fine; be consistent.
- Do not copy `DataTable` internals; if a feature seems missing from it, raise it with the author of #28 (Intern B) instead of forking the component.
- Different archive/unarchive confirmations should use different `title` and `confirmLabel` text, not different components.

## Acceptance criteria
- [ ] Logged in as `admin@acme.test`, `/projects` lists Acme's ACTIVE projects only (Website Redesign, Mobile App, Internal Tools), never Globex Launch.
- [ ] Status filter "Archived" shows Legacy Migration; "All" shows all four; the choice appears in the URL as `?status=ARCHIVED` and survives a page refresh.
- [ ] Typing in search waits for a short pause (debounce), then filters by name case-insensitively and resets `page` to 1; the URL contains `q`.
- [ ] Pagination shows "Page X of Y"; Prev is disabled on page 1 and Next on the last page; changing `limit` is not needed.
- [ ] Logged in as `mike@acme.test` (MEMBER) there is no "+ New project" button and no row actions menu; the empty state reads "No projects yet." plus "Ask an admin to create a project."
- [ ] As ADMIN, creating a project with a valid name shows the toast `Project created`, closes the dialog and the new row appears at the top of the list without a manual refresh; project count on the dashboard also refreshes.
- [ ] Creating a project whose name already exists (any letter case) keeps the dialog open and shows "A project with this name already exists" (API `409`) on the Name field.
- [ ] Name of 1 character or 81 characters is blocked by the form with a message and sends no request; a description over 500 characters is blocked.
- [ ] Edit pre-fills the dialog; saving shows `Project updated` (consistent with 05 §8) and the table updates.
- [ ] Archive asks for confirmation; confirming shows `Project archived`; the project disappears from the "Active" list. Unarchive reverses it. Cancel does nothing.
- [ ] While a mutation is pending, its buttons are disabled with a spinner; a failed mutation keeps the dialog open and shows an error toast or field error.
- [ ] Editing an archived project (API `409` "Project is archived") shows that message instead of a silent failure.
- [ ] Loading shows skeleton rows; a forced network failure shows `ErrorState` and **Try again** refetches.
- [ ] At 375 px the page does not scroll sideways (the table scrolls inside its container).
- [ ] Screenshots of every new or changed screen (desktop and 375 px, including loading/empty/error states where relevant) are attached to the PR.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #32`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `frontend/src/features/projects/api.ts`, `hooks.ts`, `schemas.ts`, `types.ts`
- Create `frontend/src/features/projects/components/ProjectsPage.tsx`, `ProjectsTable.tsx`, `ProjectFormDialog.tsx`
- Modify `frontend/src/app/(app)/projects/page.tsx` (stub from #27): render `ProjectsPage`
- Import (do not edit) `formatDate` from `frontend/src/lib/format.ts`, which #33 (Intern B) creates. If it is not merged yet when you need it, ask Intern B to merge that small file first.
Do not touch: `features/projects/use-project.ts`, `project-api.ts` and `app/(app)/projects/[projectId]/` (#33), `features/tasks/*` (#33, #34), `components/shared/*` (#28, #29).

## Out of scope
- Project details page and task table (issue #33).
- Optimistic updates and query-key refactor (issues #38-#40).
- Hard-deleting projects (optional issue #52).
- Hiding controls is a convenience; the API already enforces ADMIN-only (403), so do not try to re-implement security in the browser.
