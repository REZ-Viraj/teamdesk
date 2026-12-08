---
id: 18
title: "feat(backend): comments module"
day: 4
priority: P0
type: backend
labels: [P0, backend, day-4]
milestone: "Week 1 – Backend and Architecture"
assignee: B
reviewer: A
hours: 3
depends_on: [16]
stories: [US-TD2, US-TD3, US-TD4]
branch: feature/18-comments-module
pr_title: "feat(backend): comments module"
---

## Description
People discuss work in comments on a task. This issue adds listing, adding and deleting comments (contract endpoints 19, 20 and 21). The module must **reuse** the scoped task lookup from #16 instead of writing its own copy: that is the lesson here about modules depending on each other through exported services. This issue starts only after #16 is merged, because it needs `TasksService.getTaskOrThrow`. Who is allowed to delete a comment is added later in #24. See [the API contract](../docs/04-api-contract.md#46-comments).

## Business context
People discuss work in comments on a task, so decisions and questions stay next to the work instead of getting lost in chat. Without this module the task details page (#35) and the comments UI (#37) cannot work.

## Technical requirements
1. Create `CommentsModule`, `CommentsController`, `CommentsService` in `backend/src/modules/comments/`. `CommentsModule` **imports `TasksModule`** and calls `TasksService.getTaskOrThrow`, which #16 exports (this issue cannot start before #16 is merged).
2. DTOs: `CreateCommentDto` (`body`: string, trimmed, 1 to 1000 characters) and `ListCommentsQueryDto` (extends `PaginationQueryDto` but with **default `limit` 20**, max 50).
3. Endpoints:
   - Contract endpoint 19: `GET /tasks/:taskId/comments` returns `Paginated<CommentDto>`, ordered by `createdAt` **ascending** (oldest first).
   - Contract endpoint 20: `POST /tasks/:taskId/comments` returns `201` + `CommentDto`.
   - Contract endpoint 21: `DELETE /comments/:id` returns `204`.
4. A `CommentDto` mapper: `id, taskId, body, author {id, fullName}, createdAt, updatedAt`. Author comes from the authenticated user, never from the body.
5. Adding or deleting a comment on a task whose project is `ARCHIVED` returns `409` `"Project is archived"`. Listing still works.
6. Deleting: find the comment scoped by organization (comment, then its task, then its project). Not found or other organization returns `404` `"Comment not found"`.
7. For now **any member of the organization** may delete any comment in their organization. Add a short comment in the code saying the author/admin rule arrives in #24.
8. Swagger decorators on controller and DTOs; register the module in `AppModule`.

## References
- [API contract: comments endpoints](../docs/04-api-contract.md#46-comments)
- [API contract: shared schemas (CommentDto)](../docs/04-api-contract.md#3-shared-schemas)
- [Architecture: module dependency rules](../docs/02-architecture.md#32-module-dependency-rules)
- [Architecture: tenant scoping pattern](../docs/02-architecture.md#36-tenant-scoping-pattern-the-rule-that-prevents-data-leaks)
- [Database design: comments table and indexes](../docs/03-database-design.md#36-comments)

## Implementation hints
- **Why import a module instead of copying the query?** If the rule "a task must belong to my organization" lives in two places, a bug fixed in one place stays alive in the other. Exporting `TasksService` from `TasksModule` and listing `TasksModule` in `CommentsModule.imports` is how NestJS shares code between modules.
- `getTaskOrThrow` must return enough data to see whether the project is archived. If it does not yet include the project status, add it in the shared lookup (a small additive change in its own commit; #16 is already merged, so just mention it in your PR) rather than querying again.
- **Different default limit:** the shared `PaginationQueryDto` defaults `limit` to 10. A subclass can re-declare the property with a default of 20; the contract says 20 for comments. Do not copy the whole pagination logic.
- **Trimming:** a `@Transform` that trims the string runs **before** `@MinLength(1)`, so a body made of spaces is rejected.
- The author is a nested `select` on the `user` relation. Select only `id` and `fullName`, never the whole user row.
- The delete lookup walks `comment -> task -> project -> organization`. Use one scoped `findFirst` with a nested `where`, as in the architecture doc's tenant scoping pattern.
- `204` means "empty body". Use `@HttpCode(204)` and return nothing.

## Acceptance criteria
- [ ] `GET /tasks/:taskId/comments` for a seeded task with comments returns `200`, `meta.limit` 20 (default), items ordered oldest first.
- [ ] Each item has `id, taskId, body, author { id, fullName }, createdAt, updatedAt`; no email or password data of the author is returned.
- [ ] `?limit=1&page=2` returns the second oldest comment; `?limit=51` returns `400`; `?page=99` returns `200` with `data: []`.
- [ ] A task without comments returns `200` with `data: []` and `meta.total: 0`, `meta.totalPages: 0`.
- [ ] `POST` with `{ "body": "Looks good" }` returns `201`; the new comment appears last in the list and `author` is the calling user.
- [ ] `POST` with `{ "body": "   hi   " }` stores `"hi"` (trimmed); `{ "body": "   " }` and `{ "body": "" }` return `400` with a `details` entry for `body`.
- [ ] `POST` with a 1000-character body returns `201`; with 1001 characters returns `400`.
- [ ] `POST` with an extra field (for example `authorId`) returns `400`.
- [ ] `GET` or `POST` on a task of another organization, or a random UUID, returns `404` `"Task not found"`; a malformed task id returns `400`.
- [ ] `POST` on a task in the archived "Legacy Migration" project returns `409` `"Project is archived"`; `GET` on the same task still returns `200`.
- [ ] `DELETE /comments/:id` returns `204` with an empty body, and the comment is gone from the list.
- [ ] `DELETE` of an unknown comment, a comment of another organization (Bob deleting an Acme comment), or a second delete returns `404` `"Comment not found"`; malformed id returns `400`.
- [ ] `DELETE` of a comment in an archived project returns `409` `"Project is archived"`.
- [ ] Deleting the parent task (contract endpoint 18) also removes its comments (database cascade, no extra code needed).
- [ ] `CommentsService` does not contain its own `prisma.task.findFirst` for the "task exists in my organization" check; it calls `TasksService.getTaskOrThrow`.
- [ ] There is no circular import between `TasksModule` and `CommentsModule` and no `forwardRef`.
- [ ] PR description lists the exact requests (Swagger or curl) a reviewer can run to verify, with expected responses.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #18`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
Create (start only after #16 is merged):
- `backend/src/modules/comments/comments.module.ts` (imports `TasksModule`), `comments.controller.ts`, `comments.service.ts`
- `backend/src/modules/comments/dto/create-comment.dto.ts`, `dto/list-comments-query.dto.ts`, `dto/comment.dto.ts`
- `backend/src/modules/comments/comment.mapper.ts`

Modify:
- `backend/src/app.module.ts`: add one import line for `CommentsModule` (shared file: edit only that line; rebase and keep other lines).
- `backend/src/modules/tasks/tasks.service.ts` only if `getTaskOrThrow` lacks the project status: a small additive change in its own commit (#16 is already merged, so mention it in your PR).

Do not touch: the rest of `modules/tasks/` (#16, #17), `modules/dashboard/` (#19). #24 later edits `comments.service.ts` after this PR is merged.

## Out of scope
- "Only the author or an ADMIN can delete" (that is #24; today any member can).
- Editing comments (optional issue #56).
- Anything on the frontend.
