---
id: 14
title: "feat(backend): projects module (CRUD, archive)"
day: 3
priority: P0
type: backend
labels: [P0, backend, day-3]
milestone: "Week 1 – Backend and Architecture"
assignee: A
reviewer: B
hours: 3.5
depends_on: [12, 13]
stories: [US-P1, US-P2, US-P3, US-P4, US-P5]
branch: feature/14-projects-module
pr_title: "feat(backend): projects module (CRUD, archive)"
---

## Description
This is the first real feature module: everything about **projects** (list, create, read, edit, archive, unarchive) as defined by **contract endpoints 7 to 12** in [04 API contract, section 4.4](../docs/04-api-contract.md#44-projects). It is also your first practice with the layered design from [02 Architecture, section 3.1](../docs/02-architecture.md#31-layers-and-responsibilities): the controller handles HTTP, the service holds the rules and talks to Prisma, DTOs describe and validate input. Note that "contract endpoint N" numbers are different from issue numbers like #22.

## Business context
Projects are how teams organise their work: admins create and archive them, everyone else browses them. This is the first complete feature, and its structure (controller, service, DTOs, organization scoping) is the pattern that the users, tasks and comments modules will copy.

## Technical requirements
1. Create `ProjectsModule` (`modules/projects/`) with `ProjectsController`, `ProjectsService` and DTOs: `CreateProjectDto`, `UpdateProjectDto`, `ListProjectsQueryDto` (extends `PaginationQueryDto` from #13, adds `status` = `ACTIVE` (default) | `ARCHIVED` | `ALL` and `q`) and a response type / mapper that produces the `ProjectDto` shape of [04 section 3](../docs/04-api-contract.md#3-shared-schemas): `taskCount` (use Prisma's `_count`, no extra query per project) and `createdBy` as `{ id, fullName }`.
2. Implement the six endpoints (paths relative to `/api/v1`): `GET /projects` (7), `POST /projects` (8), `GET /projects/:id` (9), `PATCH /projects/:id` (10), `POST /projects/:id/archive` (11), `POST /projects/:id/unarchive` (12). Status codes and bodies exactly as in the contract (201 for create, 200 for the others, list ordered by `createdAt` desc, `q` is a case-insensitive "name contains").
3. **Organization scoping:** every query is limited to `authUser.organizationId` (take it from `@CurrentUser()`). A project of another organization behaves like a missing one: **404** `"Project not found"`. Follow the pattern in [02 section 3.6](../docs/02-architecture.md#36-tenant-scoping-pattern-the-rule-that-prevents-data-leaks).
4. **Duplicate names:** creating or renaming to a name that already exists in the same organization, compared **case-insensitively**, gives **409** `"A project with this name already exists"`. The database unique constraint is only the backstop for race conditions: P2002 is already mapped to 409 by the filter from #12. Renaming a project to its own current name must not conflict with itself.
5. **Archived projects:** `PATCH` on an archived project gives **409** `"Project is archived"`. Archive and unarchive are **idempotent**: repeating them returns 200 with the project in the requested state.
6. Ids in the path are validated as UUIDs (`ParseUUIDPipe`). `createdBy` is set from the logged-in user, never from the request body.
7. **ADMIN-only endpoints (8, 10, 11, 12):** do **not** write any role check in this issue. Mark them in Swagger as ADMIN-only (for example in the operation description) and add the 403 response to the documentation. Enforcement is added by `@Roles('ADMIN')` in issue #22.
8. Swagger decorators on everything: `@ApiTags('Projects')`, `@ApiOperation`, `@ApiOkResponse` / `@ApiCreatedResponse`, `@ApiNotFoundResponse`, `@ApiConflictResponse`, `@ApiProperty` on DTO fields. Register the module in `AppModule`.
9. Test in Swagger using the dev header from #13 with the seeded users from [03 section 8](../docs/03-database-design.md#8-seed-data-specification-issue-09).

## References
- [04 API contract: endpoints 7-12](../docs/04-api-contract.md#44-projects), [shared schemas](../docs/04-api-contract.md#3-shared-schemas), [pagination](../docs/04-api-contract.md#14-pagination-all-list-endpoints), [errors](../docs/04-api-contract.md#13-error-response-all-errors)
- [01 Requirements, stories US-P1 to US-P5](../docs/01-requirements.md#23-projects)
- [02 Architecture, sections 3.1 and 3.6: layers and tenant scoping](../docs/02-architecture.md#31-layers-and-responsibilities)
- [03 Database design, section 3.4: projects table](../docs/03-database-design.md#34-projects)

## Implementation hints
- **Controller / service split:** the controller reads params, body and `@CurrentUser()`, calls one service method and returns the result. The service decides ("does this name exist? is it archived?"), queries and throws `NotFoundException` / `ConflictException`.
- A **scoped lookup** means the organization is part of the query itself: `findFirst` with `{ id, organizationId }`, never `findUnique({ id })` followed by a check. If it returns nothing you cannot tell "missing" from "someone else's", which is exactly the point.
- Case-insensitive search in Prisma is `{ equals: name, mode: 'insensitive' }` (or `contains` for `q`). Do the duplicate check **before** writing, and rely on the unique constraint only for races.
- `_count: { select: { tasks: true } }` inside `select` / `include` gives the task count in the same query. A mapper function turns the Prisma shape into `ProjectDto`, so Prisma models never leak out of the service.
- For `PATCH`, `UpdateProjectDto` can be `PartialType(CreateProjectDto)` from `@nestjs/swagger` so validation and docs stay in sync.
- Trim strings in the DTO (`@Transform`) so `"  Billing  "` and `"Billing"` are the same name.
- Order matters when several rules fail at once; pick a sensible order (existence 404, then archived 409, then duplicate name 409) and keep it consistent.
- Finding user ids for the dev header: `SELECT id, email FROM users;` in psql, or Prisma Studio.

## Acceptance criteria
Use the seed data; "Acme" means `admin@acme.test` or `mike@acme.test`, "Globex" means `bob@globex.test`.
- [ ] **List (endpoint 7):** as Acme, `GET /projects` returns **200** with `data` containing the 3 `ACTIVE` projects and `meta { page: 1, limit: 10, total: 3, totalPages: 1 }`, newest first; `?status=ARCHIVED` returns only "Legacy Migration"; `?status=ALL` returns 4.
- [ ] `?q=web` returns "Website Redesign" (case-insensitive); `?limit=2&page=2` returns the second page with correct `meta`; `?page=99` returns `data: []` with status **200**; `?limit=51` and `?status=FOO` return **400** with `details`.
- [ ] Each project in the list has `taskCount` (for "Website Redesign" at least 12), `createdBy { id, fullName }`, and **no** extra fields. Seeing the Prisma query log, listing does not run one query per project.
- [ ] **Isolation:** as Globex, `GET /projects?status=ALL` returns only "Globex Launch"; as Acme, `GET /projects/<id of Globex Launch>` returns **404** `"Project not found"`, and so do PATCH, archive and unarchive on that id.
- [ ] **Create (endpoint 8):** `POST /projects { "name": "  Billing  ", "description": "x" }` returns **201** with a `ProjectDto` (name trimmed to "Billing", `status: "ACTIVE"`, `taskCount: 0`, `createdBy` = caller). A 1-character name, a name over 80 chars, a description over 500 chars, or an unknown field returns **400** with `details`. `description: null` is accepted.
- [ ] Creating `"website redesign"` as Acme returns **409** `"A project with this name already exists"`; creating "Website Redesign" as Globex succeeds (names are unique per organization only).
- [ ] **Read (endpoint 9):** `GET /projects/:id` returns **200** for an own project; a malformed id (`/projects/abc`) returns **400**; an unknown valid UUID returns **404**.
- [ ] **Edit (endpoint 10):** `PATCH` with only `description` changes only that field and returns **200**; renaming to another existing name (any letter case) returns **409**; sending the project's own current name returns **200**; `PATCH` on "Legacy Migration" returns **409** `"Project is archived"`; `{}` is a valid body and returns the unchanged project.
- [ ] **Archive / unarchive (endpoints 11, 12):** archive returns **200** with `status: "ARCHIVED"`; archiving the same project again is still **200**; unarchive returns **200** with `status: "ACTIVE"`; an archived project disappears from the default list and appears under `?status=ARCHIVED`.
- [ ] No response contains fields other than those of `ProjectDto`; the controller methods contain no business `if`s and no Prisma calls.
- [ ] Swagger (`/api/docs`) lists all six endpoints under "Projects" with request bodies, query parameters, response codes (200/201, 400, 403 for admin-only ones, 404, 409) and a note that endpoints 8, 10, 11 and 12 are **ADMIN only**.
- [ ] Role enforcement is **not** implemented: a `MEMBER` can still call these endpoints in this issue (verified and mentioned in the PR so reviewers know it is intentional).
- [ ] PR description lists the exact requests (Swagger or curl) a reviewer can run to verify, with expected responses.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #14`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `backend/src/modules/projects/projects.module.ts`, `projects.controller.ts` and `projects.service.ts`.
- Create `backend/src/modules/projects/dto/create-project.dto.ts`, `update-project.dto.ts` and `list-projects-query.dto.ts`.
- Create `backend/src/modules/projects/dto/project.dto.ts` and a mapper such as `backend/src/modules/projects/projects.mapper.ts` (Prisma shape to `ProjectDto`).
- Modify `backend/src/app.module.ts`: append `ProjectsModule` to the `imports` array (after #12 and #13 are merged; if #15 or another module is merged first, rebase and keep both lines).
- Only import helpers from #12 and #13 (`PaginationQueryDto`, pagination helper, `@CurrentUser()`, `AuthUser`, `PrismaService`); do not edit those files.

Do not touch: `backend/src/modules/users/` (#15), `backend/src/modules/tasks/` (#16, #17), `backend/src/common/` (#12, #13), `backend/prisma/`.

## Out of scope
- **Role enforcement (ADMIN-only) is NOT part of this issue.** It is added by `@Roles('ADMIN')` and `RolesGuard` in issue #22. Do not add inline role checks or `TODO` comments; only document ADMIN-only in Swagger.
- Tasks inside a project (contract endpoints 13 and 14 belong to issues #17 and #16).
- Real login and the JWT guard (issues #20 and #21): keep using the dev header.
- Hard-deleting projects (an optional issue later).
