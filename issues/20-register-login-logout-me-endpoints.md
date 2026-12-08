---
id: 20
title: "feat(auth): register, login, logout and me endpoints"
day: 5
priority: P0
type: backend
labels: [P0, backend, day-5]
milestone: "Week 1 – Backend and Architecture"
assignee: A
reviewer: B
hours: 4
depends_on: [16]
stories: [US-A1, US-A2, US-A3, US-A4]
branch: feature/20-register-login-logout-me-endpoints
pr_title: "feat(auth): register, login, logout and me endpoints"
---

## Description
Until now the API trusts a development header to know who is calling. Today the real thing begins: people create an account, log in and get a **JWT** (a signed token that proves who you are) stored in an **httpOnly cookie** (a cookie that JavaScript in the browser cannot read, which protects it from script-injection attacks). This issue builds the four auth endpoints (contract endpoints 2 to 5). The guard that *checks* the cookie on every request is the next issue (#21); here you only create and clear it. See [the API contract, auth endpoints](../docs/04-api-contract.md#42-auth) and [auth details](../docs/04-api-contract.md#2-authentication-details).

## Business context
Without real accounts nobody can sign up or log in, and the API cannot know who is calling. This issue gives every later feature (permissions, the login and register pages, the current user in the header) something real to rely on.

## Technical requirements
1. Create `AuthModule`, `AuthController`, `AuthService` in `backend/src/modules/auth/` and configure `JwtModule` from `ConfigService` (`JWT_SECRET`, `JWT_EXPIRES_IN`). No secret in the code.
2. DTOs: `RegisterDto` (`fullName` 2 to 100, `email` valid and at most 255, `password` 8 to 72 with at least one letter and one digit, `organizationName` 2 to 100) and `LoginDto`.
3. **Contract endpoint 2, `POST /auth/register`**: in **one database transaction** create the user, the organization and an `ADMIN` membership. Trim and lowercase the email. Hash the password with bcrypt (at least 10 rounds). Return `201` + `CurrentUserDto` and set the cookie.
4. **Contract endpoint 3, `POST /auth/login`**: return `200` + `CurrentUserDto` and set the cookie. Use the user's first (oldest) membership.
5. **Contract endpoint 4, `POST /auth/logout`**: return `204` and clear the cookie (`Max-Age=0`).
6. **Contract endpoint 5, `GET /auth/me`**: return `200` + `CurrentUserDto` (id, email, fullName, `organization {id, name}`, role) for the current `AuthUser`.
7. JWT payload is exactly `{ sub: userId, orgId: organizationId }`.
8. Cookie: name from config (`COOKIE_NAME`, default `teamdesk_token`), `HttpOnly`, `SameSite=Lax`, `Path=/`, `Max-Age` of 7 days from config, `Secure` only when `NODE_ENV=production`. Set it through `@Res({ passthrough: true })` in the controller, but keep the controller thin by calling a small cookie helper (one place that builds the options).
9. Swagger decorators on all four endpoints and DTOs.

## References
- [API contract: auth endpoints (contract endpoints 2 to 5)](../docs/04-api-contract.md#42-auth)
- [API contract: authentication details (cookie, JWT payload, AuthUser)](../docs/04-api-contract.md#2-authentication-details)
- [Requirements: US-A1 to US-A4](../docs/01-requirements.md)
- [Architecture: the "current user" seam](../docs/02-architecture.md#35-the-current-user-seam-day-3--day-5) and [environment variables](../docs/02-architecture.md#37-environment-variables--backend-backendenvexample)
- [Architecture: security checklist](../docs/02-architecture.md#7-security-checklist-reviewers-use-this)

## Implementation hints
- **bcrypt:** never store passwords; store a *hash* (a one-way scramble). bcrypt adds a random "salt" so equal passwords give different hashes, and its cost factor (rounds) makes guessing slow. bcrypt only reads the first 72 bytes, which is why the contract caps the password at 72.
- **Same message for two cases:** if "unknown email" and "wrong password" gave different answers, an attacker could learn which emails are registered. Compare the password only when a user was found, but return the same message either way.
- **Order of login checks:** find user, check password, *then* check `isActive`. Telling someone their account is deactivated before proving they know the password leaks information.
- **Transaction:** `prisma.$transaction(async (tx) => { ... })`: everything inside succeeds together or is rolled back. Use `tx`, not `this.prisma`, inside it.
- **`@Res({ passthrough: true })`** lets you set a cookie while Nest still serialises the returned value. Without `passthrough` Nest stops handling the response and the body is never sent.
- **JWT payload** is only *signed*, not secret; anyone can read it. Keep it minimal. #21 will load the user from the database on every request, so role changes apply immediately.
- To test the cookie in Swagger UI, log in there, then inspect the browser's dev tools (Application tab, Cookies). The Swagger page is on the same host as the API.
- Until #21 is merged, protected-looking endpoints are still guarded by the dev header; that is expected.

## Acceptance criteria
- [ ] Register with valid data returns `201`, a `CurrentUserDto` body with `role: "ADMIN"` and the new organization's name, and a `Set-Cookie` header containing `teamdesk_token=`, `HttpOnly`, `SameSite=Lax`, `Path=/` and `Max-Age=604800`.
- [ ] The response and logs never contain `passwordHash` or the plain password; the stored hash starts with `$2` (bcrypt) in Prisma Studio.
- [ ] Register with `Alice@Acme.test ` (capitals, trailing space) for an existing `alice@acme.test` returns `409`; the stored email of a new user is lowercase and trimmed.
- [ ] Register with a short password (`abc123`), a password with no digit, no letter, longer than 72 characters, an invalid email or missing `organizationName` returns `400` with `details` per field.
- [ ] If creating the membership fails, nothing is left behind: no user and no organization row from the same request (explain the transaction in the PR).
- [ ] Login as `admin@acme.test` / `Password123` returns `200`, `CurrentUserDto` and the cookie; the cookie's JWT payload (decode at jwt.io or in a test) contains `sub` and `orgId` and nothing else sensitive.
- [ ] Login with a wrong password and login with an unknown email both return `401` with the identical message `"Invalid email or password"`.
- [ ] Login for a deactivated user (set `is_active=false` in Prisma Studio) with the **correct** password returns `403` `"Account is deactivated"`; with a wrong password it still returns `401`.
- [ ] Login with a missing or malformed field returns `400`.
- [ ] `POST /auth/logout` returns `204` with an empty body and a `Set-Cookie` that expires the cookie (`Max-Age=0`).
- [ ] `GET /auth/me` (using the dev stub header until #21) returns `200` with exactly `id, email, fullName, organization { id, name }, role`.
- [ ] The cookie `Secure` flag is absent in development and present when `NODE_ENV=production` (unit test or documented manual check).
- [ ] The app does not start when `JWT_SECRET` is missing (config validation from #03 still works).
- [ ] The controller has no `if` rules and no Prisma calls; hashing, token creation and the transaction live in `AuthService`.
- [ ] All four endpoints are documented in Swagger including the `Set-Cookie` behaviour and `400/401/403/409` responses.
- [ ] PR description lists the exact requests (Swagger or curl) a reviewer can run to verify, with expected responses.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #20`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
Create:
- `backend/src/modules/auth/auth.module.ts`, `auth.controller.ts`, `auth.service.ts`
- `backend/src/modules/auth/auth-cookie.helper.ts` (the one place that builds the cookie options)
- `backend/src/modules/auth/dto/register.dto.ts`, `login.dto.ts`, `current-user.dto.ts`

Modify:
- `backend/src/app.module.ts`: add one import line for `AuthModule` (shared file: edit only that line; rebase and keep other lines).
- `backend/package.json`: add `@nestjs/jwt` and `bcrypt` (and their types); if the lockfile conflicts, rebase and reinstall.
- `backend/.env.example`: only if `JWT_SECRET`, `JWT_EXPIRES_IN` or `COOKIE_NAME` are missing.

Do not touch: `modules/users/` (#15, optional #23), `jwt.strategy.ts` and the global guard (#21 creates them next), tasks, comments and dashboard modules.

## Out of scope
- Reading the cookie and protecting endpoints (the JWT guard, `@Public()`, removing the dev stub): #21.
- Role checks: #22. Admin adding members: the optional issue #23.
- Refresh tokens, password reset, email verification, rate limiting.
- The login and register pages (Day 6/7).
