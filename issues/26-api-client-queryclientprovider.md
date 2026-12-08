---
id: 26
title: "feat(frontend): API client and QueryClientProvider"
day: 6
priority: P0
type: frontend
labels: [P0, frontend, day-6]
milestone: "Week 2 – Frontend and Integration"
assignee: A
reviewer: B
hours: 2.5
depends_on: [4, 25]
stories: [US-A5]
branch: feature/26-api-client-queryclientprovider
pr_title: "feat(frontend): API client and QueryClientProvider"
---

## Description
Welcome to Week 2. Every screen in the frontend needs to talk to the backend, and every screen needs the same behaviour: send the cookie, understand the error format, handle "not logged in". Instead of repeating `fetch` everywhere, we write **one** API client and set up **TanStack Query** (the library that fetches, caches and refreshes server data). Everything else in the frontend is built on this issue. See [architecture 4.3 API client contract](../docs/02-architecture.md#43-api-client-contract-libapi-clientts) and [defaults for QueryClient](../docs/02-architecture.md#46-defaults-for-queryclient).

## Business context
Every screen in the app needs the same behaviour when it talks to the backend: send the cookie, understand error messages and react to "not logged in". One shared client means the whole frontend, and both interns, build on the same foundation instead of repeating `fetch` code.

## Technical requirements
1. `frontend/src/lib/api-client.ts`: the single fetch wrapper.
   - Base URL from `NEXT_PUBLIC_API_URL`; always `credentials: 'include'`; JSON headers.
   - Typed methods `get<T>`, `post<T>`, `patch<T>`, `delete` (generics, no `any`). `get` accepts a `params` object.
   - A query-string builder that **drops** `undefined`, `null` and empty-string values.
   - `204 No Content` returns `undefined` without trying to parse JSON.
   - An exported `ApiError` class with `status`, `message` and optional `details` (`{ field: string; messages: string[] }[]`), built from the standard error body of the [API contract](../docs/04-api-contract.md#13-error-response-all-errors).
   - Network failures (server down) and non-JSON error bodies also become an `ApiError` with a friendly message (fallback text: `Something went wrong. Please try again.`).
   - On `401`, call a registered **unauthorized handler** (a hook, for example `setUnauthorizedHandler(fn)`), except for the login and register calls. The client itself does not know about the router or the cache.
2. `frontend/src/lib/query-client.ts`: a function that creates the `QueryClient` with `staleTime: 30_000`, `refetchOnWindowFocus: false`, one retry for queries but **never** for `4xx` errors, and no retry for mutations.
3. `frontend/src/app/providers.tsx` (a client component): `QueryClientProvider`, the `Toaster` from #04, and `ReactQueryDevtools` **in development only**. In it, register the unauthorized handler: clear the query cache and redirect to `/login` (do not redirect when you are already on `/login` or `/register`).
4. Use the providers in `app/layout.tsx`.
5. `frontend/src/lib/types.ts`: shared type `Paginated<T>` = `{ data: T[]; meta: { page; limit; total; totalPages } }`, matching the contract.
6. Make sure the backend allows the frontend origin (`FRONTEND_URL`) with credentials, and that `frontend/.env.example` documents `NEXT_PUBLIC_API_URL`.

## References
- [Architecture: API client contract](../docs/02-architecture.md#43-api-client-contract-libapi-clientts)
- [Architecture: QueryClient defaults](../docs/02-architecture.md#46-defaults-for-queryclient)
- [Architecture: frontend principles and data flow](../docs/02-architecture.md#41-principles)
- [API contract: conventions, error response, pagination](../docs/04-api-contract.md#1-conventions)
- [API contract: authentication details (cookie)](../docs/04-api-contract.md#2-authentication-details)
- [Code quality: frontend rules](../docs/07-code-quality-standards.md#5-frontend-rules)

## Implementation hints
- **Why one client?** If every component calls `fetch`, a change such as "also handle 401" must be repeated everywhere. One wrapper means one place to fix.
- **Cookies and ports:** the browser treats `localhost:3000` and `localhost:4000` as the *same site* for cookies (cookies ignore ports), which is why a cookie set by the API is sent from the frontend. It still needs `credentials: 'include'` on the request and `credentials: true` plus an exact origin on the server (CORS).
- **Generics:** `get<T>(path): Promise<T>` tells callers what shape they get back. The client cannot check it at runtime; the types come from the contract and are written by hand.
- **Avoid a redirect loop:** if `/auth/me` returns `401` while you are already on `/login`, redirecting to `/login` again would loop. Check the current path in the handler.
- **`QueryClient` in a client component:** create it with `useState(() => makeQueryClient())` so each browser tab gets one instance and React re-renders do not throw the cache away.
- **`retry` as a function:** it receives `(failureCount, error)`. Check `error instanceof ApiError && error.status < 500`.
- The unauthorized handler is a plain callback to keep `api-client.ts` independent of Next.js and React.

## Acceptance criteria
- [ ] A temporary test (a throwaway page or button that you do **not** commit) calling `apiClient.get('/health')` from the browser at `http://localhost:3000` shows `{ status: "ok" }`, with no CORS error in the console.
- [ ] After logging in once through Swagger UI in the same browser, calling `apiClient.get('/auth/me')` from the frontend returns the logged-in user. This proves cookies are sent (`credentials: 'include'`) and CORS allows credentials. Attach a screenshot of the Network tab (request has the `Cookie` header).
- [ ] Without a login, the same call rejects with an `ApiError` where `status === 401`, `message` is the API's message, and the unauthorized handler runs once (cache cleared, redirect to `/login`).
- [ ] A `401` from the **login** or **register** call does **not** trigger the redirect handler; the caller can show the message inline.
- [ ] A call that returns `400` with `details` throws an `ApiError` whose `details` array has the `field` and `messages` from the response.
- [ ] A `404` throws `ApiError` with `status === 404` and the API message (for example `Project not found`).
- [ ] A `204` response (for example logout) resolves to `undefined` without a JSON parse error.
- [ ] With the backend stopped, a request rejects with an `ApiError` carrying a readable message, not an unhandled `TypeError`.
- [ ] The query-string builder turns `{ page: 2, q: '', status: undefined, assigneeId: null }` into `?page=2` (nothing else) and encodes special characters (`q=a&b` becomes `q=a%26b`).
- [ ] `new QueryClient` defaults: `staleTime` is 30000 ms, window-focus refetch is off; a query that fails with `404` is **not** retried (visible in the Network tab: exactly one request), while a `500` is retried once.
- [ ] React Query Devtools is visible in `npm run dev` and absent from the production build (`npm run build && npm start`).
- [ ] The `QueryClient` is created once per browser session inside the provider (not recreated on every render), and the `Toaster` is mounted once.
- [ ] `Paginated<T>` is exported from `lib/types.ts` and used by the client's typing example; there is no `any` anywhere in `lib/`.
- [ ] No component or file other than `api-client.ts` calls `fetch` directly.
- [ ] Screenshots of every new or changed screen (desktop and 375 px, including loading/empty/error states where relevant) are attached to the PR. This issue has no new screen, so attach the Network tab screenshot instead.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #26`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
Create:
- `frontend/src/lib/api-client.ts` (with `ApiError`)
- `frontend/src/lib/query-client.ts`
- `frontend/src/lib/types.ts` (`Paginated<T>`)
- `frontend/src/app/providers.tsx`

Modify:
- `frontend/src/app/layout.tsx`: wrap the app in the providers (small edit, nobody else edits it now).
- `frontend/.env.example`: add `NEXT_PUBLIC_API_URL` if missing.
- `backend/src/main.ts`: only if CORS does not yet allow `FRONTEND_URL` with credentials (one small change; tell the reviewer).

Do not touch: `components/layout/` (#27), `components/shared/` and `lib/domain-types.ts` (#28), `features/auth/` (#30, #31), `lib/query-keys.ts` (#38).

## Out of scope
- Feature API files (`features/*/api.ts`) and hooks: they come with each feature.
- The login page and `useCurrentUser` (#30 and #31).
- Route protection middleware (#31).
- Query keys factory (#38) and the toast helper `notifyError` (#29).
