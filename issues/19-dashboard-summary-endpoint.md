---
id: 19
title: "feat(backend): dashboard summary endpoint"
day: 4
priority: P1
type: backend
labels: [P1, backend, day-4]
milestone: "Week 1 – Backend and Architecture"
assignee: B
reviewer: A
hours: 2.5
depends_on: [14]
stories: [US-D1]
branch: feature/19-dashboard-summary-endpoint
pr_title: "feat(backend): dashboard summary endpoint"
---

## Description
The first screen after login shows a summary: how many projects and tasks exist, how the tasks are spread over the four statuses, and the five most recently updated tasks. This issue builds that read-only endpoint: contract endpoint 6, `GET /dashboard`. It is a nice place to practise database aggregation: counting in the database instead of loading every row into memory. See [the API contract](../docs/04-api-contract.md#43-dashboard).

## Business context
The dashboard is the first screen after login: it tells people in a few seconds how much work exists, what is open and what changed recently. Without this endpoint the home page (#42) would be empty.

## Technical requirements
1. Create `DashboardModule`, `DashboardController`, `DashboardService` in `backend/src/modules/dashboard/`. The module is read-only and only uses `PrismaService` (no dependency on other services, see the architecture doc).
2. `GET /api/v1/dashboard` returns:
   - `totals.projects`: number of **non-archived** projects in the caller's organization
   - `totals.tasks`: number of tasks in those projects
   - `totals.openTasks`: tasks whose status is not `DONE`
   - `totals.assignedToMe`: open tasks (status not `DONE`) assigned to the caller
   - `tasksByStatus`: an object with **all four keys** `TODO`, `IN_PROGRESS`, `IN_REVIEW`, `DONE`, using `0` when there are none
   - `recentTasks`: up to 5 `TaskDto` objects ordered by `updatedAt` descending
3. Only projects with status `ACTIVE` in the caller's organization count, everywhere (totals, grouping and recent tasks).
4. Use `count` and `groupBy`. **Never** `findMany()` all tasks and count in JavaScript.
5. Run the independent queries together with `Promise.all`.
6. `recentTasks` items include `project {id,name}`, `assignee` and `createdBy`. The dashboard reads through Prisma only and does **not** import `TasksService` (it is independent of the tasks CRUD logic). Use the shared `TaskDto` mapper from #16 (`task.mapper.ts`, a plain function) if it is already merged; otherwise write a minimal local mapper and replace it before your PR is merged.
7. Define typed response classes for Swagger (`DashboardResponseDto` with nested types) and add Swagger decorators.
8. Register `DashboardModule` in `AppModule`.

## References
- [API contract: dashboard endpoint (contract endpoint 6)](../docs/04-api-contract.md#43-dashboard)
- [Architecture: module dependency rules](../docs/02-architecture.md#32-module-dependency-rules)
- [UI design: dashboard screen](../docs/05-ui-ux-design.md#53-dashboard-dashboard) (to see how the numbers are used)
- [Code quality: backend rules (no N+1, Promise.all)](../docs/07-code-quality-standards.md#4-backend-rules)
- [Database design: seed data](../docs/03-database-design.md#8-seed-data-specification-issue-09) and SQL from #11

## Implementation hints
- **Aggregation in the database:** `prisma.task.groupBy({ by: ['status'], _count: { _all: true }, where: ... })` returns one row per status that **exists**. Statuses with no tasks are missing from the result, so you need to start from an object with four zeros and fill it in. Think about why a missing key would break the frontend bar list.
- **Filtering through a relation:** tasks have no `organizationId`. They are reached through `project`. A `where` such as `{ project: { organizationId, status: 'ACTIVE' } }` works in `count`, `groupBy` and `findMany`, so write that condition once and reuse it.
- **`assignedToMe`:** the contract only gives an example. This issue defines it as "open tasks assigned to me", which is also how the user details page counts (`openTaskCount`). If you disagree or the mentor decides otherwise, note it in the PR and keep the Swagger description honest.
- **TaskDto mapper:** this endpoint does not need to wait for #16. If the shared mapper is already in `develop`, import it; if not, keep a small local one for now and remove it before merging so the codebase ends up with one mapper.
- Total tasks can come from summing the grouped counts, which saves one query. Decide, and keep it consistent.
- To check performance, set Prisma's `log: ['query']` temporarily in `PrismaService` while testing, but do **not** commit it.

## Acceptance criteria
- [ ] `GET /api/v1/dashboard` as Alice (`admin@acme.test`) returns `200` with keys `totals`, `tasksByStatus`, `recentTasks`.
- [ ] `totals.projects` is `3` for Acme (the archived "Legacy Migration" is not counted).
- [ ] The four values in `tasksByStatus` add up to `totals.tasks`, and `totals.openTasks` equals `totals.tasks - tasksByStatus.DONE`.
- [ ] Every number in the response equals the result of a SQL query you run in `psql` against the seeded data (put the queries and results in the PR).
- [ ] Tasks that belong to the archived project are **not** counted: move a task into "Legacy Migration" via SQL or Prisma Studio, check totals drop, then revert (or compare to SQL).
- [ ] `tasksByStatus` always contains all four keys: in an organization or project set where a status has no tasks, the key is present with value `0`.
- [ ] `recentTasks` has at most 5 items, ordered by `updatedAt` descending (verify by changing a task's `updatedAt` in Prisma Studio, or with `PATCH /tasks/:id` if #16 is merged, and seeing it jump to the top).
- [ ] Every item in `recentTasks` has the full `TaskDto` shape (`project`, `assignee` which may be `null`, `createdBy`, `dueDate` as `YYYY-MM-DD` or `null`).
- [ ] `totals.assignedToMe` differs between users (Alice vs Mike) and matches a SQL count of that user's tasks with status other than `DONE` in active projects.
- [ ] As Bob (`bob@globex.test`) the response only reflects Globex data: `totals.projects` is `1` and no Acme task appears in `recentTasks`.
- [ ] For an organization with no active projects or tasks, every number is `0`, `tasksByStatus` has four zero keys and `recentTasks` is `[]` (create such an organization in Prisma Studio and use its user via the dev header).
- [ ] With Prisma query logging on, the endpoint runs a small, fixed number of queries (no growth with the number of tasks).
- [ ] The service does not call `findMany` without a `take` limit on tasks, and contains no loop with `await` inside.
- [ ] The endpoint is documented in Swagger with a typed `200` response.
- [ ] PR description lists the exact requests (Swagger or curl) a reviewer can run to verify, with expected responses.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #19`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
Create:
- `backend/src/modules/dashboard/dashboard.module.ts`, `dashboard.controller.ts`, `dashboard.service.ts`
- `backend/src/modules/dashboard/dto/dashboard-response.dto.ts` (typed response with nested types)
- Optional: `backend/src/modules/dashboard/dashboard.mapper.ts` (only if the shared `TaskDto` mapper from #16 is not merged yet)

Modify:
- `backend/src/app.module.ts`: add one import line for `DashboardModule` (shared file: edit only that line; rebase and keep other lines).

Do not touch: `modules/tasks/` (#16, #17), `modules/comments/` (#18). The dashboard reads through Prisma and does not depend on `TasksService`; at most it imports the plain mapper function from `modules/tasks/task.mapper.ts` once #16 is merged.

## Out of scope
- The dashboard UI (Day 8, #42).
- Caching, charts, date ranges or per-project breakdowns.
- Role checks: every member sees the dashboard of their own organization.
