---
id: 15
title: "feat(backend): users module (list and details)"
day: 3
priority: P0
type: backend
labels: [P0, backend, day-3]
milestone: "Week 1 – Backend and Architecture"
assignee: B
reviewer: A
hours: 3
depends_on: [12, 13]
stories: [US-U1, US-U2]
branch: feature/15-users-module-list-details
pr_title: "feat(backend): users module (list and details)"
---

## Description
Teammates need to see who else is in their organization, and the task screens later need a list of people for the "assignee" picker. This issue builds the **read-only** half of the users feature: a paginated member list and a details view for one member. Adding members and changing roles is **not** part of this issue; it is the optional issue #23. It implements contract endpoints 22 and 23 (these are numbers in the API contract table, not issue numbers). See [the API contract](../docs/04-api-contract.md#47-users).

## Business context
Teammates need to know who is in their organization, and the task screens will fill their "assignee" dropdown from this list. Without these two read endpoints the Members page (#36) and the assignee picker (#34) have nothing to show.

## Technical requirements
1. Create `UsersModule`, `UsersController` and `UsersService` under `backend/src/modules/users/`.
2. **Contract endpoint 22, `GET /api/v1/users`**: list the members of the caller's organization.
   - Query DTO `ListUsersQueryDto` extends the `PaginationQueryDto` from #13 and adds `q` (optional string) and `isActive` (optional `true` or `false`).
   - `q` matches `fullName` **or** `email`, case-insensitive, "contains".
   - Order by `fullName` ascending. Return `Paginated<UserDto>` using the helper from #13.
3. **Contract endpoint 23, `GET /api/v1/users/:id`**: return one member as `UserDetailDto` (the `UserDto` fields plus `openTaskCount`).
   - `openTaskCount` = tasks assigned to that user whose status is not `DONE`. Count it with **one query**, not a loop.
4. Create a response mapper/DTO so the shape is exactly `UserDto`: `id, email, fullName, role, isActive, joinedAt` (`joinedAt` is the membership's `createdAt`).
5. Query the data from `organization_members` joined to `users`. Always filter by the caller's `organizationId` (the "tenant scoping" rule).
6. Use `select` so `passwordHash` is never read from the database, not just hidden afterwards.
7. Add Swagger decorators (`@ApiTags('Users')`, `@ApiOkResponse`, `@ApiNotFoundResponse`, ...) and register the module in `AppModule`.
8. Read the caller from `@CurrentUser()` (the dev stub from #13 fills it for now). Do not add any role check; both endpoints are open to every member.

## References
- [API contract: users endpoints](../docs/04-api-contract.md#47-users)
- [API contract: shared schemas (UserDto, UserDetailDto)](../docs/04-api-contract.md#3-shared-schemas)
- [API contract: pagination](../docs/04-api-contract.md#14-pagination-all-list-endpoints)
- [Architecture: tenant scoping pattern](../docs/02-architecture.md#36-tenant-scoping-pattern-the-rule-that-prevents-data-leaks)
- [Code quality: backend rules](../docs/07-code-quality-standards.md#4-backend-rules)
- [Database design: users and memberships](../docs/03-database-design.md#31-users)

## Implementation hints
- **Why query memberships and not users?** A user can belong to many organizations, and the role lives on the membership. Starting from `organizationMember` (filtered by `organizationId`) and including `user` gives you the role and the join date for free. Think about which table `q` has to look at: it is a filter on the **related** `user`.
- **`select` vs `include`:** `include` returns all columns of the related row, including the password hash. Use a nested `select: { id: true, email: true, fullName: true, isActive: true }`.
- **Single-query count:** a nested `_count` with a filter on the relation is one option, or one `count` call using `where: { assigneeId, status: { not: 'DONE' } }`. Both are fine; a `for` loop with `await` inside is not (that is the "N+1" problem: one extra query per row).
- Detail endpoint: look up the membership by `(organizationId, userId)`. If it does not exist the user is "not in your organization", which looks exactly like "does not exist" to the caller. This is on purpose so we never leak who exists in other organizations.
- `isActive` arrives as the string `"true"` in a query string. A boolean query DTO needs a small `@Transform` (and Swagger `type: Boolean`); test that `"false"` is not treated as `true`.
- Keep the controller to a few lines per handler ([07 §4](../docs/07-code-quality-standards.md#4-backend-rules)).

## Acceptance criteria
- [ ] `GET /api/v1/users` as Alice (`admin@acme.test`, via `x-dev-user-id`) returns `200` with exactly the 4 Acme members and `meta` `{ page: 1, limit: 10, total: 4, totalPages: 1 }`.
- [ ] The list is ordered by `fullName` ascending (Alice, Dev, Mike, Sara).
- [ ] Each item has exactly `id, email, fullName, role, isActive, joinedAt`; **no** `passwordHash` (check the raw JSON, not only Swagger).
- [ ] `?q=mike` returns Mike; `?q=MIKE` and `?q=acme.test` give the matching users too (case-insensitive, name or email).
- [ ] `?isActive=false` returns only deactivated members (set one inactive in Prisma Studio to test); `?isActive=true` returns only active ones.
- [ ] `?limit=2&page=2` returns the 3rd and 4th member with `totalPages: 2`; `?page=99` returns `200` with `data: []`.
- [ ] `?limit=51`, `?page=0` and `?isActive=maybe` return `400` with the standard error body and a `details` entry for the field.
- [ ] An unknown query parameter (`?foo=1`) returns `400`.
- [ ] Logged in as Bob (`bob@globex.test`), the list contains only Bob (never any Acme user).
- [ ] `GET /api/v1/users/:id` for Mike returns `200` with the `UserDto` fields plus a numeric `openTaskCount`; the number equals a manual SQL count of Mike's tasks with status other than `DONE`.
- [ ] A user with zero open tasks returns `openTaskCount: 0`, not `null` or a missing field.
- [ ] `GET /api/v1/users/:id` with an Acme user id while logged in as Bob returns `404` with message `"User not found"`; the same for a random valid UUID.
- [ ] `GET /api/v1/users/not-a-uuid` returns `400`.
- [ ] The detail endpoint runs a fixed number of queries (verify with Prisma query logging that it does not grow with the number of tasks).
- [ ] Both endpoints appear in Swagger with query parameters, `200`, `400` and `404` responses documented.
- [ ] PR description lists the exact requests (Swagger or curl) a reviewer can run to verify, with expected responses.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #15`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
Create:
- `backend/src/modules/users/users.module.ts`, `users.controller.ts`, `users.service.ts`
- `backend/src/modules/users/dto/list-users-query.dto.ts` (extends `PaginationQueryDto` from #13)
- `backend/src/modules/users/dto/user.dto.ts` (`UserDto`, `UserDetailDto` for Swagger)
- `backend/src/modules/users/user.mapper.ts` (membership row to `UserDto`)

Modify:
- `backend/src/app.module.ts`: add one import line for `UsersModule`. Shared file: edit only that line; if another module line was added since you branched, rebase and keep both.

Do not touch: `modules/auth/` (#20), `modules/tasks/` (#16), `modules/projects/` (#14), and the pagination helpers in `common/dto/` (#13, reuse them only).

## Out of scope
- Creating members, changing roles or (de)activating users: that is the optional issue #23 (contract endpoints 24 and 25).
- `@Roles` / ADMIN-only checks (they come in #22).
- Real authentication; the dev stub from #13 is enough.
- Any frontend work.
