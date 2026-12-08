---
id: 13
title: "feat(backend): pagination helpers and dev current-user stub"
day: 3
priority: P0
type: backend
labels: [P0, backend, day-3]
milestone: "Week 1 – Backend and Architecture"
assignee: B
reviewer: A
hours: 3
depends_on: [12]
stories: []
branch: feature/13-pagination-and-dev-user
pr_title: "feat(backend): pagination helpers and dev current-user stub"
---

## Description
Two building blocks that every list and every protected endpoint will use. **Pagination** (returning long lists in pages) must be written once, in one place, so all list endpoints behave identically ([04 section 1.4](../docs/04-api-contract.md#14-pagination-all-list-endpoints)). The **current-user stub** solves a timing problem: real login arrives on Day 5, but endpoints built on Days 3 and 4 already need to know who is calling. For now a small dev-only guard reads a header and fills in the user; on Day 5 the real JWT login produces the *same* `AuthUser` and the stub is deleted (explained in [02 section 3.5](../docs/02-architecture.md#35-the-current-user-seam-day-3--day-5)).

## Business context
Every list endpoint must page the same way, otherwise each frontend table needs its own special code. The temporary current-user guard lets both interns build and test protected endpoints this week, before real login exists, without rewriting controllers later.

## Technical requirements
1. **`PaginationQueryDto`** in `src/common/dto/`: `page` (integer, min 1, default 1) and `limit` (integer, min 1, max 50, default 10). Query strings arrive as text, so convert them to numbers with `class-transformer` (`@Type(() => Number)`). Put the numbers (default page size, max page size) in named constants. Design it so that comments (issue #18) can use a default `limit` of 20 without copy-pasting the DTO.
2. **Pagination helper** (in `src/common/dto/` or a sibling folder): a small reusable piece that (a) turns a `PaginationQueryDto` into Prisma `skip` / `take`, and (b) builds the response `{ data, meta: { page, limit, total, totalPages } }` with `totalPages = ceil(total / limit)`, and `0` when `total` is `0`. Also export a `PaginatedResponse<T>` type.
3. **`AuthUser` type** in `src/common/types/` exactly as in [04 section 2](../docs/04-api-contract.md#2-authentication-details): `id`, `email`, `fullName`, `organizationId`, `role` (`'ADMIN' | 'MEMBER'`).
4. **`@CurrentUser()` parameter decorator** in `src/common/decorators/` that returns the `AuthUser` stored on the request.
5. **`@Public()` decorator** (metadata marker) in `src/common/decorators/`. Apply it to the health endpoint from issue #03 so it stays open to everyone. Issue #21 will reuse it for register and login.
6. **`DevUserGuard`** in `src/common/guards/`, registered **globally** (`APP_GUARD`): it skips `@Public()` routes; otherwise reads the header `x-dev-user-id`, loads that user (must exist and be active) plus their **first (oldest) membership**, and attaches an `AuthUser` to the request. Missing header, malformed UUID or unknown / inactive user gives **401**. When `NODE_ENV` is `production` the guard must **never** trust the header and always answers 401.
7. Add the header as an `apiKey` security scheme in the Swagger config so the "Authorize" button lets you type a user id once for all requests.
8. Mark every dev-only file and line with a clear comment such as `DEV ONLY - removed in issue #21` so nobody mistakes it for the real thing.

## References
- [04 API contract, section 1.4: pagination](../docs/04-api-contract.md#14-pagination-all-list-endpoints) and [section 2: AuthUser](../docs/04-api-contract.md#2-authentication-details)
- [02 Architecture, section 3.5: the "current user" seam](../docs/02-architecture.md#35-the-current-user-seam-day-3--day-5)
- [07 Code quality, backend rule 10: shared pagination helpers](../docs/07-code-quality-standards.md#4-backend-rules)

## Implementation hints
- **Offset pagination** means "skip the first `(page - 1) * limit` rows, take `limit`". Prisma calls these `skip` and `take`. You also need a separate `count` query for `total`; later modules will run both queries together.
- A **guard** is a Nest class with `canActivate()` that decides if a request may continue. Returning `false` gives 403; to get a 401, throw `UnauthorizedException`.
- Passing a non-UUID string to a Prisma `uuid` column makes the database complain, which would surface as a 500. Validate the format first (for example with `class-validator`'s `isUUID`) and answer 401.
- A guard can read decorator metadata with `Reflector`; that is how `@Public()` is detected. Look up `SetMetadata` and `reflector.getAllAndOverride`.
- Why build this stub at all instead of waiting for login? It lets the whole team develop and test endpoints now, and replacing it on Day 5 without touching controllers proves the layers are separated correctly.
- Keep types honest: the `AuthUser` the stub builds must have the exact shape the real login will produce later.

## Acceptance criteria
- [ ] With temporary routes (not committed), `?page=2&limit=5` is read as numbers 2 and 5; omitting both gives page 1, limit 10.
- [ ] `page=0`, `page=-1`, `page=abc`, `limit=0`, `limit=51` and `limit=1.5` each return **400** with `details` naming the failing field (error shape from issue #12).
- [ ] The helper returns `meta` of `{ page: 2, limit: 10, total: 37, totalPages: 4 }` for 37 items, `totalPages: 0` when there are no items, and `data: []` (not an error) for a page past the end.
- [ ] The pagination logic exists in **one** place: later modules only call the helper (confirm by searching the code for `Math.ceil` and `skip:`).
- [ ] A request to `/api/v1/health` without any header still returns **200**; any other route protected by the guard returns **401** without the `x-dev-user-id` header, with a non-UUID value, and with a well-formed UUID that is not in the database (the last one must not produce a 500).
- [ ] With the id of `admin@acme.test` (read it from Prisma Studio or psql), `@CurrentUser()` yields `role: "ADMIN"` and the Acme `organizationId`; with `mike@acme.test`, `role: "MEMBER"`; with `bob@globex.test`, Globex's `organizationId`.
- [ ] With `NODE_ENV=production`, a request with a valid dev header still gets **401**.
- [ ] In Swagger UI the "Authorize" button accepts the dev user id and sends it as `x-dev-user-id`.
- [ ] Every dev-only piece carries the `DEV ONLY - removed in issue #21` comment, and the temporary test routes are not in the final diff.
- [ ] PR description lists the exact requests (Swagger or curl) a reviewer can run to verify, with expected responses.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #13`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `backend/src/common/dto/pagination-query.dto.ts` and a pagination helper such as `backend/src/common/dto/paginate.ts` (also exports `PaginatedResponse<T>`).
- Create `backend/src/common/types/auth-user.type.ts`.
- Create `backend/src/common/decorators/current-user.decorator.ts` and `backend/src/common/decorators/public.decorator.ts`.
- Create `backend/src/common/guards/dev-user.guard.ts` (marked `DEV ONLY - removed in issue #21`).
- Modify `backend/src/app.module.ts`: register the guard with `APP_GUARD` (append only, after #12 is merged).
- Modify `backend/src/main.ts`: add the `x-dev-user-id` security scheme to the Swagger config (after #12 is merged).
- Modify `backend/src/modules/health/health.controller.ts`: add `@Public()` (file created in #3).

Do not touch: `backend/src/prisma/` and `backend/src/common/filters/` (#12), `backend/src/modules/projects/` (#14), `backend/prisma/` (#7 to #9).

## Out of scope
- Real authentication, JWT, cookies and password checks (issues #20 and #21).
- Role checks such as `@Roles('ADMIN')` (issue #22) and ownership rules (issue #24).
- Any actual list endpoint: issues #14, #15, #17 and #18 will use your helper.
- Cursor-based pagination (discussion topic only, see [03 section 7](../docs/03-database-design.md#7-design-decisions-and-why)).
