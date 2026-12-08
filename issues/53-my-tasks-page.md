---
id: 53
title: "feat: \"My tasks\" page"
day: 10
priority: P2
type: frontend
labels: [P2, frontend, day-10, api-change]
milestone: "Week 2 – Frontend and Integration"
assignee: unassigned
reviewer: the intern who did not pick it up
hours: 4
depends_on: [46]
stories: [US-X5]
branch: feature/53-my-tasks-page
pr_title: "feat: \"My tasks\" page"
---

## Description
**Only start this issue with mentor permission.** Today a person can only see tasks by opening each project. A **My tasks** page lists every task assigned to the logged-in user across all projects, so people can answer "what should I work on?" in one place. It needs a new backend endpoint (a contract change) and a new frontend page that reuses the table and filter pieces you already built. Story: US-X5 in [01 - Requirements](../docs/01-requirements.md#27-optional-stories--could).

## Business context
Team members mostly want to know "what is on my plate today?". Today they must open every project to find out. One page that lists everything assigned to them saves time and makes TeamDesk feel like a real work tool.

## Technical requirements
1. **Contract first** (label `api-change`): add `GET /tasks` to the endpoints table in [04-api-contract.md](../docs/04-api-contract.md#4-endpoints) and `openapi.yaml`, with the next free endpoint number (do not renumber others). Query: `assignee=me` (the only accepted value for now), plus the same optional filters as contract endpoint 13: `status`, `priority`, `q`, `sortBy`, `order`, `page`, `limit`. Response: `Paginated<TaskDto>` (each task already carries its `project`). Agree on the details with the mentor.
2. **Backend:** a new route in the tasks module. It must be scoped to the caller's organization and to the caller's own tasks (derived from the logged-in user, never from a client-supplied user id). Reuse the query DTO pieces and the "build the `where` clause" logic from issue #17 instead of copying them. Any other `assignee` value -> `400`. Decide with the mentor whether tasks in archived projects are included (recommended: yes, they stay visible but read-only).
3. **Frontend:** new route `/my-tasks` and a sidebar item **My tasks** (update the sitemap and sidebar description in [05 - UI/UX](../docs/05-ui-ux-design.md#2-sitemap-and-routes)). Reuse `DataTable`, `Pagination`, `SearchInput`, `StatusBadge`, `PriorityBadge` and the filter components. Add a **Project** column that links to `/projects/[projectId]`.
4. Filters, search and page live in the URL (same behaviour as the project task table); changing a filter resets to page 1.
5. Add a `tasks.mine(filters)` entry to `lib/query-keys.ts`, a `useMyTasks` hook, and make every task mutation in the invalidation matrix also refresh it ([doc 02 section 4.5](../docs/02-architecture.md#45-cache-invalidation-matrix-what-a-mutation-must-refresh)).
6. All four states: skeleton rows, error with retry, empty state "No tasks assigned to you" (and "No tasks match your filters" with **Clear filters** when filters are active), and the populated table.

## References
- [04 - API contract: tasks endpoints](../docs/04-api-contract.md#45-tasks) (see contract endpoint 13 for the filter rules)
- [04 - API contract: pagination](../docs/04-api-contract.md#14-pagination-all-list-endpoints) and [contract change process](../docs/04-api-contract.md#5-contract-change-process)
- [02 - Architecture: query keys and invalidation matrix](../docs/02-architecture.md#44-query-keys-libquery-keysts)
- [05 - UI/UX: screens (project task table)](../docs/05-ui-ux-design.md#5-screens)
- [01 - Requirements: US-T1 and US-T7 (list, filter, search)](../docs/01-requirements.md#24-tasks)

## Implementation hints
- Prefer one shared place that builds the Prisma `where` object for both endpoints; two copies will drift apart (see "no duplicated business logic" in [07 - Code quality](../docs/07-code-quality-standards.md#1-principles)).
- Route conflict check: `GET /tasks` and `GET /tasks/:id` can live together in Nest because the paths differ, but make sure the existing `:id` route still returns `400` for a non-UUID.
- Think about the query-key shape: it should include the filters object so each filter combination is cached separately.
- If the table from issue #33 hard-codes the "no Project column" assumption, make the column list a prop instead of duplicating the table.
- Pitfall: the user id must come from `@CurrentUser()`, not from the query string. That is what makes `assignee=me` safe.

## Acceptance criteria
- [ ] The contract, `openapi.yaml` and Swagger describe `GET /tasks` consistently.
- [ ] `GET /tasks?assignee=me` returns only tasks where the assignee is the caller, from all projects in the caller's organization, in the standard `{ data, meta }` shape.
- [ ] Logged in as `mike@acme.test`, the result contains no task assigned to someone else and no task from Globex. Repeat as `bob@globex.test`: only Globex data appears.
- [ ] `GET /tasks` without `assignee`, or with `assignee=<someone else>`, returns `400`; an invalid `status` value returns `400`, not `500`.
- [ ] Filters `status`, `priority`, `q` and sorting work as in contract endpoint 13, and `limit` above 50 is rejected.
- [ ] The sidebar shows **My tasks** with an active state on `/my-tasks`, and the page works with keyboard only.
- [ ] Filter/search/page survive a browser refresh and the Back button; changing a filter resets to page 1; search is debounced.
- [ ] Changing a task's status from the project page makes the My tasks list update without a manual refresh (invalidation works).
- [ ] Empty, loading and error states are all visible and tested by hand (screenshots in the PR); the page has no horizontal page scroll at 375 px.
- [ ] Screenshots of every new or changed screen (desktop and 375 px, including loading/empty/error states where relevant) are attached to the PR.
- [ ] PR description lists the exact requests (Swagger or curl) a reviewer can run to verify, with expected responses.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #53`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Modify `docs/04-api-contract.md`, `docs/openapi.yaml` and `docs/05-ui-ux-design.md` (contract and sitemap first, same PR).
- Create `backend/src/modules/tasks/dto/list-my-tasks-query.dto.ts` (extend or reuse the query DTO from #17) and add the route either in a new `my-tasks.controller.ts` next to `tasks.controller.ts` or as one small method there; the service method reuses the shared `where` builder from #17 (export it if needed; do not copy it).
- Create `frontend/src/app/(app)/my-tasks/page.tsx`, `frontend/src/features/tasks/use-my-tasks.ts` and `frontend/src/features/tasks/components/MyTasksTable.tsx` (reuse `DataTable`; make the Project column a prop rather than copying the table from #33).
- Modify `frontend/src/components/layout/Sidebar.tsx` (add the item), `frontend/src/lib/query-keys.ts` (append `tasks.mine`) and `frontend/src/features/tasks/use-task-mutations.ts` (append the extra invalidation). These belong to #27, #38 and #34; all merged by now, so pull `develop` first and keep each edit to a few lines.

Do not touch: the project task table behaviour and `use-project-tasks` style hooks except as described; other optional issues.

## Out of scope
- "Assigned to me" widgets on the dashboard (it already has the number).
- Showing tasks you created, or tasks assigned to other users.
- Drag-and-drop, grouping by project or saving filter presets.
- Editing tasks inline beyond what the shared table already offers.
