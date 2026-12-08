---
id: 21
title: "feat(auth): global JWT guard, @Public and removal of the dev stub"
day: 5
priority: P0
type: backend
labels: [P0, backend, day-5]
milestone: "Week 1 – Backend and Architecture"
assignee: A
reviewer: B
hours: 2.5
depends_on: [20]
stories: [US-A5]
branch: feature/21-global-jwt-guard-public
pr_title: "feat(auth): global JWT guard, @Public and removal of the dev stub"
---

## Description
Login now creates a cookie (#20), but nothing *checks* it yet; the API still believes a development header. In this issue you make the API actually secure: every request is checked by a **guard** (code that runs before a controller and can reject the request) that reads the cookie, verifies the JWT and loads the real user. Then you delete the temporary dev stub from #13. The big lesson: if the architecture is clean, controllers and services do **not** change at all, because the real guard produces the same `AuthUser` object as the stub did. See [the current user seam](../docs/02-architecture.md#35-the-current-user-seam-day-3--day-5) and [auth details](../docs/04-api-contract.md#2-authentication-details).

## Business context
This is the moment the API becomes actually secure: until now anyone who knows a header value could pretend to be any user. Without the global guard, every endpoint built so far stays open, and later issues (roles, permissions, route protection in the UI) cannot be trusted.

## Technical requirements
1. Install and configure `passport`, `@nestjs/passport` and `passport-jwt`. Create `JwtStrategy` that extracts the token from the cookie (name from config; `cookie-parser` is already set up in #03).
2. In `validate(payload)`, load the user **and** the membership for `payload.orgId` from the database on **every request**, reject when the user or membership does not exist or the user is inactive, and return an `AuthUser` with the same shape as the stub: `{ id, email, fullName, organizationId, role }`. Role comes from the database, not from the token.
3. Create `JwtAuthGuard` and register it **globally** with the `APP_GUARD` provider.
4. Create the `@Public()` decorator (in `common/decorators/`) and make the guard skip routes marked with it. Apply it to health (contract endpoint 1), register (2) and login (3).
5. **Delete** the dev stub guard, the `x-dev-user-id` handling, its Swagger API-key header and any "removed in #21" comments. Do not touch controllers or services except to add `@Public()`.
6. Configure Swagger for cookie authentication (`addCookieAuth` with the cookie name) so you can test protected endpoints after logging in.
7. Unauthenticated requests return the standard error body with status `401`.

## References
- [Architecture: the "current user" seam (stub, then JwtStrategy)](../docs/02-architecture.md#35-the-current-user-seam-day-3--day-5)
- [Architecture: cross-cutting setup](../docs/02-architecture.md#34-cross-cutting-setup-maints)
- [API contract: authentication details](../docs/04-api-contract.md#2-authentication-details)
- [API contract: status codes](../docs/04-api-contract.md#12-http-methods-and-status-codes)
- [Requirements: US-A5 protected routes](../docs/01-requirements.md)
- [Mentor guide, Day 5 pitfalls](../docs/09-mentor-guide.md) (read after you finish: `@Public()` forgotten, role trusted from token)

## Implementation hints
- **Guard vs strategy:** Passport's *strategy* knows how to find and verify a token and returns the user; the *guard* (`AuthGuard('jwt')`) runs the strategy. Your global `JwtAuthGuard` extends it and adds one thing: "skip when the route is marked `@Public()`". `Reflector.getAllAndOverride` reads the marker from the handler and the class.
- **`@Public()` is only metadata** (a label saved with `SetMetadata`). The guard reads it at request time.
- **Cookie extractor:** `ExtractJwt.fromExtractors([...])` takes a small function that reads `req.cookies[name]`. Make sure it returns `null` (not throws) when the cookie is missing.
- **Decide what 401 versus 403 means for a deactivated user.** Login (#20) answers `403 "Account is deactivated"` because the person is trying to sign in. A request that arrives with an old token from a deactivated user uses `401`, which the frontend treats as "log in again" (and there they see the real reason). Write this decision into a code comment in the strategy.
- **The proof of good design:** the stub returned an `AuthUser`; the strategy returns the same type. If you find yourself editing a service to make it compile, stop and ask the mentor.
- **Test in a browser or with `curl -c cookies.txt -b cookies.txt`** to keep cookies between calls.
- Forgetting `@Public()` on login is the classic mistake: nobody can log in because login needs a login.

## Acceptance criteria
- [ ] Without any cookie, every endpoint except contract endpoints 1, 2 and 3 returns `401` in the standard error shape (check at least: `GET /projects`, `GET /tasks/:id`, `GET /users`, `GET /dashboard`, `GET /auth/me`, `POST /auth/logout`).
- [ ] `GET /api/v1/health`, `POST /auth/register` and `POST /auth/login` work without a cookie.
- [ ] After `POST /auth/login` as `admin@acme.test`, `GET /auth/me` and `GET /projects` return `200` using only the cookie (no custom header).
- [ ] A cookie with a garbage value, an expired token, or a token signed with a different secret returns `401`.
- [ ] A valid token whose user was deactivated in the database (`is_active=false`) returns `401` on the very next request (no waiting for token expiry).
- [ ] A valid token whose user or membership was deleted returns `401`.
- [ ] If an admin's role is changed in the database from `ADMIN` to `MEMBER`, `GET /auth/me` immediately shows `MEMBER` (role is read from the database, not the token).
- [ ] Sending the old `x-dev-user-id` header with no cookie returns `401`: the stub no longer exists.
- [ ] Searching the whole `backend/` folder for `x-dev-user-id` and for the stub guard's class name finds nothing (include the search result in the PR).
- [ ] The diff of this PR touches no business logic: services and controllers change only by gaining `@Public()` (state which files in the PR).
- [ ] Logging in as Bob and requesting an Acme project still returns `404` (tenant isolation still works with real auth).
- [ ] Swagger UI at `/api/docs` shows cookie authentication; after logging in through Swagger, protected endpoints can be called without extra setup, and public ones are not marked as requiring auth.
- [ ] No hard-coded secret in code; `JWT_SECRET` and the cookie name come from `ConfigService`.
- [ ] PR description lists the exact requests (Swagger or curl) a reviewer can run to verify, with expected responses.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #21`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
Create:
- `backend/src/modules/auth/jwt.strategy.ts` (cookie extractor and `validate`)
- `backend/src/common/guards/jwt-auth.guard.ts` (skips routes marked `@Public()`)
- `backend/src/common/decorators/public.decorator.ts`

Modify (start after #20 is merged; you own #20 too):
- `backend/src/app.module.ts`: register `JwtAuthGuard` with `APP_GUARD`. Intern B adds `RolesGuard` in #22 only after this PR is merged.
- `backend/src/modules/auth/auth.module.ts` (provide the strategy) and `auth.controller.ts` (`@Public()` on register and login)
- The health controller (`@Public()`), `backend/src/main.ts` (Swagger cookie auth, remove the dev-header API key) and `backend/package.json` (passport packages)
- Delete the dev stub guard from #13 and its `x-dev-user-id` handling.

Do not touch: business logic in services and controllers (only `@Public()` is allowed), `RolesGuard` and `@Roles` (#22).

## Out of scope
- Role checks (`@Roles`, `RolesGuard`): #22.
- Task and comment ownership rules: #24.
- Refresh tokens, CSRF tokens, rate limiting.
- Frontend 401 handling (Day 6).
