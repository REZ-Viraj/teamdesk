---
id: 39
title: "feat(frontend): smooth pagination and invalidation audit"
day: 10
priority: P2
type: frontend
labels: [P2, frontend, day-10]
milestone: "Week 2 – Frontend and Integration"
assignee: B
reviewer: A
hours: 2
depends_on: [38]
stories: [US-T1, US-T7, US-P1]
branch: feature/39-smooth-pagination-invalidation-audit
pr_title: "feat(frontend): smooth pagination and invalidation audit"
---

## Description
Optional, only when P0/P1 work is done and the mentor agrees. Make list pagination feel smooth and audit the cache. First, keep the **previous page visible** (dimmed) while the next one loads, using TanStack Query's `keepPreviousData`. Second, check **every mutation** against the cache invalidation matrix in [02 §4.5](../docs/02-architecture.md#45-cache-invalidation-matrix-what-a-mutation-must-refresh) and fix places where a screen shows stale (out-of-date) data. Issue #38 created the key factory, so work from there.

## Business context
Today a click on "Next page" probably flashes an empty table or skeleton, which feels slow and jumpy. Stale numbers (a project count that does not change after creating a task) make users doubt the data. This polish makes the product feel finished and gives you a written proof of which screens refresh after which action.

## Technical requirements
1. Start only after #38 is merged (and, ideally, after #40/#41 if you also own them). Add `placeholderData: keepPreviousData` to every **paginated list** query: projects list, task list, users list and comments list. The `DataTable` from #28 already supports an `isFetching` prop; make sure the lists pass it so old rows are dimmed while fetching, and the loading skeleton is shown **only** on the very first load.
2. Disable "Next"/"Prev" buttons sensibly while a page transition is loading (or at least avoid double requests).
3. Review `staleTime` defaults in `lib/query-client.ts` ([02 §4.6](../docs/02-architecture.md#46-defaults-for-queryclient)) and decide per query whether it needs a shorter or longer value (e.g. dashboard shorter). Write down the decision.
4. Audit table in the PR: for **every** mutation in the app produce a row `mutation | keys invalidated | screens that must refresh | verified in DevTools (yes/no)`. Compare each row to the matrix. Examples: create/delete task -> project task count in the Projects list, and the dashboard; status/edit task -> dashboard recent tasks; add/delete comment -> comments list; project archive -> dashboard totals. Add member / change role rows only if optional issue #23 was built.
5. Fix every stale-data bug the audit finds by correcting the invalidation helper in the feature's hooks files (not by scattering `refetch()` calls in components). Keep each fix as its own small commit.
6. Optional bonus: prefetch the next page when the user hovers "Next" (`queryClient.prefetchQuery`).

## References
- [02 §4.4 Query keys](../docs/02-architecture.md#44-query-keys-libquery-keysts), [§4.5 Invalidation matrix](../docs/02-architecture.md#45-cache-invalidation-matrix-what-a-mutation-must-refresh), [§4.6 Defaults](../docs/02-architecture.md#46-defaults-for-queryclient)
- [05 §5.5 Project details](../docs/05-ui-ux-design.md#55-project-details-projectsprojectid) (keepPreviousData, no flicker)
- [04 §1.4 Pagination](../docs/04-api-contract.md#14-pagination-all-list-endpoints)
- TanStack Query docs: "Paginated / Lagged Queries" and "Query Invalidation"

## Implementation hints
- **`placeholderData` vs `initialData`:** `placeholderData` shows "fake" data while the real data loads and is not stored in the cache; that is what makes it safe for paging. `isPlaceholderData` is `true` while the old page is displayed.
- **Why does stale data happen?** Cached data is only replaced when the query refetches. If a mutation does not invalidate a key that another screen reads, that screen keeps showing old values until `staleTime` passes and something triggers a refetch. With `refetchOnWindowFocus: false` (our default) that can be a long time.
- **Invalidate by prefix:** `projects.all` covers every project query; use the narrowest key that is still correct to avoid refetching too much.
- **How to verify:** open ReactQueryDevtools, run the mutation, and watch which queries flash "fetching". Screenshot or note them in the audit table.
- You may touch `use-change-task-status.ts` (Intern A, #40) if the audit finds a stale-data bug there. Tell Intern A, merge one PR before the other starts, and pull `develop` often ([06 git workflow](../docs/06-git-workflow.md)).

## Acceptance criteria
- [ ] On the task table (project with 2 pages), clicking Next keeps the old rows visible and dimmed until the new page arrives; no skeleton flash and no empty table between pages. Verified with DevTools network throttling set to "Slow 3G".
- [ ] Same smooth behaviour for the projects list, users list and comments list.
- [ ] The very first load of each list still shows skeleton rows (the dimming applies only to later transitions).
- [ ] Changing a filter (status, search) also keeps rows dimmed until results arrive; the empty state "No tasks match your filters" only shows after the response confirms zero results.
- [ ] The PR contains the audit table covering **every** mutation that exists in the app (project create/edit/archive/unarchive, task create/edit/delete/status, comment add/delete, login, logout), each with its invalidated keys and a "verified" tick.
- [ ] After creating a task, the Projects list shows the project's `taskCount` increased **without** a manual page refresh, and the dashboard totals match.
- [ ] After changing a task's status or editing its title, the dashboard "recent tasks" and the task details page show the new value.
- [ ] After archiving a project, the dashboard totals no longer count that project's tasks.
- [ ] Every bug found by the audit has its own small commit with a clear message and is listed in the PR.
- [ ] A short note in the PR states the final `staleTime` choices and why.
- [ ] Screenshots of every new or changed screen (desktop and 375 px, including loading/empty/error states where relevant) are attached to the PR.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #39`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Modify the list hooks: `frontend/src/features/projects/hooks.ts`, `features/tasks/hooks.ts`, `features/users/use-users.ts`, `features/comments/hooks.ts`
- Modify the invalidation helpers in `features/tasks/use-task-mutations.ts` and the other mutation hooks, only where the audit finds a bug
- Modify the list components to pass `isFetching`: `features/projects/components/ProjectsTable.tsx`, `features/tasks/components/TaskTable.tsx`, `features/users/components/UsersTable.tsx`, `features/comments/components/CommentList.tsx`
- Modify `frontend/src/lib/query-client.ts` (#26) only if you change a default `staleTime`
- No new files are required. Start after #38 is merged and coordinate with Intern A (see hints).
Do not touch: `lib/query-keys.ts` structure (#38), backend files, `components/shared/DataTable.tsx` (#28).

## Out of scope
- Optimistic updates (issues #40, #41).
- Changing the matrix itself or adding a new global state library (not allowed, see [02 §4.1](../docs/02-architecture.md#41-principles)).
- Infinite scroll / "load more".
- Backend changes.
