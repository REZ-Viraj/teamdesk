---
id: 24
title: "feat(tasks): task and comment permission rules"
day: 5
priority: P0
type: backend
labels: [P0, backend, day-5]
milestone: "Week 1 – Backend and Architecture"
assignee: B
reviewer: A
hours: 2.5
depends_on: [18, 21]
stories: [US-T3, US-T4, US-T6, US-TD4]
branch: feature/24-task-comment-permission-rules
pr_title: "feat(tasks): task and comment permission rules"
---

## Description
In #16 and #18 any member can edit or delete anything in their organization. The real rules are stricter: for example a member may only edit tasks **they created**, and may change the status of tasks they created or are **assigned** to. This issue adds those rules. The most important design goal: the rules live in **one small place** as simple "pure functions" (functions that only look at their inputs and return true or false), so they are easy to read, easy to test (that is #43) and never copied around. See [roles and permissions](../docs/01-requirements.md#4-roles-and-permissions).

## Business context
Without these rules any member could edit or delete anyone else's tasks and comments, which is exactly what a team tool must prevent. Keeping the rules in one small file also makes them easy to read, review and test.

## Technical requirements
1. Create `backend/src/modules/tasks/task-permissions.ts` exporting pure functions (no Nest, no Prisma, no `this`):
   - `canEditTask(user, task)`: ADMIN, or the task's creator
   - `canChangeTaskStatus(user, task)`: ADMIN, creator, or current assignee
   - `canDeleteTask(user, task)`: ADMIN, or the task's creator
   - `canDeleteComment(user, comment)`: ADMIN, or the comment's author
   `user` is the `AuthUser`; `task`/`comment` are small typed shapes (`createdById`, `assigneeId`, `authorId`), not whole Prisma models.
2. Use them from `TasksService` (contract endpoints 16, 17, 18) and `CommentsService` (contract endpoint 21). Services throw `ForbiddenException`; the policy file never throws.
3. Exact `403` messages:
   - edit task: `"You can only edit tasks you created"`
   - change status: `"You can only change the status of tasks you created or are assigned to"`
   - delete task: `"You can only delete tasks you created"`
   - delete comment: `"You can only delete your own comments"`
4. Order of checks in each service method: find the resource in the caller's organization (`404`), then the permission (`403`), then project-archived (`409`), then input rules such as the assignee check (`422`).
5. Put a comment block at the top of the policy file with the permission matrix and a link to `docs/01-requirements.md` section 4.
6. Remove the "any member can ..." placeholder comments left in #16 and #18.

## References
- [Requirements: roles and permissions matrix](../docs/01-requirements.md#4-roles-and-permissions)
- [API contract: tasks (contract endpoints 16 to 18)](../docs/04-api-contract.md#45-tasks) and [comments (contract endpoint 21)](../docs/04-api-contract.md#46-comments)
- [API contract: status codes](../docs/04-api-contract.md#12-http-methods-and-status-codes)
- [Code quality: no duplicated business logic](../docs/07-code-quality-standards.md#1-principles)
- [Architecture: layers (what the service does)](../docs/02-architecture.md#31-layers-and-responsibilities)

## Implementation hints
- **Why pure functions?** A function like `canEditTask(user, task)` has no hidden inputs, so you can test it with a table of "who / what / expected" and call it from anywhere. A rule written inline in three services becomes three rules after the first change request.
- **Why `ForbiddenException` stays in the service:** policy answers "yes or no"; the service decides what to do about "no" (which message, which status). That keeps the policy reusable on the frontend later.
- **Two shapes, not whole models:** `Pick<Task, 'createdById' | 'assigneeId'>`-style types keep the functions simple to call with test data. Make sure your scoped lookup (#16) returns the scalar columns `createdById` and `assigneeId`; with a plain `include` they are already there.
- **404 before 403:** a user must not learn that a task of another organization exists, so tenant scoping always comes first. Between 403 and 409 we chose "who you are" before "what state the project is in", and we wrote it down so everyone behaves the same.
- Compare with the permission table in the requirements doc line by line before you open the PR. A common slip is allowing the assignee to delete.
- You own #18 as well and it is already merged, so you can change `CommentsService` in this PR without coordinating with anyone.

## Acceptance criteria
Use the seed data: Alice is ADMIN; Mike, Sara and Dev are MEMBERs. Create the tasks you need through the API.
- [ ] Mike creates a task, then edits it with `PATCH /tasks/:id`: `200`.
- [ ] Sara (member, not creator) calls `PATCH /tasks/:id` on Mike's task: `403` `"You can only edit tasks you created"`, and the task is unchanged. This is also `403` for an empty body `{}`.
- [ ] Alice (ADMIN) can edit any task of her organization: `200`.
- [ ] Mike creates a task assigned to Sara. Sara changes its status: `200`. Sara tries to edit its title: `403`. Sara tries to delete it: `403`.
- [ ] Dev (member, neither creator nor assignee) changes that task's status: `403` `"You can only change the status of tasks you created or are assigned to"`.
- [ ] Mike (creator) and Alice (ADMIN) can change the status: `200`.
- [ ] Mike deletes his own task: `204`. Sara deleting Mike's task: `403` `"You can only delete tasks you created"`. Alice deleting any task: `204`.
- [ ] Mike deletes his own comment: `204`. Mike deleting Sara's comment: `403` `"You can only delete your own comments"`. Alice deleting Sara's comment: `204`.
- [ ] A user of another organization (Bob) acting on an Acme task or comment gets `404`, **not** `403` (the lookup scoping runs first).
- [ ] In an archived project, a member without permission gets `403`, and a user **with** permission gets `409` `"Project is archived"` (documented order of checks).
- [ ] The four rule functions live only in `task-permissions.ts`; searching the backend for `createdById ===` and `role === 'ADMIN'` shows no duplicated permission logic elsewhere.
- [ ] The functions are pure: the file imports no Nest or Prisma code, and each function has an explicit return type `boolean` (this makes #43 table-driven tests easy).
- [ ] Controllers contain no permission code.
- [ ] After a role is changed in the database (ADMIN to MEMBER), the next request already uses the new role.
- [ ] PR description lists the exact requests (Swagger or curl) a reviewer can run to verify, with expected responses.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #24`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
Create:
- `backend/src/modules/tasks/task-permissions.ts` (pure functions and the permission matrix comment; no Nest, no Prisma)

Modify (start after #18 and #21 are merged; you own #18, so no coordination needed):
- `backend/src/modules/tasks/tasks.service.ts` (created in #16, merged): call the policy functions in update, status change and delete, and remove the "any member can" placeholder comments
- `backend/src/modules/comments/comments.service.ts` (created in #18): call `canDeleteComment` and remove the placeholder comment

Do not touch: `roles.guard.ts` and `@Roles` (#22), controllers (they stay free of permission code), `task.mapper.ts`, the users module, anything in `frontend/`. The unit tests for the policy file are #43.

## Out of scope
- Writing the unit tests (that is #43).
- Frontend permission helper (`canEditTask` for the UI is built in #34).
- Admin-only project/user endpoints (that is #22).
- New roles or per-project permissions.
