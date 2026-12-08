---
id: 44
title: "test(backend): AuthService, RolesGuard and an auth→task e2e test"
day: 9
priority: P1
type: testing
labels: [P1, testing, day-9]
milestone: "Week 2 – Frontend and Integration"
assignee: B
reviewer: A
hours: 2.5
depends_on: [22, 21]
stories: [US-A1, US-A2, US-A5]
branch: feature/44-auth-roles-guard-e2e-tests
pr_title: "test(backend): AuthService, RolesGuard and an auth→task e2e test"
---

## Description
Security code is where silent bugs hurt most, so it deserves tests. This issue has two parts. First, **unit tests** (small, fast, no database) for `AuthService` and `RolesGuard`. Second, one **end-to-end (e2e) test**: it starts the real Nest app, sends real HTTP requests with Supertest and talks to a real but separate **test database**, following a user journey from register to "another organization cannot see my data". Auth is described in [04 - API contract, section 2](../docs/04-api-contract.md#2-authentication-details) and was built in issues #20, #21 and #22.

## Business context
Login and role checks are the front door of the product: a bug here can let the wrong person in or lock the right person out. These tests protect the security rules for every future change and prove the "another organization sees nothing" promise from start to finish.

## Technical requirements
1. **AuthService unit tests** (`auth.service.spec.ts`, mocked `PrismaService` and `JwtService`):
   - register with an email that already exists -> `409`;
   - login with a wrong password and login with an unknown email -> both `401` with the **same** message `Invalid email or password`;
   - login of a deactivated user (`isActive = false`) -> `403` `Account is deactivated`;
   - a successful register stores a bcrypt hash, never the plain password.
2. **RolesGuard unit tests** (`roles.guard.spec.ts`): build a fake `ExecutionContext` and a fake `Reflector`. Cases: endpoint without `@Roles` lets everyone in; `@Roles('ADMIN')` lets an admin in; the same endpoint rejects a member with `403`.
3. **Test database**: create a second database (for example `teamdesk_test`) in the same Docker Postgres container. Add `backend/.env.test.example` with placeholder values and a git-ignored `.env.test`. Apply migrations to it with `prisma migrate deploy`.
4. **e2e test** in `backend/test/auth-tasks.e2e-spec.ts`, using one Supertest `agent` per user so cookies are kept. The journey:
   1. register an admin and a new organization (contract endpoint 2) and check the `teamdesk_token` cookie is `HttpOnly`;
   2. admin creates a project (endpoint 8);
   3. a member of the same organization exists (create the user and membership with Prisma in a test helper, because the add-member endpoint 24 is optional issue #23) and logs in (endpoint 3);
   4. member tries to create a project -> `403`;
   5. member creates a task in that project (endpoint 14);
   6. member lists tasks with `?status=TODO` (endpoint 13) and sees the task;
   7. a second user, registered in a different organization, requests the project and the task list -> `404`.
5. The e2e app must be configured like the real app (global prefix `api/v1`, `ValidationPipe`, exception filter, cookie-parser). Avoid copying the setup; ask your mentor whether a small shared `configureApp(app)` helper is acceptable.
6. Reset data between runs (delete rows in foreign-key-safe order, or use unique emails per run) and add `npm run test:e2e`. Document how to run everything in `backend/README.md`.

## References
- [04 - API contract: authentication details](../docs/04-api-contract.md#2-authentication-details)
- [04 - API contract: endpoints table](../docs/04-api-contract.md#4-endpoints) (the numbers in requirement 4 are contract endpoint numbers, not issue numbers)
- [04 - API contract: error response](../docs/04-api-contract.md#13-error-response-all-errors)
- [01 - Requirements: US-A1, US-A2, US-A5 and tenant isolation](../docs/01-requirements.md#3-business-rules-summary)
- [02 - Architecture: environment variables](../docs/02-architecture.md#37-environment-variables--backend-backendenvexample)

## Implementation hints
- **Unit vs e2e:** a unit test checks one class with fake dependencies and runs in milliseconds. An e2e test checks the whole stack (HTTP, guards, pipes, database) and is slower but catches wiring mistakes that unit tests cannot see.
- To fake an `ExecutionContext` you only need the methods your guard calls (`switchToHttp().getRequest()`, `getHandler()`, `getClass()`). A small helper that builds it keeps the tests readable.
- `Test.createTestingModule({ imports: [AppModule] })` then `app.init()` builds the real app. Remember to call `app.close()` in `afterAll`, otherwise Jest hangs.
- With Supertest, `request.agent(app.getHttpServer())` remembers cookies between calls, like a browser. Use one agent per person.
- Order matters when cleaning the database: delete comments, tasks, projects, memberships, then users and organizations (see the delete behaviour in [03 - Database design](../docs/03-database-design.md#5-delete-behaviour-referential-actions)).
- Mock bcrypt only if the tests are slow; otherwise use the real library with the default cost, it is fine for a few tests.
- Pitfall: an e2e test that passes because the response is `401` for the wrong reason. Always assert the status **and** one fact about the body.

## Acceptance criteria
- [ ] `npm test` passes and includes the AuthService and RolesGuard specs, covering every case in requirements 1 and 2.
- [ ] The unknown-email and wrong-password tests assert the identical message `Invalid email or password`.
- [ ] `npm run test:e2e` passes from a clean checkout following only the README steps (peer-verify on the other intern's machine).
- [ ] The e2e test asserts: register returns `201` and sets an `HttpOnly` cookie; member creating a project gets `403`; the filtered list returns the created task; the other organization gets `404` for the project's task list.
- [ ] The e2e test runs against the test database only. It refuses to start (clear error) if `DATABASE_URL` does not point to the test database, so it can never wipe your development data.
- [ ] Running `npm run test:e2e` twice in a row passes both times.
- [ ] `.env.test` is git-ignored; `.env.test.example` contains placeholders only; no secrets are committed.
- [ ] PR description lists the exact commands a reviewer can run (`npm test`, `npm run test:e2e`) and the expected result.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #44`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `backend/src/modules/auth/auth.service.spec.ts` (unit test, mocked Prisma and Jwt).
- Create `backend/src/common/guards/roles.guard.spec.ts` (unit test with a fake `ExecutionContext`).
- Create `backend/test/auth-tasks.e2e-spec.ts` plus a small helper `backend/test/helpers/reset-db.ts` (clean data in foreign-key-safe order).
- Create `backend/.env.test.example` (placeholders only) and add `.env.test` to `backend/.gitignore`.
- Modify `backend/test/jest-e2e.json` and `backend/package.json` (script `test:e2e`) if the Nest defaults need it. #43 (Intern A) may also touch `package.json`; whoever merges second rebases.
- Modify `backend/README.md` (append a "Running tests" section).
- Only if the mentor agrees to a shared `configureApp(app)` helper: create `backend/src/common/configure-app.ts` and make a small edit to `main.ts` last, after the rest of the PR is approved.

Do not touch: `tasks.service.ts` and the tasks specs (#43), `auth.service.ts` and `roles.guard.ts` themselves (owned by #20 and #22; write a `bug` issue if you find a problem).

## Out of scope
- Tests for the tasks module (issue #43) or the frontend.
- Testing every endpoint end to end; one good journey is enough.
- Setting up CI (there is none in this project).
- Fixing bugs you find. Log them as `bug` issues (see issue #46).
