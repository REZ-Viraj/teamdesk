# 07 – Code Quality Standards

These are the rules reviewers apply. Short on purpose: if you can't remember it, it's not a rule.

## 1. Principles

| Principle | In practice |
|---|---|
| **Separation of concerns** | Controller = HTTP, Service = business rules, Prisma = data. Page = composition, hook = data, component = presentation. |
| **Single responsibility** | A function/component/class does one thing. If you need "and" to describe it, split it. |
| **No duplicated business logic** | A rule (e.g. "can this user edit this task?") exists in **one** place and is reused. Copy-paste of logic is a review blocker. |
| **No unnecessary abstractions** | Don't create a base class, generic factory or "util" for something used once. Wait for the 3rd usage. |
| **Make illegal states unrepresentable** | Use enums, union types and DTOs rather than loose strings. |
| **Fail loudly and early** | Validate input at the boundary; throw meaningful errors; never swallow errors silently. |

## 2. TypeScript (both apps)

- `"strict": true`. **No `any`** (use `unknown` + narrowing, generics, or real types). `// @ts-ignore` is forbidden; `as` casts need a reason in a comment.
- Prefer `type`/`interface` for shapes, `enum`-like string unions on the frontend (`'TODO' | 'DONE'`), Prisma-generated enums on the backend.
- Explicit return types on exported functions and service methods.
- No unused variables/imports (lint enforces). No non-null assertion `!` unless provably safe.
- Prefer `const`; avoid mutation; use early returns instead of deep nesting.

## 3. Naming

| Kind | Rule | Good | Bad |
|---|---|---|---|
| Functions | verb phrase telling *what* | `getTaskOrThrow`, `buildTaskWhereClause` | `handle`, `doStuff`, `process` |
| Booleans | `is/has/can/should` | `isOverdue`, `canEditTask` | `overdue`, `flag` |
| Collections | plural nouns | `tasks`, `memberIds` | `taskList2`, `data` |
| Constants | `UPPER_SNAKE_CASE` for true constants | `DEFAULT_PAGE_SIZE` | `defaultpagesize` |
| Files | see [02 §3.3](02-architecture.md#33-naming-conventions-backend) and [§4.8](02-architecture.md#48-naming-conventions-frontend) | | |
| Magic values | named constant | `MAX_PAGE_SIZE = 50` | `50` in 6 places |

Avoid abbreviations (`usr`, `tsk`), single-letter names (except `i` in tiny loops, `e` for caught errors), and Hungarian notation.

## 4. Backend rules

1. **Controllers are thin** — ≤ ~5 lines per handler, no `if` business rules, no Prisma.
2. **All org-owned queries are tenant-scoped** ([02 §3.6](02-architecture.md#36-tenant-scoping-pattern-the-rule-that-prevents-data-leaks)).
3. **DTOs for every input** with class-validator decorators + Swagger `@ApiProperty`. Never use `@Body() body: any` or raw `Request`.
4. **Never return Prisma models directly** if they contain sensitive/internal fields — map to response shape (`select` only needed fields; never `passwordHash`).
5. **Use `select`/`include` deliberately** — no N+1 loops (`for … await prisma…`). Use `Promise.all` for independent queries and `$transaction` when writes must succeed together.
6. **Throw Nest exceptions** (`NotFoundException`, `ForbiddenException`, `ConflictException`, `UnprocessableEntityException`) with clear messages; never `throw new Error()` for expected cases.
7. **Centralized error handling** only in `AllExceptionsFilter`; services don't `try/catch` just to rethrow.
8. **Config via `ConfigService`**, never `process.env.X` scattered in code.
9. **Logging** with Nest `Logger` for meaningful events/errors. **No `console.log`/`console.error`.**
10. Pagination, filters, sorting go through shared helpers (`PaginationQueryDto`, `paginate()`), not re-implemented per module.

## 5. Frontend rules

1. **Server state only through TanStack Query hooks**; no `useEffect` + `fetch` + `useState` data fetching.
2. **Single API client**; no raw `fetch`/`axios` in components or hooks.
3. **Components**: small (≈ ≤ 150 lines), props typed, one responsibility. Extract when JSX is repeated or a block has its own state.
4. **No prop drilling > 2 levels** — compose differently or use a hook (not global state).
5. **Forms** use React Hook Form + Zod; no uncontrolled hand-rolled validation scattered in handlers.
6. **Every data view handles** loading, error, empty and success.
7. **No business logic in JSX** — compute (`canEditTask`, `isOverdue`) in helpers/hooks that are unit-testable and reused.
8. **Accessibility basics** per [05 §10](05-ui-ux-design.md#10-accessibility-checklist).
9. **Keys** in lists are stable IDs, never array index (unless static).
10. **No `console.log`**, no commented-out code, no leftover `debugger`.
11. **Don't disable lint rules** (`eslint-disable`) without a comment explaining why and mentor approval.
12. Styling with Tailwind utilities; reuse shadcn components; no inline `style={{}}` except dynamic values (e.g. bar widths).

## 6. Security & secrets

- Never commit `.env`, tokens, passwords, API keys. Use `.env.example` with placeholders.
- Seed passwords are dev-only and documented as such.
- Do not log request bodies containing passwords.
- Validate on the server even if the client validated.

## 7. Definition of Done

A task/PR is **done** only when **all** are true:

**Functionality**
- [ ] All acceptance criteria in the issue are met and demonstrably work (steps in PR).
- [ ] Edge cases handled: empty input, very long text, wrong role, other organization's data, network/server error.

**Quality**
- [ ] Follows layering/architecture rules ([02](02-architecture.md)); no duplicated business logic.
- [ ] TypeScript strict: no `any`, no ignored errors.
- [ ] No `console.log`, dead code, unused code, commented-out blocks, unresolved TODOs.
- [ ] No hard-coded secrets, URLs or magic numbers.
- [ ] Names are meaningful and consistent.

**Verification**
- [ ] `lint`, `build` (and tests where required) pass locally.
- [ ] Backend: endpoint visible & correct in Swagger and matches the contract.
- [ ] Frontend: loading, empty, error and success states checked; works at 375 px and desktop width.

**Process**
- [ ] Conventional-commit messages; focused PR; PR description complete and linked to the issue (`Closes #n`).
- [ ] Docs updated if behaviour/contract changed.
- [ ] Peer review done, mentor approved, review comments resolved.

## 8. Common anti-patterns (and the fix)

| Anti-pattern | Fix |
|---|---|
| Business `if`s inside controller | Move into service method |
| `findUnique({where:{id}})` on org-owned data | Scoped `findFirst` with `organizationId` |
| `catch (e) { console.log(e) }` | Let it propagate to the filter or handle & rethrow a Nest exception |
| `useEffect(() => { fetch(...).then(setData) })` | `useQuery` hook |
| Copying the same role check in 4 places | One `canEditTask(user, task)` helper |
| `any` to "make it compile" | Type it from the contract; use `unknown` and narrow |
| Giant component with 8 `useState` | Split components; use RHF for form state; Query for server state |
| Storing server data in `useState`/context | TanStack Query cache |
| Invalidating `queryClient.invalidateQueries()` (everything) | Invalidate specific keys from the matrix in [02 §4.5](02-architecture.md#45-cache-invalidation-matrix-what-a-mutation-must-refresh) |
| Duplicating a type in 3 files | One `types.ts` per feature |
| PR with 1500 changed lines | Split by concern |

## 9. Tooling that enforces the rules

- ESLint (`@typescript-eslint` strict-ish, `no-console: error`, `no-explicit-any: error`) + Prettier in both apps.
- `husky` + `lint-staged` (format + lint staged files) + `commitlint` (conventional commits) — issue #05.
- TypeScript `strict`.
- Reviewers use the checklists in [06](06-git-workflow.md#6-how-to-review-a-teammates-pr).
