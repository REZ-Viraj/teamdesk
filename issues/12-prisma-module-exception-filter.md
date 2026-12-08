---
id: 12
title: "feat(backend): PrismaModule and global exception filter"
day: 3
priority: P0
type: backend
labels: [P0, backend, day-3]
milestone: "Week 1 – Backend and Architecture"
assignee: A
reviewer: B
hours: 3
depends_on: [9]
stories: []
branch: feature/12-prisma-module-exception-filter
pr_title: "feat(backend): PrismaModule and global exception filter"
---

## Description
Two pieces of plumbing that every endpoint will rely on. First, a `PrismaModule` / `PrismaService` so any service can talk to the database through **dependency injection** (Nest creates the object for you and hands it to whoever asks for it). Second, a **global exception filter**: one class that catches every error in the app and turns it into the single error JSON shape defined in [04 API contract, section 1.3](../docs/04-api-contract.md#13-error-response-all-errors). Without it each endpoint would invent its own error format.

## Business context
The frontend and every API user need errors that look the same everywhere and never leak internals. Without one global filter each endpoint would invent its own error format, the UI would need special cases, and a stack trace in a response would be a security risk.

## Technical requirements
1. **PrismaModule** in `src/prisma/`: a `@Global()` module exporting `PrismaService`, which extends `PrismaClient`, connects when the module starts (`onModuleInit`) and disconnects cleanly when the app shuts down. Enable Nest's shutdown hooks in `main.ts`. Import `PrismaModule` once in `AppModule`.
2. **AllExceptionsFilter** in `src/common/filters/all-exceptions.filter.ts`, registered globally in `main.ts`. It must produce this shape for every error: `statusCode`, `error` (the HTTP reason, e.g. "Not Found"), `message`, `details` (only for validation errors), `path` (the request URL) and `timestamp` (ISO string).
3. Handle three families of errors:
   - Nest `HttpException` (and subclasses such as `NotFoundException`): keep its status and message;
   - Prisma "known request errors": code **P2002** (unique constraint) becomes **409**, code **P2025** (record not found) becomes **404**, each with a short human-readable message of your choice (document it in a comment);
   - anything else: **500** with the generic message `"Internal server error"`. The response must **never** contain a stack trace, SQL or Prisma internals. Log the full error server-side with the Nest `Logger` (never `console.log`).
4. **Validation errors:** give the global `ValidationPipe` (from issue #03) a custom `exceptionFactory` that throws a 400 with `message: "Validation failed"` and `details: [{ field, messages }]`, where `messages` is the list of failed rules for that field. Nested objects should use a dotted field name (for example `address.city`). The filter passes `details` through.
5. Test everything with temporary code (a throwaway controller with a validated DTO, a `ParseUUIDPipe` route and routes that throw on purpose). **Delete that code before committing** and describe in the PR how you tested.

## References
- [04 API contract, section 1.3: error response](../docs/04-api-contract.md#13-error-response-all-errors) and [section 1.2: status codes](../docs/04-api-contract.md#12-http-methods-and-status-codes)
- [02 Architecture, section 3.4: cross-cutting setup](../docs/02-architecture.md#34-cross-cutting-setup-maints)
- [07 Code quality, backend rules 6, 7 and 9](../docs/07-code-quality-standards.md#4-backend-rules)

## Implementation hints
- An **exception filter** is a Nest class marked with `@Catch()` that receives any thrown error plus the HTTP context (request and response). Catching with no argument means "catch everything".
- Check what kind of error you got with `instanceof`: first `HttpException`, then `Prisma.PrismaClientKnownRequestError` (its `.code` field holds `P2002`, `P2025`, ...), then the fallback.
- `ValidationPipe` errors arrive as `ValidationError` objects with `property`, `constraints` (a map of rule name to message) and `children` for nested objects. Flatten them recursively.
- Nest's `exceptionFactory` receives that array of `ValidationError`; returning a `BadRequestException` with your own body is the supported way to customise it.
- Why hide stack traces? They reveal file paths, library versions and sometimes SQL, which help attackers. Server logs are the right place for them.
- A snippet to illustrate the idea (not the solution):
  ```ts
  if (exception instanceof HttpException) { /* keep status, normalise message */ }
  else if (exception instanceof Prisma.PrismaClientKnownRequestError) { /* map code to status */ }
  else { /* log it, answer 500 */ }
  ```

## Acceptance criteria
- [ ] `GET /api/v1/does-not-exist` returns **404** with exactly these keys: `statusCode` (404), `error` ("Not Found"), `message` (a string), `path` ("/api/v1/does-not-exist"), `timestamp` (ISO-8601 UTC string); there is **no** `details` key.
- [ ] A request with an invalid body (for example a required field missing and a field that is too short) returns **400** with `message: "Validation failed"` and `details` as a list of `{ "field": "...", "messages": ["..."] }` items, one item per failing field.
- [ ] A body containing an unknown field returns **400**, and `details` mentions that field (for example "property x should not exist").
- [ ] A route that uses `ParseUUIDPipe` with `/not-a-uuid` returns **400** with a string `message` and no `details`.
- [ ] A Prisma unique violation (P2002) is returned as **409** and a Prisma "record not found" (P2025, for example `update` on a missing id) as **404**, both in the standard shape.
- [ ] An unexpected `throw new Error('boom')` returns **500** with `message: "Internal server error"`; the response body contains no stack trace, SQL or the word "Prisma", while the server log contains the full stack.
- [ ] `PrismaService` can be injected into a service of another module **without** importing `PrismaModule` there (because it is global); the app starts, connects to the database and shuts down without hanging when stopped with Ctrl+C.
- [ ] The filter is registered globally in one place; there is no `try/catch` in any controller or service added in this PR.
- [ ] The temporary test code is removed; `git diff` contains no test controller and no `console.*` calls.
- [ ] PR description lists the exact requests (Swagger or curl) a reviewer can run to verify, with expected responses.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #12`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `backend/src/prisma/prisma.module.ts` and `backend/src/prisma/prisma.service.ts`.
- Create `backend/src/common/filters/all-exceptions.filter.ts`.
- Create `backend/src/common/filters/validation-exception.factory.ts` (the `exceptionFactory` for the `ValidationPipe`).
- Modify `backend/src/main.ts`: register the filter, the custom `exceptionFactory` and shutdown hooks (file created in #3; #13 edits it after this PR is merged).
- Modify `backend/src/app.module.ts`: import `PrismaModule` once (file created in #3; #13 and #14 append after this PR is merged).
- Test code (a throwaway controller) must be created locally and deleted before you commit.

Do not touch: `backend/src/common/dto/`, `backend/src/common/decorators/` and `backend/src/common/guards/` (#13), and everything in `backend/src/modules/`.

## Out of scope
- Domain-specific messages such as "Project not found" (each service throws its own exception with its own message; the filter only formats them).
- Authentication errors from guards (issues #20 and #21) and permission errors (issue #24).
- Request logging, correlation IDs or external log services.
- Error shapes for non-HTTP contexts (WebSockets, schedulers).
