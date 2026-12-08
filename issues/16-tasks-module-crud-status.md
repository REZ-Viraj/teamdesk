---
id: 16
title: "feat(backend): tasks module — create, read, update, status, delete"
day: 4
priority: P0
type: backend
labels: [P0, backend, day-4]
milestone: "Week 1 – Backend and Architecture"
assignee: A
reviewer: B
hours: 3.5
depends_on: [14]
stories: [US-T2, US-T3, US-T4, US-T5, US-T6, US-TD1]
branch: feature/16-tasks-module-crud-status
pr_title: "feat(backend): tasks module — create, read, update, status, delete"
---

## Description
Tasks are the heart of TeamDesk. This issue builds everything you can do with **one** task: create, read, edit, change status and delete. It implements contract endpoints 14 to 18 (contract endpoint 13, the task *list*, is issue #17: you build it right after this PR is merged, and it reuses the mapper you create here). The comments module (#18, built by Intern B) starts only after this PR is merged, because it reuses the scoped task lookup you create here. See [the API contract](../docs/04-api-contract.md#45-tasks).

## Business context
Tasks are what the team actually works on. Without these endpoints nobody can create, update or close work, and the task list (#17), comments (#18), dashboard (#19) and every task screen have nothing to build on.

## Technical requirements
1. Create `TasksModule`, `TasksController`, `TasksService` in `backend/src/modules/tasks/` and register the module.
2. DTOs: `CreateTaskDto`, `UpdateTaskDto` (built with `PartialType(CreateTaskDto)`), `ChangeTaskStatusDto`. Field rules are in the table of contract endpoint 14.
3. Endpoints (all under the `api/v1` prefix):
   - Contract endpoint 14: `POST /projects/:projectId/tasks` returns `201` + `TaskDto`.
   - Contract endpoint 15: `GET /tasks/:id`.
   - Contract endpoint 16: `PATCH /tasks/:id`.
   - Contract endpoint 17: `PATCH /tasks/:id/status`.
   - Contract endpoint 18: `DELETE /tasks/:id` returns `204` with no body.
4. Create `getTaskOrThrow(id, organizationId)` in `TasksService`: a **tenant-scoped** lookup (the task's project must belong to the caller's organization), throws `NotFoundException('Task not found')`. Make it return the task with its project's `id` and `status` so callers can check for archived projects. **Export** it from `TasksModule` (through the exported `TasksService`): #18 depends on it.
5. Rules in the service:
   - `createdBy` always comes from the authenticated user, never from the body.
   - The project of a task must belong to the caller's organization, else `404` `"Project not found"`.
   - A project with status `ARCHIVED` is read-only: create/edit/status/delete return `409` `"Project is archived"`.
   - `assigneeId` must be an **active member of the caller's organization**, else `422` `"Assignee must be an active member of your organization"`.
   - `dueDate` is a date-only string `YYYY-MM-DD` in the API and a `@db.Date` in the database. Sending `null` clears `description`, `dueDate` and `assigneeId`.
6. Write **one** mapper that turns a Prisma task into `TaskDto` (`project {id,name}`, `assignee`/`createdBy` as `{id, fullName}`, dates as strings). Put it in its own file `task.mapper.ts`; #17 and #19 reuse it.
7. Swagger decorators on every endpoint and DTO field.
8. Permission rules (who may edit/delete) are **not** enforced here. Any member of the organization may call every endpoint for now; #24 adds the rules.

## References
- [API contract: tasks endpoints](../docs/04-api-contract.md#45-tasks)
- [API contract: error response](../docs/04-api-contract.md#13-error-response-all-errors) and [shared schemas](../docs/04-api-contract.md#3-shared-schemas)
- [Architecture: tenant scoping pattern](../docs/02-architecture.md#36-tenant-scoping-pattern-the-rule-that-prevents-data-leaks)
- [Architecture: module dependency rules](../docs/02-architecture.md#32-module-dependency-rules)
- [Requirements: stories US-T2 to US-T6, US-TD1](../docs/01-requirements.md)

## Implementation hints
- **Check order matters.** A sensible order is: validate input (400), find the project/task in your organization (404), check archived (409), check the assignee (422). Keep the same order in create and update so behaviour is predictable.
- **Partial updates:** `PartialType` makes every field optional, but `null` is a different thing from "not sent". `@IsOptional()` skips validation for both `undefined` and `null`, which is what you want for clearable fields. In Prisma, `undefined` means "don't touch", `null` means "set to NULL".
- **Date-only values:** Prisma expects a `Date` object for `@db.Date`. Converting `"2026-03-20"` with `new Date(...)` is treated as UTC midnight, and you must convert back to `YYYY-MM-DD` for the response. A wrong conversion shows a day off, so test it.
- **Do not trust the id alone:** `findUnique({ where: { id } })` followed by an organization check is the anti-pattern the architecture doc warns about.
- **Keep shared pieces easy to reuse:** #17 (also yours), #18 and #19 import the mapper and `getTaskOrThrow`. Give them clear names and keep their signatures stable once merged.
- `ChangeTaskStatusDto` is a separate DTO on purpose: the status endpoint accepts **only** `status`, so other fields must give `400`.

## Acceptance criteria
- [ ] `POST` with only `{ "title": "Write docs" }` returns `201`, status `TODO`, priority `MEDIUM`, `dueDate: null`, `assignee: null`, and `createdBy` equal to the calling user.
- [ ] `POST` with a body field `createdById` (or any unknown field) returns `400`.
- [ ] `POST` with a 1-character title, a 121-character title, a bad priority (`"URGENTISH"`) or `dueDate: "20-03-2026"` returns `400` with `details` per field (e.g. `priority must be one of: LOW, MEDIUM, HIGH, URGENT`).
- [ ] `POST` with an assignee who is in another organization, or who is deactivated, returns `422` with `"Assignee must be an active member of your organization"`.
- [ ] `POST` to a project of another organization, or a random UUID, returns `404` `"Project not found"`; a malformed UUID returns `400`.
- [ ] `POST` to the archived "Legacy Migration" project returns `409` `"Project is archived"`.
- [ ] `GET /tasks/:id` returns the full `TaskDto`; `dueDate` is `"YYYY-MM-DD"` (no time part); a Globex user requesting an Acme task gets `404` `"Task not found"`.
- [ ] `PATCH /tasks/:id` with `{ "title": "New title" }` changes only the title and `updatedAt`; `{}` returns `200` and changes nothing.
- [ ] `PATCH` with `{ "assigneeId": null, "dueDate": null, "description": null }` clears all three; `PATCH` with an invalid assignee returns `422`.
- [ ] `PATCH /tasks/:id/status` with `{ "status": "DONE" }` returns `200`; `{ "status": "FINISHED" }` returns `400`; any status can move to any other status.
- [ ] `PATCH`, status change and `DELETE` on a task of an archived project return `409` `"Project is archived"`.
- [ ] `DELETE /tasks/:id` returns `204` with an empty body; a second call returns `404`; the task's comments are gone too (check in Prisma Studio).
- [ ] `TasksModule` exports `TasksService` and `getTaskOrThrow` is tenant-scoped (a `findFirst` filtering by the project's `organizationId`, not `findUnique` by id only).
- [ ] The controller contains no business `if`s and no Prisma calls; `TaskDto` mapping lives in one place.
- [ ] All five endpoints show up in Swagger with request bodies, responses (`200/201/204/400/404/409/422`) and examples.
- [ ] PR description lists the exact requests (Swagger or curl) a reviewer can run to verify, with expected responses.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #16`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
Create:
- `backend/src/modules/tasks/tasks.module.ts` (exports `TasksService`), `tasks.controller.ts`, `tasks.service.ts`
- `backend/src/modules/tasks/task.mapper.ts`: the one `TaskDto` mapper, reused by #17 and #19
- `backend/src/modules/tasks/dto/create-task.dto.ts`, `update-task.dto.ts`, `change-task-status.dto.ts`
- `backend/src/modules/tasks/dto/task.dto.ts` (`TaskDto` for Swagger responses)

Modify:
- `backend/src/app.module.ts`: add one import line for `TasksModule`. Shared file: edit only that line; if another module line was added since you branched, rebase and keep both.

Do not touch: `modules/comments/` (#18), `modules/dashboard/` (#19), `task-permissions.ts` (#24, comes later), and the list query DTO (#17 adds it after this PR is merged).

## Out of scope
- The task list endpoint with filters and sorting (contract endpoint 13): that is #17, built after this PR is merged.
- Creator/assignee/admin permission checks: #24 (the 403 cases do not exist yet).
- Comments: #18. Real login: #20 and #21.
