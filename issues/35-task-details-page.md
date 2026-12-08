---
id: 35
title: "feat(tasks): task details page"
day: 8
priority: P0
type: frontend
labels: [P0, frontend, day-8]
milestone: "Week 2 – Frontend and Integration"
assignee: B
reviewer: A
hours: 2.5
depends_on: [33]
stories: [US-TD1]
branch: feature/35-task-details-page
pr_title: "feat(tasks): task details page"
---

## Description
Build the task details page at `/tasks/[taskId]`, opened by clicking a task title in the project table. It shows everything about one task and reads contract endpoint 15 (`GET /tasks/:id`). Edit and Delete reuse the dialog and permission helper from issue #34 (contract endpoints 16 and 18). Comments are added underneath by issue #37, so leave a clear spot for them. The wireframe is in [05 §5.7](../docs/05-ui-ux-design.md#57-task-details-taskstaskid).

## Business context
The table shows a task in one line; the details page is where people read the full description, see who owns it and when it is due, and later discuss it. A task link that opens a clear, correct page is what lets teams share work in chat or email. Without it, the table cannot show anything beyond the title.

## Technical requirements
1. Route `app/(app)/tasks/[taskId]/page.tsx` (thin), composing components from `features/tasks/components/` (`TaskDetails.tsx`, `TaskDetailsPanel.tsx`).
2. Create `features/tasks/use-task.ts` with `useTask(id)` using contract endpoint 15, and append `getTask` to `features/tasks/api.ts` (yours, created in #33). The `Task` type already exists from #33; do not redefine it.
3. Layout: header with a back link ("<- Project name" linking to `/projects/[projectId]`), the task title, and **Edit** / **Delete** actions. Below, two columns on screens >= 1024 px: left = description, right = details panel (Status, Priority, Assignee, Due date, Created by + date, Updated relative time). Single column below 1024 px with the details panel first.
4. Description missing -> muted text "No description".
5. Status is shown as a **read-only `StatusBadge`** for now (it becomes an interactive select in issue #40). Priority uses `PriorityBadge`.
6. Edit opens the `TaskFormDialog` from #34 in edit mode; Delete uses `ConfirmDialog` and `useDeleteTask` from #34's `use-task-mutations.ts`, then navigates back to the project page and shows toast `Task deleted`. Visibility of both actions comes from `features/tasks/permissions.ts` (#34): do not duplicate the rule.
7. Archived project: `TaskDto` only has `project.id` and `project.name`, so load the project with `useProject(task.project.id)` (contract endpoint 9, `features/projects/use-project.ts` from #33) and check `status`. If ARCHIVED, show a short note ("This project is archived and read-only") and hide Edit/Delete.
8. States: skeleton, error with retry, and a dedicated "Task not found" view for an `ApiError` with status 404.
9. Reserve a clearly commented placeholder section "Comments" at the bottom for #37 (a heading is enough; no fake data).

## References
- **Visual reference:** open the [clickable prototype](../docs/prototype/index.html) and read the [design system and interaction spec](../docs/10-design-system-and-prototype.md) (match spacing, states and behaviour).
- [05 §5.7 Task details](../docs/05-ui-ux-design.md#57-task-details-taskstaskid), [§9 Responsive](../docs/05-ui-ux-design.md#9-responsive-behaviour)
- [04 contract endpoint 15](../docs/04-api-contract.md#4-endpoints) and `TaskDto` in [§3](../docs/04-api-contract.md#3-shared-schemas)
- [02 §4.1 Principles](../docs/02-architecture.md#41-principles)
- [01 §4 Roles and permissions](../docs/01-requirements.md#4-roles-and-permissions)

## Implementation hints
- **Don't copy-paste the dialog.** If #34 is not merged yet when you start, build the page layout first and plug Edit/Delete in once it lands; this is normal parallel work.
- **Which 404?** The API returns `404` both for a missing task and for a task in another organization (it should not reveal it exists). The UI treats both the same: "Task not found".
- Check `error instanceof ApiError && error.status === 404` to choose the view; other errors go to `ErrorState`.
- Use `formatDate` and `formatRelativeTime` from `lib/format.ts` (you created them in #33) so the formats stay identical to the table.
- After delete, call `router.replace` to the project page so Back does not return to a missing task.

## Acceptance criteria
- [ ] Opening a task from the project table shows its title, status, priority, assignee (or "Unassigned"), due date formatted like `Mar 20, 2026` (or a dash), created by + date, and relative updated time with the exact timestamp in a `title` tooltip.
- [ ] A task without a description shows "No description" in muted text.
- [ ] The back link goes to the task's own project page.
- [ ] At >= 1024 px there are two columns; at 375 px there is one column with the details panel above the description and no sideways page scroll.
- [ ] Opening `/tasks/<random valid uuid>` shows the "Task not found" view (API `404`) with a link back to the dashboard or projects; no crash and no infinite spinner.
- [ ] Opening a Globex task id as an Acme user also shows "Task not found" (organization isolation, API returns `404` not `403`).
- [ ] A malformed id such as `/tasks/abc` is handled (API `400`) with an error view, not a blank page.
- [ ] As `mike@acme.test` on a task he did not create, Edit and Delete are hidden; on his own task, both are shown; as ADMIN both are always shown.
- [ ] Edit opens the dialog from #34 pre-filled; after saving the page shows the new values without a manual refresh and the project table (go Back) is also up to date.
- [ ] Delete asks for confirmation, then redirects to the project page and the task is gone from the list.
- [ ] For a task in the archived project "Legacy Migration" the archived note is shown and Edit/Delete are not.
- [ ] Skeleton shows while loading; a failed fetch shows `ErrorState` with a working **Try again**.
- [ ] Screenshots of every new or changed screen (desktop and 375 px, including loading/empty/error states where relevant) are attached to the PR.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #35`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `frontend/src/app/(app)/tasks/[taskId]/page.tsx`
- Create `frontend/src/features/tasks/use-task.ts`
- Create `frontend/src/features/tasks/components/TaskDetails.tsx`, `TaskDetailsPanel.tsx` (and `TaskNotFound.tsx` if you like)
- Modify `frontend/src/features/tasks/api.ts` (yours from #33): append `getTask` only.
- Import (do not edit) `TaskFormDialog`, `permissions.ts` and `use-task-mutations.ts` from #34; wire Edit/Delete only after #34 is merged.
- Later: #37 (also you) replaces the Comments placeholder in `TaskDetails.tsx`; #40 (Intern A) swaps the status badge in `TaskDetailsPanel.tsx` for `StatusSelect` after this PR is merged.
Do not touch: `features/tasks/components/TaskTable.tsx` (#33/#34), `features/tasks/schemas.ts`, `permissions.ts`, `mutations-api.ts` (#34), `features/comments/*` (#37).

## Out of scope
- Interactive status select with optimistic update (issue #40).
- Comments list and form (issue #37).
- Overdue indicator (issue #45) and the global 404/403 handling polish (issue #45).
- Creating a second task dialog: reuse the one from #34.
