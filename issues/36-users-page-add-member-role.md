---
id: 36
title: "feat(users): members list and details page"
day: 9
priority: P1
type: frontend
labels: [P1, frontend, day-9]
milestone: "Week 2 – Frontend and Integration"
assignee: B
reviewer: A
hours: 2.5
depends_on: [28, 31]
stories: [US-U1, US-U2]
branch: feature/36-members-list-and-details
pr_title: "feat(users): members list and details page"
---

## Description
Build the Members page: a searchable, paginated list of everybody in your organization, with a details sheet for each person. It uses contract endpoints 22 (`GET /users`) and 23 (`GET /users/:id`). Everyone in the organization can look at this page. Adding members, changing roles and deactivating people are **not** part of this issue; they are the optional vertical slice #23. Layout: [05 §5.8](../docs/05-ui-ux-design.md#58-members-users).

## Business context
Team members need to find out who is in the organization, what role each person has and how busy they are (open task count) before assigning work. Admins will later build on this page to manage members (optional issue #23). The same list data also feeds the assignee dropdown in the task dialog.

## Technical requirements
1. Work in `frontend/src/features/users/`. #33 (Intern B) already created `api.ts`, `types.ts` and `use-users.ts` there. Append `getUser` to `api.ts` and the `UserDetail` type to `types.ts` (from `UserDetailDto` in [04 §3](../docs/04-api-contract.md#3-shared-schemas)) **only after #33 is merged**. Create `use-user.ts` with `useUser(id)`.
2. Reuse `useUsers(filters)` from `use-users.ts` (supports `q`, `isActive`, `page`, `limit`). Do not write a second list hook; if it lacks something you need, add it with a small, separate commit and tell Intern B.
3. `app/(app)/users/page.tsx` (thin). Table columns: Name (clickable), Email, Role (`RoleBadge`), Status (Active/Inactive), Joined. Search by name or email (debounced) and pagination, both in the URL (`?q=&page=`).
4. Clicking a name opens a side **sheet** (or dialog) that loads `GET /users/:id` and shows name, email, role, joined date and **open task count**; with loading and error states of its own. Install the shadcn `Sheet` with the CLI if it is missing.
5. States: skeleton rows while loading, empty ("No members found" for a search with no hits), error with retry, populated.
6. The page is **read-only** in this issue: no "+ Add member" button, no row menu, no role or status controls. These come with optional issue #23.

## References
- **Visual reference:** open the [clickable prototype](../docs/prototype/index.html) and read the [design system and interaction spec](../docs/10-design-system-and-prototype.md) (match spacing, states and behaviour).
- [05 §5.8 Users](../docs/05-ui-ux-design.md#58-members-users)
- [04 contract endpoints 22 and 23](../docs/04-api-contract.md#4-endpoints)
- [01 §4 Roles and permissions](../docs/01-requirements.md#4-roles-and-permissions) and stories US-U1, US-U2 in [01](../docs/01-requirements.md)
- [02 §4.4 Query keys](../docs/02-architecture.md#44-query-keys-libquery-keysts)

## Implementation hints
- **Shared hook:** `useUsers` already lives in `features/users/use-users.ts` and is used by the task filters and dialog; import it, do not copy it.
- **Open task count** comes from the details response (`GET /users/:id`), not from the list. Verify it with SQL or the API response.
- **Deactivated is not deleted.** Inactive people still appear in the list with an "Inactive" label; their old tasks and comments stay.
- Role values are the enum strings `ADMIN` / `MEMBER`; labels shown to people are "Admin" / "Member" (use `RoleBadge` from #28 for consistent colours).
- Keep the sheet content in its own component (`UserDetailsSheet.tsx`) so optional issue #23 can add actions to it without touching the table.

## Acceptance criteria
- [ ] As `admin@acme.test`, `/users` lists the 4 Acme members ordered by name; Bob Boss (Globex) never appears.
- [ ] Search "mike" (any letter case) finds Mike Member by name; searching an email fragment also works; the URL holds `?q=mike`.
- [ ] Pagination controls appear with the correct "Page X of Y" and work with the URL `page` param.
- [ ] Clicking "Mike Member" opens the sheet with email, role, joined date and an open-task count that matches the number of non-DONE tasks assigned to him (check with SQL or the API response).
- [ ] The sheet shows a skeleton while loading and an error with retry if the request fails.
- [ ] Inactive members (if any) show an "Inactive" status; active ones show "Active".
- [ ] `mike@acme.test` (MEMBER) and `admin@acme.test` see the same read-only page: no add button, no row menu, no role controls.
- [ ] Searching for something with no match shows an empty state, not an empty table.
- [ ] At 375 px the table scrolls inside its container only and the sheet fits the screen.
- [ ] Screenshots of every new or changed screen (desktop and 375 px, including loading/empty/error states where relevant) are attached to the PR.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #36`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `frontend/src/features/users/use-user.ts`
- Create `frontend/src/features/users/components/UsersPage.tsx`, `UsersTable.tsx`, `UserDetailsSheet.tsx`
- Modify `frontend/src/app/(app)/users/page.tsx` (stub from #27): render `UsersPage`
- Modify `frontend/src/features/users/api.ts` and `types.ts` (created in #33 by Intern B): append only, after #33 is merged.
- Import (do not edit) `useUsers` from `features/users/use-users.ts`.
Do not touch: `features/users/use-users.ts` internals (#33), `features/users/schemas.ts` and any add-member or role-change UI (optional #23), `components/shared/*` (#28, #29).

## Out of scope
- Add member, change role, deactivate/reactivate (API and UI): optional issue #23, only with mentor permission. This page must not contain those controls.
- Editing someone's name or email, deleting users, password reset.
- The assignee select itself (issue #34): only the shared hook is reused.
- A "profile" page for the current user.
