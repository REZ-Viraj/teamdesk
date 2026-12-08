---
id: 34
title: "feat(tasks): create and edit task dialog"
day: 8
priority: P0
type: frontend
labels: [P0, frontend, day-8]
milestone: "Week 2 – Frontend and Integration"
assignee: A
reviewer: B
hours: 2.5
depends_on: [33]
stories: [US-T2, US-T3, US-T5]
branch: feature/34-create-and-edit-task-dialog
pr_title: "feat(tasks): create and edit task dialog"
---

## Description
Add the `TaskFormDialog` (one component for create and edit) and a row actions menu to the task table from #33. It uses contract endpoint 14 (create), endpoint 16 (edit), endpoint 18 (delete) and endpoint 22 (list users for the assignee select). The backend rules for who may edit or delete are in [01 §4](../docs/01-requirements.md#4-roles-and-permissions) and were implemented in issue #24; your job is to **mirror them in the UI** so users do not see buttons that will fail. Layout: [05 §5.6](../docs/05-ui-ux-design.md#56-create--edit-task-dialog).

## Business context
Tasks are the heart of the product: if people cannot create, edit and assign tasks quickly, TeamDesk is just a list. Showing only the actions a person is allowed to use avoids "Forbidden" errors and keeps the interface honest. The same dialog is reused by the task details page (#35), so quality here pays off twice.

## Technical requirements
1. `features/tasks/schemas.ts`: Zod `taskFormSchema` that mirrors contract endpoint 14 (title 2-120, description up to 2000, status, priority, optional due date as `YYYY-MM-DD`, optional assignee id).
2. `features/tasks/components/TaskFormDialog.tsx` with `mode: 'create' | 'edit'`. Edit pre-fills the fields. Uses React Hook Form + `zodResolver` and the `FormField` helper from #29. Defaults for create: status `TODO`, priority `MEDIUM`, assignee Unassigned.
3. Assignee select options come from `useUsers` (`limit=50`, `isActive=true`) in `features/users/use-users.ts`, created by #33. Do not write a second users hook. Add an "Unassigned" option.
4. Create `features/tasks/mutations-api.ts` (create, update, delete calls) and `features/tasks/use-task-mutations.ts` with `useCreateTask(projectId)`, `useUpdateTask`, `useDeleteTask`. Optional fields that the user clears are sent as `null` (not `""`). On success invalidate the keys listed in [02 §4.5](../docs/02-architecture.md#45-cache-invalidation-matrix-what-a-mutation-must-refresh).
5. `features/tasks/permissions.ts` with a pure function `canEditTask(user, task)` (and `canDeleteTask`) that mirrors the backend rules. This is the **single place** for these rules in the frontend; components must not repeat the logic. #35 and #40 import it.
6. In the table from #33 add a "+ New task" button (hidden when the project is archived) and a row `⋯` menu (`TaskRowActions.tsx`) with **Edit** and **Delete** shown according to `canEditTask`/`canDeleteTask`. Delete uses `ConfirmDialog`.
7. Map API errors: `400 details` go to the matching fields, `422` goes under the Assignee field; other errors use `notifyError`.

## References
- **Visual reference:** open the [clickable prototype](../docs/prototype/index.html) and read the [design system and interaction spec](../docs/10-design-system-and-prototype.md) (match spacing, states and behaviour).
- [05 §5.6 Create / edit task dialog](../docs/05-ui-ux-design.md#56-create--edit-task-dialog), [§7 Forms](../docs/05-ui-ux-design.md#7-forms), [§8 Toast copy](../docs/05-ui-ux-design.md#8-toast-copy-consistency)
- [04 contract endpoints 14, 16, 18, 22](../docs/04-api-contract.md#4-endpoints)
- [01 §4 Roles and permissions](../docs/01-requirements.md#4-roles-and-permissions) and stories US-T2, US-T3, US-T5 in [01](../docs/01-requirements.md)
- [02 §4.5 Invalidation matrix](../docs/02-architecture.md#45-cache-invalidation-matrix-what-a-mutation-must-refresh)

## Implementation hints
- **Why mirror permissions in the UI at all?** Hiding impossible actions is good UX, but it is *not* security. The API (issue #24) still answers `403` if someone bypasses the UI. Keep the two in sync by reading the same matrix.
- **`null` vs empty:** HTML inputs give `""`. Convert `""` to `null` right before sending for optional fields, ideally in one small mapper function rather than in each field.
- **Date input:** `<input type="date">` already yields `YYYY-MM-DD`, which is what the API expects. Do not convert it through `new Date()`; timezones will shift the day.
- **Edit sends what?** PATCH accepts a partial body; sending the full object is acceptable, as long as the unchanged values are valid.
- Reset the form each time the dialog opens, otherwise the old values reappear (RHF `reset` in an effect or a `key` prop).

## Acceptance criteria
- [ ] "+ New task" opens a dialog with Title, Description, Status, Priority, Assignee, Due date; Escape and Cancel close it without saving.
- [ ] Submitting with a 1-character title shows a validation message under Title and sends no request; a 121-character title is also blocked.
- [ ] Creating a valid task shows toast `Task created`, closes the dialog, and the new task appears in the table; the project's task count (Projects list) and the dashboard numbers also refresh.
- [ ] The Assignee select lists only active members of the user's own organization plus "Unassigned" (Acme user never sees `bob@globex.test`).
- [ ] If the API replies `422` "Assignee must be an active member of your organization", the message appears under the Assignee field and the dialog stays open.
- [ ] If the API replies `400` with `details`, each message appears under its field; the dialog stays open.
- [ ] Edit opens pre-filled with the task's current values; changing the title and saving shows `Task updated` and the row updates.
- [ ] Clearing the due date or choosing "Unassigned" in edit sends `null` for those fields (check the request payload in the Network tab) and the table shows a dash.
- [ ] Logged in as `mike@acme.test` (MEMBER), on a task created by someone else, the Edit and Delete menu items are **not shown**; on a task Mike created they are shown. An ADMIN sees them on all tasks.
- [ ] Delete asks for confirmation; confirming shows `Task deleted` and removes the row; if it was the last row on a page > 1 the user is not left looking at an empty page (go back one page or refetch sensibly).
- [ ] For an archived project the "+ New task", Edit and Delete controls are hidden or disabled; a forced API call would return `409` "Project is archived".
- [ ] Submit and confirm buttons are disabled with a spinner while pending; double clicking creates only one task.
- [ ] `canEditTask` is the only place with the creator/admin rule, and it is a pure function (no hooks inside).
- [ ] Screenshots of every new or changed screen (desktop and 375 px, including loading/empty/error states where relevant) are attached to the PR.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #34`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `frontend/src/features/tasks/components/TaskFormDialog.tsx` and `TaskRowActions.tsx`
- Create `frontend/src/features/tasks/schemas.ts`, `permissions.ts`, `mutations-api.ts`, `use-task-mutations.ts`
- Modify `frontend/src/features/tasks/components/TaskTable.tsx` (created in #33 by Intern B): add the "+ New task" button and mount `TaskRowActions`. Start only after #33 is merged and keep the edit small; tell Intern B in the PR.
- Import (do not edit) `useUsers` from `features/users/use-users.ts` (#33).
- Later: #35 (Intern B) imports your dialog and `permissions.ts`; #40 (you) appends `canChangeStatus` to `permissions.ts`.
Do not touch: `features/tasks/hooks.ts`, `api.ts`, `types.ts` (#33), `features/tasks/use-task.ts` and `TaskDetails*.tsx` (#35), `features/comments/*` (#37).

## Out of scope
- Inline status change in the table (issue #40) - the Status field in the dialog is enough here.
- Task details page (issue #35), which will reuse this dialog.
- Overdue styling (issue #45) and optimistic updates.
