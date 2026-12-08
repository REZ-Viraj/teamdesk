---
id: 38
title: "refactor(frontend): query-key factory and per-feature query hooks"
day: 8
priority: P0
type: frontend
labels: [P0, frontend, day-8]
milestone: "Week 2 – Frontend and Integration"
assignee: B
reviewer: A
hours: 2
depends_on: [32, 33, 35, 37]
stories: []
branch: feature/38-query-key-factory-feature-hooks
pr_title: "refactor(frontend): query-key factory and per-feature query hooks"
---

## Description
Introduce **one query-key factory** (`lib/query-keys.ts`) and tidy every feature's hooks to use it, with **no change in behaviour**. Each feature's hooks live in its existing hooks files (for example `hooks.ts`, `use-project.ts`, `use-task-mutations.ts`, `use-session.ts`). Invalidation logic is centralised in small helpers per feature, following [02 §4.4](../docs/02-architecture.md#44-query-keys-libquery-keysts) and [§4.5](../docs/02-architecture.md#45-cache-invalidation-matrix-what-a-mutation-must-refresh).

## Business context
TanStack Query finds cached data by its **query key**. When two screens spell a key slightly differently, one of them keeps showing old numbers after a change, and these bugs are hard to see. A single factory removes that whole class of bug and makes the later optimistic updates (#40, #41) safe to build. Nobody sees a visual change, but the whole team benefits.

## Technical requirements
1. Start only after #32, #33, #35 and #37 are merged. While you work, Intern A must **not merge frontend PRs that touch hooks files** (agree the window with them and the mentor); this refactor touches many files.
2. Create `frontend/src/lib/query-keys.ts` exporting `queryKeys` as shown in [02 §4.4](../docs/02-architecture.md#44-query-keys-libquery-keysts): `auth`, `dashboard`, `projects`, `tasks`, `comments`, `users`, each with `all`/`list`/`detail` entries as appropriate. Use `as const` so keys are typed tuples.
3. Replace **every** inline `queryKey` and every inline key inside `invalidateQueries`, `setQueryData`, `cancelQueries` and `removeQueries` in the whole `frontend/src` with calls to the factory. Search for `queryKey` and `invalidateQueries` to find them (including `['auth', 'me']` from #30/#31, and `['dashboard']` if #42 is already merged).
4. Components never call `useQuery` or `useMutation` directly and never import an `api.ts` file; they only use the feature's hooks. Hook names stay consistent (`useProjects`, `useCreateProject`, `useTask`, `useDeleteComment`, ...).
5. Centralise invalidation: for each feature a small helper (e.g. `invalidateAfterTaskChange(queryClient, projectId)`) implements one row of the matrix in [02 §4.5](../docs/02-architecture.md#45-cache-invalidation-matrix-what-a-mutation-must-refresh). Mutations call the helper instead of listing keys.
6. Delete duplicated or unused hooks/keys left from the first week of feature work.
7. Only refactor commits: no new UI, no new endpoints, no bug fixes mixed in (bugs go to a separate issue/PR).
8. In the PR description add a short table: **mutation -> keys it invalidates -> why**.

## References
- [02 §4.2 Data flow](../docs/02-architecture.md#42-data-flow), [§4.4 Query keys](../docs/02-architecture.md#44-query-keys-libquery-keysts), [§4.5 Invalidation matrix](../docs/02-architecture.md#45-cache-invalidation-matrix-what-a-mutation-must-refresh), [§4.6 QueryClient defaults](../docs/02-architecture.md#46-defaults-for-queryclient)
- [07 §5 Frontend rules](../docs/07-code-quality-standards.md#5-frontend-rules)
- TanStack Query docs: "Query Keys" and "Query Invalidation" (hierarchical matching)

## Implementation hints
- **Hierarchical keys:** invalidating `['projects']` also invalidates `['projects','list',...]` and `['projects','detail',...]`, because TanStack Query matches by **prefix**. That is why `projects.all` is a short prefix and `list`/`detail` extend it.
- **Include the filters in list keys:** a list for `status=TODO` and one for `status=DONE` must have different keys, or they will overwrite each other.
- **Refactor safely:** make one feature at a time, run the app, commit, then move on. A "big bang" change is hard for your reviewer to check.
- Tiny illustration of a key factory entry:
```ts
projects: {
  all: ['projects'] as const,
  detail: (id: string) => ['projects', 'detail', id] as const,
},
```
- When you are done, tell Intern A in the PR that `develop` is ready, so #40 (which uses the factory) can start.

## Acceptance criteria
- [ ] `lib/query-keys.ts` exists and is the **only** file that contains literal key arrays: `grep -rn "queryKey: \[" frontend/src` returns no match outside it (paste the grep output in the PR).
- [ ] `grep -rn "invalidateQueries\|setQueryData\|cancelQueries" frontend/src` shows only calls that use `queryKeys.*` values.
- [ ] No component file imports `useQuery`, `useMutation` or an `api.ts` module directly (grep result in the PR).
- [ ] Every feature's hooks use consistent names and import keys only from the factory.
- [ ] Behaviour is unchanged: manually repeat the happy paths (create/edit/archive project, create/edit/delete task, add/delete comment, login/logout) and they all still refresh the right screens without a page reload.
- [ ] With ReactQueryDevtools open, key shapes look like `['tasks','list',<projectId>,{...filters}]` and `['projects','detail',<id>]`, matching the factory.
- [ ] Logout still clears everything (no old keys remain in DevTools).
- [ ] The PR contains the table "mutation -> invalidated keys -> reason" and it matches the code and [02 §4.5](../docs/02-architecture.md#45-cache-invalidation-matrix-what-a-mutation-must-refresh).
- [ ] The commit history contains only `refactor(...)` commits; the diff has no changes to rendered markup other than imports.
- [ ] Lint and build pass; TypeScript reports no errors after the key types change.
- [ ] Screenshots of every new or changed screen (desktop and 375 px, including loading/empty/error states where relevant) are attached to the PR. For this refactor, attach screenshots of two or three key screens to show nothing changed.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #38`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `frontend/src/lib/query-keys.ts`
- Modify `frontend/src/features/auth/hooks.ts` (#30) and `use-session.ts` (#31)
- Modify `frontend/src/features/projects/hooks.ts` (#32) and `use-project.ts` (#33)
- Modify `frontend/src/features/tasks/hooks.ts` (#33), `use-task.ts` (#35) and `use-task-mutations.ts` (#34)
- Modify `frontend/src/features/comments/hooks.ts` (#37) and `frontend/src/features/users/use-users.ts`, `use-user.ts` (#33, #36)
- Modify `frontend/src/features/dashboard/hooks.ts` only if #42 is already merged (otherwise #42 uses the factory from the start)
- Order: you are the only person editing these hooks files from the moment you start until #38 is merged; #40 and #41 start after.
Do not touch: any component markup, `lib/api-client.ts`, backend files.

## Out of scope
- Optimistic updates (issues #40, #41), `keepPreviousData` (optional issue #39), new features.
- Changing the keys' meaning or the invalidation matrix. If you believe the matrix is wrong, raise it with the mentor and change docs and code in a separate PR.
- Backend changes.
