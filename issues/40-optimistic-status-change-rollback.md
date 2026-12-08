---
id: 40
title: "feat(tasks): optimistic status change with rollback"
day: 8
priority: P0
type: frontend
labels: [P0, frontend, day-8]
milestone: "Week 2 – Frontend and Integration"
assignee: A
reviewer: B
hours: 3
depends_on: [38, 33]
stories: [US-T6]
branch: feature/40-optimistic-status-change-rollback
pr_title: "feat(tasks): optimistic status change with rollback"
---

## Description
Turn the read-only status badge into an interactive `StatusSelect` with an **optimistic update**: the UI shows the new status immediately, *before* the server answers, and rolls back if the server says no. It uses contract endpoint 17 (`PATCH /tasks/:id/status`), which only ADMINs, the task creator or the assignee may call (otherwise `403`). The pattern is described in [02 §4.5](../docs/02-architecture.md#45-cache-invalidation-matrix-what-a-mutation-must-refresh) ("Change status ... optimistic update first") and [05 §5.5](../docs/05-ui-ux-design.md#55-project-details-projectsprojectid).

## Business context
Changing a task's status is the most frequent action in a task tool, so it has to feel instant. A control that waits for the network on every click makes the whole app feel sluggish. It also has to be honest: if the server refuses, the user must see the old value come back and know why.

## Technical requirements
1. Start only after #38 (query-key factory), #33 (task table), #34 (`permissions.ts`) and #35 (task details) are merged.
2. Create `features/tasks/components/StatusSelect.tsx`: a small inline select (shadcn `Select`) showing the four statuses with `StatusBadge` styling. Props: current status, `onChange`, `disabled`.
3. Create `features/tasks/use-change-task-status.ts` with `useChangeTaskStatus()` and the full mutation lifecycle (API call `changeTaskStatus` goes into your `features/tasks/mutations-api.ts`):
   - `onMutate`: cancel in-flight queries for the affected keys, **snapshot** the previous cache values, and write the new status into **both** caches: every cached task list that contains the task and the task detail cache.
   - `onError`: restore the snapshot and show the toast `Couldn't update status. Reverted.`
   - `onSettled`: invalidate the task detail, the task list of the project and the dashboard (per matrix) so the final truth comes from the server. Use `queryKeys` from #38.
4. Use `StatusSelect` in the task table (#33) and in the details panel of the task page (#35).
5. Permission-aware: the select is **disabled** (or replaced by the read-only badge) when the user is not allowed to change the status. Append `canChangeStatus(user, task)` to `features/tasks/permissions.ts` (ADMIN, creator or assignee). It is also disabled when the project is archived.
6. Document your approach for the "list cache" in the PR: how do you find the task in all cached list pages (hint: `queryClient.getQueriesData`/`setQueriesData` with a key prefix from the factory)?

## References
- **Visual reference:** open the [clickable prototype](../docs/prototype/index.html) and read the [design system and interaction spec](../docs/10-design-system-and-prototype.md) (match spacing, states and behaviour).
- [02 §4.4 Query keys](../docs/02-architecture.md#44-query-keys-libquery-keysts) and [§4.5 Invalidation matrix](../docs/02-architecture.md#45-cache-invalidation-matrix-what-a-mutation-must-refresh)
- [04 contract endpoint 17](../docs/04-api-contract.md#4-endpoints)
- [01 §4 Roles and permissions](../docs/01-requirements.md#4-roles-and-permissions) and story US-T6 in [01](../docs/01-requirements.md)
- [05 §8 Toast copy](../docs/05-ui-ux-design.md#8-toast-copy-consistency)
- TanStack Query docs: "Optimistic Updates"

## Implementation hints
- **The recipe has 4 steps:** (1) cancel running queries so they don't overwrite your guess, (2) save the old data, (3) write the guess, (4) on error put the old data back; and always refetch at the end (`onSettled`) so the screen converges to the server truth.
- **Return the snapshot from `onMutate`:** whatever you return becomes `context` in `onError`, which is how you get the old values back.
- **Many list caches:** the same task may sit in several cached lists (different filters/pages). Updating all of them with a prefix-based helper is simpler than guessing which one is visible.
- **Filtered lists:** if a list is filtered by `status=TODO` and you change a task to DONE, it should leave that list after the refetch. That is expected and fine.
- **Why `canChangeStatus` lives in `permissions.ts`:** the UI rule must be written once ([07 §5](../docs/07-code-quality-standards.md#5-frontend-rules) rule 7). Do not copy the creator/assignee check into the select component.

## Acceptance criteria
- [ ] In the task table, choosing a different status updates the badge **immediately** (before the network response; verify by throttling to "Slow 3G" in DevTools).
- [ ] The same change shows on the task details page, and vice versa (change on details, go back: the table row already shows the new status).
- [ ] The request is `PATCH /tasks/:id/status` with body `{ "status": "<NEW>" }` and the server replies `200`; afterwards the screen shows the server's data (including the updated "Updated" time) and the dashboard numbers refresh.
- [ ] As `mike@acme.test` on a task that Mike neither created nor is assigned to, the status control is disabled / read-only.
- [ ] Forced failure: with the select enabled in the UI but the request failing (for example block it with DevTools "Request blocking", or stop the backend), the badge **returns to the old value** and the toast `Couldn't update status. Reverted.` appears. Record how you simulated it in the PR.
- [ ] After a rollback the list and the detail cache both show the old status (no half-updated state).
- [ ] Changing the status quickly twice does not leave the UI on a wrong value (previous request is cancelled/handled and the final state matches the server).
- [ ] For a task in an archived project the status control is disabled (API would reply `409`).
- [ ] The status control has an accessible name (for example `aria-label="Change status"`), works with keyboard (open with Enter/Space, choose with arrows), and the new status is shown by **text**, not only colour.
- [ ] While a request for that task is pending the select does not allow double submission of the same change.
- [ ] No `any`: snapshots are typed with the `Paginated<Task>` and `Task` types.
- [ ] Screenshots of every new or changed screen (desktop and 375 px, including loading/empty/error states where relevant) are attached to the PR.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #40`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `frontend/src/features/tasks/components/StatusSelect.tsx`
- Create `frontend/src/features/tasks/use-change-task-status.ts`
- Modify `frontend/src/features/tasks/mutations-api.ts` and `permissions.ts` (yours from #34): append `changeTaskStatus` and `canChangeStatus`.
- Modify `frontend/src/features/tasks/components/TaskTable.tsx` (#33) and `TaskDetailsPanel.tsx` (#35), both owned by Intern B: swap the read-only badge for `StatusSelect` with a very small edit, after both files are merged. Mention it in the PR so Intern B reviews those lines.
- Import (do not edit) `lib/query-keys.ts` from #38.
Do not touch: `features/tasks/hooks.ts`, `use-task.ts` (#33, #35), `features/comments/*` (#37, #41), backend permission rules (#24).

## Out of scope
- Optimistic updates for create, delete, edit or comments (optional issue #41 does comments; others stay non-optimistic).
- Drag-and-drop Kanban boards.
- Changing backend permission rules (issue #24 already did).
- Retrying failed requests automatically.
