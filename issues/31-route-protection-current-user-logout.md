---
id: 31
title: "feat(auth): route protection, current user hook and logout"
day: 7
priority: P0
type: frontend
labels: [P0, frontend, day-7]
milestone: "Week 2 – Frontend and Integration"
assignee: B
reviewer: A
hours: 2.5
depends_on: [26, 27, 30]
stories: [US-A3, US-A4, US-A5]
branch: feature/31-route-protection-current-user-logout
pr_title: "feat(auth): route protection, current user hook and logout"
---

## Description
Make the frontend **auth-aware**: guests are sent to login, logged-in users see who they are, and logout works. It uses contract endpoint 5 (`GET /auth/me`) and endpoint 4 (`POST /auth/logout`) and plugs into the app shell from #27 and the API client from #26. Read [02 §4.7](../docs/02-architecture.md#47-route-protection) first: the middleware is a *convenience*, the API is the real security gate.

## Business context
Right now anybody can type `/projects` in the browser and see the page shell, and nobody can sign out. Users need to trust that their data is only visible after they log in, and that logging out really ends the session on a shared computer. Every later screen relies on `useCurrentUser` to know who is looking and what they may do.

## Technical requirements
1. Create `frontend/src/middleware.ts`. It checks for the cookie `teamdesk_token`. No cookie on a protected path -> redirect to `/login?redirect=<original path>`. Cookie present on `/login` or `/register` -> redirect to `/dashboard`. Use a `matcher` that **excludes** `_next/static`, `_next/image`, the favicon and other asset files.
2. Create a **new** file `features/auth/use-session.ts` with `useCurrentUser()` (calls endpoint 5 with the cache key `['auth', 'me']`, a sensible `staleTime`, no retry on `401`) and `useLogout()` (calls endpoint 4, then `queryClient.clear()` and redirect to `/login`). Put the two API calls in a new `features/auth/session-api.ts`. Import the `CurrentUser` type from `features/auth/types.ts` (created by #30). Do **not** edit `features/auth/hooks.ts`, `api.ts` or `types.ts`: #30 (Intern A) owns them.
3. Fill the header user menu from #27: avatar initials, user name, `RoleBadge` (from #28), and a **Logout** item. Show the organization name in the header too.
4. Connect the 401 handler hook of the API client (#26): any `401` outside auth calls clears the cache and redirects to `/login` (keep the `redirect` param).
5. Add `app/not-found.tsx` ("Page not found" + link to the dashboard) and a basic `app/error.tsx` (message + "Try again" button calling `reset`).

## References
- **Visual reference:** open the [clickable prototype](../docs/prototype/index.html) and read the [design system and interaction spec](../docs/10-design-system-and-prototype.md) (match spacing, states and behaviour).
- [02 §4.7 Route protection](../docs/02-architecture.md#47-route-protection) and [§4.3 API client](../docs/02-architecture.md#43-api-client-contract-libapi-clientts)
- [04 §2 Authentication details](../docs/04-api-contract.md#2-authentication-details) (cookie name, endpoints 4 and 5)
- [05 §4 App shell](../docs/05-ui-ux-design.md#4-app-shell-all-authenticated-pages) and [§2 Sitemap](../docs/05-ui-ux-design.md#2-sitemap-and-routes)
- [01 Requirements: US-A3, US-A4, US-A5](../docs/01-requirements.md)

## Implementation hints
- **Why a cookie check in middleware and not a full auth check?** Middleware runs on the edge before the page renders and can only see cookies. It cannot verify the JWT cheaply, so a stale cookie still gets in; the first API call then returns `401` and the API client logs the user out. Two layers, one real gate.
- **Redirect loops:** if middleware redirects `/login` to `/dashboard` while a stale cookie exists and the dashboard then 401s back to `/login`, you can loop forever. Think about how the 401 handler could also clear the stale state (hint: the API's logout call clears the cookie).
- **Matcher:** Next.js matchers use path patterns; a negative pattern for `_next/static|_next/image|favicon.ico` plus file extensions is the usual approach. Read the Next.js middleware docs section "Matching Paths".
- `queryClient.clear()` wipes everything; `invalidateQueries` only marks data stale. For logout you want the first.
- `useCurrentUser` is the single source of "who am I" for the whole UI. Keep its return type small and well-named (`user`, `isAdmin` can be derived later).

## Acceptance criteria
- [ ] Logged out, visiting `/dashboard`, `/projects` or `/users` redirects to `/login?redirect=%2Fdashboard` (path encoded) and, after login, returns to that path.
- [ ] Logged in, visiting `/login` or `/register` redirects to `/dashboard`.
- [ ] Static files and `_next` assets load without being redirected (check the Network tab: no 307s for CSS/JS/images).
- [ ] `useCurrentUser` returns the user from contract endpoint 5; the header shows the user's full name, the organization name and the role (e.g. Alice Admin / Acme Corp / Admin).
- [ ] While `me` is loading, the header user menu shows a skeleton, not an empty box or a flash of "undefined".
- [ ] Clicking **Logout** calls `POST /auth/logout`, receives `204`, clears the TanStack Query cache (verify in DevTools: no old `projects` or `tasks` keys remain), and lands on `/login`.
- [ ] After logout, pressing the browser Back button does not show protected data (middleware redirects again).
- [ ] With the cookie deleted manually in DevTools (or expired) and any page visited, the next API call returning `401` sends the user to `/login` once (no redirect loop, no stack of toasts).
- [ ] A `401` returned by the **login** call itself does NOT trigger the global redirect (inline error from #30 still works).
- [ ] An unknown URL such as `/does-not-exist` shows "Page not found" with a link to `/dashboard`.
- [ ] Throwing an error in a page shows the `error.tsx` view with a working "Try again" button.
- [ ] Screenshots of every new or changed screen (desktop and 375 px, including loading/empty/error states where relevant) are attached to the PR.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #31`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `frontend/src/middleware.ts`
- Create `frontend/src/features/auth/use-session.ts` (`useCurrentUser`, `useLogout`) and `frontend/src/features/auth/session-api.ts`
- Create `frontend/src/app/not-found.tsx` and `frontend/src/app/error.tsx`
- Modify `frontend/src/components/layout/Header.tsx` (created in #27): fill the user menu; edit only after #27 is merged.
- Modify `frontend/src/app/providers.tsx` to register the 401 handler: append only after #26 and #29 are merged (both touch this file); keep the change to a few lines.
Do not touch: `features/auth/hooks.ts`, `api.ts`, `schemas.ts`, `types.ts` and the login/register forms (#30, Intern A); `lib/api-client.ts` internals (#26): only use the hook it exposes.

## Out of scope
- Role-based UI (hiding admin buttons) - done per feature in later issues using `useCurrentUser`.
- Refresh tokens or "remember me".
- Forbidden (403) page and global 404 polish - issue #45.
- The login/register forms (issue #30).
