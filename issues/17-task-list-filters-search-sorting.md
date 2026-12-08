---
id: 17
title: "feat(backend): task list with filters, search, sorting and pagination"
day: 4
priority: P0
type: backend
labels: [P0, backend, day-4]
milestone: "Week 1 – Backend and Architecture"
assignee: A
reviewer: B
hours: 2.5
depends_on: [16]
stories: [US-T1, US-T7]
branch: feature/17-task-list-filters-search-sorting
pr_title: "feat(backend): task list with filters, search, sorting and pagination"
---

## Description
The project page shows a table of tasks that users can filter, search, sort and page through. This issue builds the endpoint behind that table: contract endpoint 13, `GET /projects/:projectId/tasks`. (Careful with numbers: "contract endpoint 13" is a row in the API contract; "#13" would be an issue.) You work in the same `tasks` module as #16 (same owner): start only after #16 is merged and reuse its `TaskDto` mapper. See [the API contract](../docs/04-api-contract.md#45-tasks).

## Business context
The project page is where the team scans its work. Without filters, search and sorting, the table becomes unusable as soon as a project has a few dozen tasks, and the project page (#33) cannot be built.

## Technical requirements
1. Add `ListTasksQueryDto` (it extends `PaginationQueryDto` from #13) with:
   - `status` (optional, `TaskStatus` enum), `priority` (optional, `TaskPriority` enum)
   - `assigneeId` (optional): either a UUID or the literal string `unassigned`
   - `q` (optional string, max 100 characters)
   - `sortBy` (optional): one of `createdAt`, `updatedAt`, `dueDate`, `priority`; default `updatedAt`
   - `order` (optional): `asc` or `desc`; default `desc`
2. Add `listTasks(projectId, query, authUser)` to `TasksService` and a `GET /projects/:projectId/tasks` handler to `TasksController`.
3. First check the project exists **in the caller's organization** (else `404` `"Project not found"`). Archived projects can still be listed.
4. Build the Prisma `where` object in one small private method (for example `buildTaskWhereClause`), so the filter logic can be read at a glance.
5. Run `count` and `findMany` together with `Promise.all`, then return `Paginated<TaskDto>` through the shared helper from #13.
6. Sorting rules: `priority` sorts by importance (LOW < MEDIUM < HIGH < URGENT); `dueDate` puts tasks **without** a due date last in both directions; always add a tie-breaker so pages never repeat or skip rows.
7. Return the same `TaskDto` shape as #16. Use the mapper created in #16 (`task.mapper.ts`); there must be **one** mapper in the codebase.
8. Swagger: document every query parameter, its allowed values and the response.

## References
- [API contract: contract endpoint 13 and query table](../docs/04-api-contract.md#45-tasks)
- [API contract: pagination](../docs/04-api-contract.md#14-pagination-all-list-endpoints) and [validation rules](../docs/04-api-contract.md#15-validation-rules-for-every-request)
- [Database design: task indexes](../docs/03-database-design.md#35-tasks)
- [Architecture: tenant scoping](../docs/02-architecture.md#36-tenant-scoping-pattern-the-rule-that-prevents-data-leaks)

## Implementation hints
- **Build on #16:** pull `develop` after #16 is merged, then add your handler and method next to the existing ones. Reuse the mapper and the project lookup instead of writing new ones.
- **Enum validation:** `@IsEnum(TaskStatus)` on the query DTO turns a bad value into a clean `400`. Without it Prisma throws an error that becomes a `500`. You can pass a custom `message` so the text reads `status must be one of: TODO, IN_PROGRESS, IN_REVIEW, DONE`, as in the contract example.
- **`assigneeId` is two things:** a UUID *or* a keyword. A single decorator will not do; look at `@ValidateIf` or a small custom check, and decide where the string `unassigned` is turned into `assigneeId: null` (hint: in the `where` builder, not in the controller).
- **Query strings are strings:** `page` and `limit` need `@Type(() => Number)`; that is already done in `PaginationQueryDto`.
- **Priority order** follows the order the enum values are declared in PostgreSQL. Check how you declared `TaskPriority` in your schema before trusting it. In Prisma, nulls-last looks like `orderBy: { dueDate: { sort: 'asc', nulls: 'last' } }`.
- **Stable pages:** if many rows share the same sort value (all `MEDIUM`), the database may return them in a different order each time. A second `orderBy` on `id` fixes that.
- Why `Promise.all`? The count and the page do not depend on each other, so they can run at the same time.

## Acceptance criteria
- [ ] `GET /projects/<Website Redesign id>/tasks` as Alice returns `200`, `meta.limit` 10, at least 12 tasks in total, `totalPages` 2, and exactly 10 items on page 1.
- [ ] `?page=2` returns the remaining items; `?page=99` returns `200` with `data: []` and the same `meta.total`.
- [ ] `?status=TODO` returns only `TODO` tasks and `meta.total` matches a SQL `count` for that project and status.
- [ ] `?priority=URGENT` and `?status=DONE&priority=HIGH` combine filters (logical AND).
- [ ] `?status=BANANA` returns `400` (not `500`) with a `details` entry for `status`; `?priority=urgent` (lowercase) also returns `400`.
- [ ] `?assigneeId=<Mike's id>` returns only Mike's tasks; `?assigneeId=unassigned` returns only tasks with no assignee; `?assigneeId=abc` returns `400`.
- [ ] `?q=login` matches titles containing "login" in any letter case; `?q=` followed by 101 characters returns `400`.
- [ ] `?sortBy=priority&order=desc` lists URGENT first and `order=asc` lists LOW first.
- [ ] `?sortBy=dueDate&order=asc` and `order=desc` both show tasks without a due date at the end.
- [ ] With no sort params, the newest `updatedAt` comes first.
- [ ] `?sortBy=title` and `?order=up` return `400`; `?limit=51`, `?limit=0`, `?page=0` return `400`; an unknown param like `?foo=1` returns `400`.
- [ ] The archived "Legacy Migration" project can be listed (`200`).
- [ ] A project of another organization or a random UUID returns `404` `"Project not found"`; Bob (Globex) asking for an Acme project gets `404`; a malformed id returns `400`.
- [ ] Paging through all pages with `limit=5` returns every task exactly once (no duplicates, nothing missing), including with `sortBy=dueDate`.
- [ ] Items have the exact `TaskDto` shape from the contract, including `project`, `assignee` (or `null`) and `createdBy`.
- [ ] `TaskDto` mapping exists in only one file, shared with #16; the `where` building is in a separate small method.
- [ ] PR description lists the exact requests (Swagger or curl) a reviewer can run to verify, with expected responses.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #17`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
Create:
- `backend/src/modules/tasks/dto/list-tasks-query.dto.ts` (extends `PaginationQueryDto`)
- Optional: `backend/src/modules/tasks/task-list.constants.ts` (allowed `sortBy` values and defaults)

Modify (start only after #16 is merged; you own both issues, so append only):
- `backend/src/modules/tasks/tasks.controller.ts`: add the `GET /projects/:projectId/tasks` handler
- `backend/src/modules/tasks/tasks.service.ts`: add `listTasks` and the private where-builder method

Do not touch: `task.mapper.ts` (created in #16, reuse it unchanged), `modules/comments/` (#18), `modules/dashboard/` (#19), `task-permissions.ts` (#24).

## Out of scope
- Creating, editing, deleting tasks (#16) and permission rules (#24).
- Searching in the description or across projects.
- Frontend filters (Day 7).
