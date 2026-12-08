# 02 – Architecture

## 1. Style: modular monolith

TeamDesk is **one backend application** (NestJS) and **one frontend application** (Next.js) plus one database. Inside the backend, code is divided into **feature modules** that own their controllers, services and DTOs. Modules talk to each other only through exported services — never by reaching into another module's files or tables ad hoc.

Why not microservices? Deployment, networking and data-consistency overhead with zero benefit at this size. A well-structured modular monolith can be split later if needed.

```
 Browser ──HTTP──▶ Next.js (:3000)  ──REST + cookie──▶  NestJS (:4000)  ──Prisma──▶  PostgreSQL (:5432)
  React UI          App Router, TanStack Query           /api/v1, Swagger              docker compose
```

The browser calls the NestJS API **directly** (the cookie is set by NestJS). Next.js is used for routing, layouts, route protection (middleware) and rendering UI — **not** as a second backend. Do not create Next.js API routes for business logic.

## 2. Repository structure

```
/
├─ docker-compose.yml
├─ README.md
├─ backend/
│  ├─ prisma/
│  │  ├─ schema.prisma
│  │  ├─ migrations/
│  │  └─ seed.ts
│  ├─ src/
│  │  ├─ main.ts                    # bootstrap: prefix, pipes, filters, cors, cookie-parser, swagger
│  │  ├─ app.module.ts
│  │  ├─ config/                    # typed env config + validation
│  │  ├─ common/                    # cross-cutting code, NO business logic
│  │  │  ├─ decorators/             # @CurrentUser, @Roles, @Public
│  │  │  ├─ dto/                    # PaginationQueryDto, PaginatedResponse helper
│  │  │  ├─ filters/                # AllExceptionsFilter
│  │  │  ├─ guards/                 # JwtAuthGuard, RolesGuard
│  │  │  └─ types/                  # AuthUser
│  │  ├─ prisma/                    # PrismaModule + PrismaService (global)
│  │  └─ modules/
│  │     ├─ auth/                   # controller, service, strategy, dto
│  │     ├─ users/
│  │     ├─ projects/
│  │     ├─ tasks/
│  │     ├─ comments/
│  │     └─ dashboard/
│  ├─ test/                         # e2e tests
│  ├─ .env.example
│  └─ package.json
└─ frontend/
   ├─ src/
   │  ├─ app/                       # Next.js App Router: routes, layouts ONLY (thin)
   │  │  ├─ (auth)/login/page.tsx
   │  │  ├─ (auth)/register/page.tsx
   │  │  ├─ (app)/layout.tsx        # app shell (sidebar + header)
   │  │  ├─ (app)/dashboard/page.tsx
   │  │  ├─ (app)/projects/page.tsx
   │  │  ├─ (app)/projects/[projectId]/page.tsx
   │  │  ├─ (app)/tasks/[taskId]/page.tsx
   │  │  ├─ (app)/users/page.tsx
   │  │  ├─ layout.tsx, providers.tsx, not-found.tsx, error.tsx
   │  ├─ features/                  # one folder per business feature
   │  │  ├─ auth/        { api.ts, hooks.ts, schemas.ts, types.ts, components/ }
   │  │  ├─ dashboard/
   │  │  ├─ projects/
   │  │  ├─ tasks/
   │  │  ├─ comments/
   │  │  └─ users/
   │  ├─ components/
   │  │  ├─ ui/                    # shadcn/ui primitives (generated)
   │  │  ├─ layout/                # Sidebar, Header, PageHeader
   │  │  └─ shared/                # DataTable, Pagination, EmptyState, ErrorState, ConfirmDialog, FormField, StatusBadge...
   │  ├─ lib/
   │  │  ├─ api-client.ts          # THE single fetch wrapper
   │  │  ├─ query-client.ts
   │  │  ├─ query-keys.ts
   │  │  └─ utils.ts, format.ts
   │  ├─ hooks/                    # generic hooks (useDebounce, useUrlFilters)
   │  └─ middleware.ts             # route protection
   ├─ .env.example
   └─ package.json
```

## 3. Backend architecture

### 3.1 Layers and responsibilities

```
 HTTP request
     │
     ▼
 ┌────────────┐  validates input via DTO + pipes, calls ONE service method,
 │ Controller │  returns result. NO business logic, NO Prisma calls.
 └─────┬──────┘
       ▼
 ┌────────────┐  business rules, permission checks, tenant scoping,
 │  Service   │  transactions, mapping to response DTOs. The only layer that calls Prisma.
 └─────┬──────┘
       ▼
 ┌────────────┐  PrismaService (injected). Queries live inside services
 │   Prisma   │  (no separate repository layer in the MVP — see decision D3).
 └─────┬──────┘
       ▼
   PostgreSQL
```

| Piece | Responsibility | Must NOT |
|---|---|---|
| **Controller** | Route, HTTP verb, status code, Swagger decorators, extract `@CurrentUser()`, `@Param`, `@Body`, `@Query` | Contain `if` business rules, call Prisma, build Prisma queries |
| **DTO** (`*.dto.ts`) | Describe & validate request shape (class-validator) and Swagger schema; response DTOs/mappers describe output | Contain logic |
| **Service** | Business rules, authorization checks that depend on data (ownership), scoping by `organizationId`, Prisma calls, throwing Nest exceptions (`NotFoundException`…) | Know about HTTP (`req`, `res`), cookies |
| **Guard** | Cross-cutting access control (JWT valid? role allowed?) | Query business data beyond loading the user |
| **Filter** | Convert any exception into the standard error JSON | |
| **Module** | Wires controllers/providers; exports services other modules need | Import another module's internals |

### 3.2 Module dependency rules
- `PrismaModule` is global.
- `AuthModule` → uses `UsersModule`? **No** — keep it simple: `AuthService` uses Prisma directly for register/login. `UsersModule` handles member management.
- `CommentsModule` needs to check a task exists in the caller's org → import `TasksModule` and use an exported `TasksService.getTaskOrThrow(...)`. **Do not duplicate** the tenant-scoped lookup.
- `DashboardModule` reads via Prisma aggregate queries (it is read-only), no dependency on other modules' services.
- No circular imports. If you need `forwardRef`, the design is wrong — ask the mentor.

### 3.3 Naming conventions (backend)

| Thing | Convention | Example |
|---|---|---|
| Files | kebab-case with role suffix | `create-task.dto.ts`, `tasks.service.ts`, `jwt-auth.guard.ts` |
| Classes | PascalCase with role suffix | `CreateTaskDto`, `TasksService`, `JwtAuthGuard` |
| Methods (service) | verb + noun | `createTask`, `listTasks`, `getTaskOrThrow`, `changeStatus` |
| Controller methods | short verbs | `create`, `findAll`, `findOne`, `update`, `remove` |
| DTO naming | `Create…Dto`, `Update…Dto` (`PartialType(Create…)` where it fits), `List…QueryDto`, `…ResponseDto` | |
| Tests | `*.spec.ts` next to the file; e2e in `test/*.e2e-spec.ts` | |

### 3.4 Cross-cutting setup (`main.ts`)
- Global prefix `api/v1`.
- `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })`.
- Global `AllExceptionsFilter` (error shape from [04](04-api-contract.md#13-error-response-all-errors)); handles Nest `HttpException`, Prisma known errors (`P2002` unique → 409, `P2025` not found → 404), and unknown errors → 500 without stack trace. Log unexpected errors with the Nest `Logger` (not `console.log`).
- `cookie-parser`, CORS `{ origin: FRONTEND_URL, credentials: true }`.
- Global `JwtAuthGuard` (from Day 5) with `@Public()` opt-out; `RolesGuard` driven by `@Roles('ADMIN')`.
- Swagger at `/api/docs` with cookie auth configured.

### 3.5 The "current user" seam (Day 3 → Day 5)
Auth arrives on Day 5 but Day 3–4 endpoints already need to know *who is calling*. We solve this cleanly:

1. Day 3: create `@CurrentUser()` decorator returning `AuthUser` (see [04 §2](04-api-contract.md#2-authentication-details)). Temporarily it is filled by a **dev-only stub guard** that reads header `x-dev-user-id`, loads the user + membership from the DB and attaches `request.user`.
2. Services take `(authUser: AuthUser, …)` or `(organizationId, …)` parameters from the start.
3. Day 5: the real `JwtStrategy` produces the **same `AuthUser` shape**; the stub is deleted. **Controllers and services must not change** — this is the proof that responsibilities are separated correctly.

The stub must be guarded by `NODE_ENV !== 'production'` and removed in issue #21.

### 3.6 Tenant scoping pattern (the rule that prevents data leaks)

```ts
// ✅ every read/write of an org-owned resource goes through a scoped lookup
private async getTaskOrThrow(id: string, organizationId: string) {
  const task = await this.prisma.task.findFirst({
    where: { id, project: { organizationId } },
    include: TASK_INCLUDE,
  });
  if (!task) throw new NotFoundException('Task not found');
  return task;
}
```
Never use `findUnique({ where: { id } })` for org-owned resources and then check later.

### 3.7 Environment variables — backend (`backend/.env.example`)

| Name | Example | Notes |
|---|---|---|
| `NODE_ENV` | `development` | |
| `PORT` | `4000` | |
| `DATABASE_URL` | `postgresql://teamdesk:teamdesk@localhost:5432/teamdesk?schema=public` | |
| `JWT_SECRET` | `change-me-in-local-env` | placeholder only; real value in your untracked `.env` |
| `JWT_EXPIRES_IN` | `7d` | |
| `FRONTEND_URL` | `http://localhost:3000` | CORS origin |
| `COOKIE_NAME` | `teamdesk_token` | |

Config is read through `@nestjs/config` and **validated at startup** (app refuses to boot when something is missing).

## 4. Frontend architecture

### 4.1 Principles
1. **`app/` is thin.** Route files only compose feature components and set metadata/layout.
2. **Feature folders own their stuff.** A feature has `api.ts` (calls to the API client), `hooks.ts` (TanStack Query hooks), `schemas.ts` (Zod), `types.ts` (matching the API contract), `components/`.
3. **One API client.** Components never call `fetch` directly and never import `api.ts` directly — they use hooks.
4. **TanStack Query owns server state.** `useState` is for UI state only (dialog open, input text). **No Zustand / Redux / global context for server data.**
5. **URL is state for lists.** Filters, search text, pagination live in search params so refresh/share/back works.
6. **Forms = React Hook Form + Zod resolver.** Server `400` details are mapped back onto fields.

### 4.2 Data flow

```
 Component ──uses──▶ useTasks(filters)  (features/tasks/hooks.ts)
                         │ useQuery({ queryKey: queryKeys.tasks.list(projectId, filters), queryFn })
                         ▼
                    tasksApi.list(...)   (features/tasks/api.ts)
                         ▼
                    apiClient.get(...)   (lib/api-client.ts)  ──fetch(credentials:'include')──▶ NestJS
```

### 4.3 API client contract (`lib/api-client.ts`)
- Base URL from `NEXT_PUBLIC_API_URL` (e.g. `http://localhost:4000/api/v1`).
- Methods: `get<T>`, `post<T>`, `patch<T>`, `delete`. Always `credentials: 'include'`, JSON headers.
- Parses the standard error body and throws a typed `ApiError { status, message, details? }`.
- On `401` (except for login/register calls) → notify the auth layer (clear query cache, redirect to `/login`).
- `204` → returns `undefined`.
- Query-string builder that **omits** `undefined`/empty values.
- Fully typed generics — no `any`.

### 4.4 Query keys (`lib/query-keys.ts`)
Single factory so keys are consistent and invalidation is easy:
```ts
export const queryKeys = {
  auth: { me: ['auth', 'me'] as const },
  dashboard: ['dashboard'] as const,
  projects: {
    all: ['projects'] as const,
    list: (f: ProjectFilters) => ['projects', 'list', f] as const,
    detail: (id: string) => ['projects', 'detail', id] as const,
  },
  tasks: {
    all: ['tasks'] as const,
    list: (projectId: string, f: TaskFilters) => ['tasks', 'list', projectId, f] as const,
    detail: (id: string) => ['tasks', 'detail', id] as const,
  },
  comments: { list: (taskId: string, page: number) => ['comments', taskId, page] as const },
  users: { list: (f: UserFilters) => ['users', 'list', f] as const, detail: (id: string) => ['users', 'detail', id] as const },
};
```

### 4.5 Cache invalidation matrix (what a mutation must refresh)

| Mutation | Invalidate |
|---|---|
| Create / delete task | `tasks.list(project)`, `dashboard`, `projects.all` (task counts) |
| Edit task | `tasks.detail(id)`, `tasks.list(project)`, `dashboard` |
| Change status | same as edit (+ optimistic update first) |
| Add / delete comment | `comments.list(task)` |
| Create / edit / archive project | `projects.all`, `dashboard` |
| Add member / change role | `users.*` |
| Login / logout | clear **everything** (`queryClient.clear()`) |

### 4.6 Defaults for `QueryClient`
`staleTime: 30_000`, `retry: 1` (never retry `4xx`), `refetchOnWindowFocus: false` for the MVP (keeps demos predictable). Mutations show a toast on error via a shared helper.

### 4.7 Route protection
- `middleware.ts` reads cookie `teamdesk_token`: no cookie on a protected path → redirect `/login?redirect=…`; cookie present on `/login|/register` → redirect `/dashboard`. This is only a **UX convenience** — the cookie may be expired; the API is the real gate.
- If any API call returns `401`, the API client triggers logout handling.

### 4.8 Naming conventions (frontend)

| Thing | Convention | Example |
|---|---|---|
| Component files | PascalCase `.tsx` | `TaskTable.tsx`, `StatusBadge.tsx` |
| Hooks | `use…` camelCase files | `useTasks`, in `hooks.ts` |
| Non-component files | kebab-case | `api-client.ts`, `query-keys.ts` |
| Types | PascalCase, no `I` prefix | `Task`, `TaskFilters` |
| Zod schemas | `camelCase` + `Schema` | `createTaskSchema` |
| Event handlers | `handleX` (in component), props `onX` | `handleSubmit`, `onSelect` |
| Server vs client components | Default to Server Components for static layout; add `'use client'` only where hooks/state/events are used | |

### 4.9 Environment variables — frontend (`frontend/.env.example`)
| Name | Example |
|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000/api/v1` |
| `NEXT_PUBLIC_APP_NAME` | `TeamDesk` |

## 5. Docker Compose specification (`/docker-compose.yml`, issue #02)

Interns write the file; it must satisfy:
- Service `db`: image `postgres:16-alpine`, container name `teamdesk-db`, port `5432:5432`, env from `.env`/inline for dev (`POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB=teamdesk`), a **named volume** for data, and a `healthcheck` using `pg_isready`.
- *(Optional)* Service `pgadmin` on port `5050`.
- The apps themselves run on the host with `npm run start:dev` / `npm run dev` (no Dockerfile needed for the MVP).
- Documented commands: `docker compose up -d`, `docker compose down`, `docker compose down -v` (wipes data).
- Credentials in the compose file/`.env` are **local-dev only** and documented as such; production would use a secret manager.

## 6. Architecture decision records (short)

| # | Decision | Alternatives considered | Reason |
|---|---|---|---|
| D1 | Modular monolith | Microservices | Simplicity; training scope |
| D2 | REST + OpenAPI | GraphQL, tRPC | Industry baseline; matches the learning goals |
| D3 | Prisma calls directly in services (no repository layer) | Repository pattern | Prisma Client is already a data-access abstraction; an extra layer would be "unnecessary abstraction" at this size |
| D4 | JWT in httpOnly cookie | Token in localStorage / `Authorization` header | Not readable by JS (XSS-safer); makes logout/route protection natural. Needs CORS credentials + CSRF awareness (SameSite=Lax) |
| D5 | TanStack Query for server state; URL for list state | Redux/Zustand | Server state ≠ client state; less boilerplate |
| D6 | Hand-written TS types from the contract | OpenAPI codegen | Fewer moving parts for juniors; codegen is a discussion topic |
| D7 | Offset pagination | Cursor | UI has page numbers; small data |
| D8 | Roles on the membership | Role on user | Multi-organization support |
| D9 | shadcn/ui + Tailwind | MUI, Chakra | Components are copied into the repo (readable, customizable), matches modern Next.js stacks |

## 7. Security checklist (reviewers use this)
- [ ] No secret committed; `.env` ignored; `.env.example` has placeholders only.
- [ ] Password never logged or returned; bcrypt used.
- [ ] Every org-owned lookup is tenant-scoped.
- [ ] Role/ownership checks live in guards/services, not only in the UI.
- [ ] DTOs whitelist input; no spreading `req.body` into Prisma.
- [ ] CORS restricted to `FRONTEND_URL`.
- [ ] Error responses leak no stack traces or SQL.
