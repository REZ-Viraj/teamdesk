---
id: 3
title: "chore(backend): scaffold NestJS app"
day: 1
priority: P0
type: backend
labels: [P0, backend, day-1]
milestone: "Week 1 – Backend and Architecture"
assignee: A
reviewer: B
hours: 2.5
depends_on: [1]
stories: []
branch: feature/3-scaffold-nestjs-app
pr_title: "chore(backend): scaffold NestJS app"
---

## Description
This issue creates the empty-but-correct backend that every later backend issue builds on. It follows the layout from [02 Architecture](../docs/02-architecture.md#2-repository-structure): one NestJS app in `/backend`, a global URL prefix `api/v1`, validated configuration, API docs at `/api/docs` and a first endpoint, the health check (contract endpoint 1, see [04 API contract](../docs/04-api-contract.md#4-endpoints)).

## Business context
Every later backend issue adds endpoints to this app, so both interns write against the same rules from the first line. Validated configuration, CORS and request validation catch mistakes such as a missing secret at startup instead of in the middle of a demo.

## Technical requirements
1. Generate the project inside `/backend` with the Nest CLI using **npm**. Remove the sample "Hello World" controller and service.
2. Turn on TypeScript `"strict": true` in `tsconfig.json` and fix whatever the compiler then reports.
3. **Config module:** use `@nestjs/config` (global) with a validation step at startup so the app **refuses to boot** if a variable is missing or invalid. Variables are listed in [02 section 3.7](../docs/02-architecture.md#37-environment-variables--backend-backendenvexample): `NODE_ENV`, `PORT`, `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `FRONTEND_URL`, `COOKIE_NAME`. Read values through `ConfigService`, never through `process.env` scattered in the code.
4. In `main.ts` (see [02 section 3.4](../docs/02-architecture.md#34-cross-cutting-setup-maints)):
   - global prefix `api/v1`;
   - global `ValidationPipe` with `whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`;
   - CORS limited to `FRONTEND_URL` with `credentials: true`;
   - `cookie-parser` middleware;
   - Swagger UI served at `/api/docs` (title "TeamDesk API").
5. **HealthModule** (in `src/modules/health/`) with `GET /api/v1/health` returning `{ "status": "ok" }` and Swagger decorators (`@ApiTags('Health')`, response description).
6. Create the folder skeleton from doc 02 section 2 under `backend/src`: `config/`, `common/{decorators,dto,filters,guards,types}/`, `prisma/`, `modules/`. Empty folders need a `.gitkeep` file.
7. Commit `backend/.env.example` with placeholders only; make sure `backend/.env` is ignored by Git.

## References
- [02 Architecture, sections 2, 3.1, 3.4, 3.7](../docs/02-architecture.md#2-repository-structure)
- [04 API contract, contract endpoint 1 (Health)](../docs/04-api-contract.md#4-endpoints)
- [07 Code quality, backend rules](../docs/07-code-quality-standards.md#4-backend-rules)

## Implementation hints
- **Validation at startup** is the "fail loudly and early" principle from [07 section 1](../docs/07-code-quality-standards.md#1-principles): a crash on boot with a clear message beats a mysterious bug an hour later. Libraries such as Joi or class-validator can check the variables; pick one and keep the schema in `src/config/`.
- `whitelist` removes unknown properties and `forbidNonWhitelisted` turns them into a 400 error. `transform` converts plain objects into DTO class instances and query strings into numbers.
- Swagger's own path is configured separately from the global prefix, so `/api/docs` is **not** under `/api/v1`.
- Check CORS with `curl -i -H "Origin: http://localhost:3000" http://localhost:4000/api/v1/health` and read the response headers.
- Keep `main.ts` short and readable: one line per concern.

## Acceptance criteria
- [ ] `npm run start:dev` in `/backend` boots without errors and listens on the `PORT` from the environment (4000 by default).
- [ ] `GET http://localhost:4000/api/v1/health` returns **200** with body `{"status":"ok"}`.
- [ ] `GET http://localhost:4000/health` (without prefix) and `GET http://localhost:4000/api/v1/unknown` both return **404**.
- [ ] `http://localhost:4000/api/docs` shows Swagger UI with the Health endpoint listed under a "Health" tag.
- [ ] Removing `JWT_SECRET` (or `DATABASE_URL`) from `backend/.env` makes the app **fail at startup** with an error that names the missing variable; restoring it makes the app boot again.
- [ ] A request with header `Origin: http://localhost:3000` gets `Access-Control-Allow-Origin: http://localhost:3000` and `Access-Control-Allow-Credentials: true`; a request with `Origin: http://evil.test` gets no allow-origin header (check with `curl -i -H "Origin: ..."`).
- [ ] `tsconfig.json` has `"strict": true`; `npm run build` passes with no errors.
- [ ] The folder skeleton from doc 02 section 2 exists, `backend/.env.example` lists all seven variables with placeholder values, and `backend/.env` is not tracked by Git.
- [ ] No `process.env` access outside the config/validation code (search the repo to prove it).
- [ ] PR description lists the exact requests (Swagger or curl) a reviewer can run to verify, with expected responses.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #3`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create the Nest project in `backend/` with the CLI (`backend/package.json`, `backend/tsconfig.json`, `backend/nest-cli.json`).
- Create `backend/src/main.ts` and `backend/src/app.module.ts` (later issues #12, #13 and #14 edit them only after this PR is merged).
- Create `backend/src/config/` with the environment validation and typed config files.
- Create `backend/src/modules/health/health.module.ts` and `backend/src/modules/health/health.controller.ts`.
- Create `backend/.env.example` with all seven variables.
- Create `.gitkeep` files in the empty folders `backend/src/common/{decorators,dto,filters,guards,types}/`, `backend/src/prisma/` and `backend/test/`.
- Modify the root `.gitignore` only if `backend/.env` is not already covered.

Do not touch: `frontend/` (#4), `docker-compose.yml` (#2), ESLint/Prettier/hook setup (#5), `backend/README.md` (#6).

## Out of scope
- Prisma, database access or any table (issues #07 onward). `DATABASE_URL` is only validated, not used yet.
- The global exception filter (issue #12), authentication (issues #20, #21) and pagination helpers (issue #13).
- ESLint rule tightening and commit hooks (issue #05).
