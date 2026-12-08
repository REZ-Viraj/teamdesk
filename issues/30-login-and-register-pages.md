---
id: 30
title: "feat(auth): login and register pages"
day: 6
priority: P0
type: frontend
labels: [P0, frontend, day-6]
milestone: "Week 2 – Frontend and Integration"
assignee: A
reviewer: B
hours: 3
depends_on: [26, 29]
stories: [US-A1, US-A2]
branch: feature/30-login-and-register-pages
pr_title: "feat(auth): login and register pages"
---

## Description
Build the Login and Register pages. They talk to contract endpoints 2 (`POST /auth/register`) and 3 (`POST /auth/login`), finished in issue #20. A user who registers also gets a new organization and becomes its ADMIN. This is your first full pass through the frontend layering: **page -> component -> hook -> api -> API client** (see [05 §5.1-5.2](../docs/05-ui-ux-design.md#51-login-login) and [02 §4.1-4.2](../docs/02-architecture.md#41-principles)).

## Business context
Nobody can use TeamDesk without signing in, so these two screens are the front door of the product. Registering is also how a new company (organization) gets started, so a broken form here means no new customers and a confusing login means support requests from the very first minute.

## Technical requirements
1. Create the feature folder `frontend/src/features/auth/` with `api.ts`, `hooks.ts`, `schemas.ts`, `types.ts` and `components/` (`LoginForm.tsx`, `RegisterForm.tsx`).
2. `types.ts`: `CurrentUser`, `LoginInput`, `RegisterInput`, written by hand from `CurrentUserDto` in [04 §3](../docs/04-api-contract.md#3-shared-schemas). Issue #31 imports `CurrentUser` from here.
3. `schemas.ts`: Zod schemas `loginSchema` and `registerSchema` that **mirror the API rules** of contract endpoints 2 and 3 (fullName 2-100, organizationName 2-100, email valid and at most 255, password 8-72 with at least one letter and one digit).
4. `api.ts` calls the shared API client from #26; `hooks.ts` exposes `useLogin()` and `useRegister()` mutations. On success, put the returned user into the `['auth', 'me']` cache entry (see [02 §4.4](../docs/02-architecture.md#44-query-keys-libquery-keysts); issue #38 later moves this key into the factory), then redirect to the `redirect` query parameter if present, otherwise `/dashboard`.
5. Forms use React Hook Form + `zodResolver` and the `FormField` / `notifyError` / `applyApiErrorsToForm` helpers from #29.
6. Create the `(auth)` route group with a layout that centres a card on the page; add `app/(auth)/login/page.tsx` and `app/(auth)/register/page.tsx` that only compose the form components (pages stay thin).
7. Register shows the hint "At least 8 characters, with a letter and a number" under the password field and has a link back to Login; Login links to Register.

## References
- **Visual reference:** open the [clickable prototype](../docs/prototype/index.html) and read the [design system and interaction spec](../docs/10-design-system-and-prototype.md) (match spacing, states and behaviour).
- [05 §5.1 Login](../docs/05-ui-ux-design.md#51-login-login) and [§5.2 Register](../docs/05-ui-ux-design.md#52-register-register)
- [04 §4.2 Auth endpoints](../docs/04-api-contract.md#4-endpoints) (endpoints 2 and 3) and [04 §2 Authentication](../docs/04-api-contract.md#2-authentication-details)
- [02 §4.1 Principles](../docs/02-architecture.md#41-principles) and [§4.5 Invalidation matrix](../docs/02-architecture.md#45-cache-invalidation-matrix-what-a-mutation-must-refresh)
- [01 Requirements: US-A1, US-A2](../docs/01-requirements.md)

## Implementation hints
- **Redirect safety:** only follow a `redirect` value that starts with a single `/` (an internal path). Otherwise an attacker could send users to another website after login ("open redirect").
- **Cache after login:** the previous user's cached data must not leak to the next user. The invalidation matrix says login/logout clear everything; think about whether you clear the cache or just set the fresh `auth.me` value, and write the reason in your PR.
- **Where do errors go?** `401` on login is expected user behaviour, so the API client must not treat it as "session expired" (see [02 §4.3](../docs/02-architecture.md#43-api-client-contract-libapi-clientts): the 401 handler skips auth calls).
- Zod rules live in `schemas.ts`, never inline in the component. Zod's `.regex()` is handy for "has a letter" and "has a digit".
- Use `router.replace` (not `push`) after login so the Back button does not return to the login page.

## Acceptance criteria
- [ ] `/login` shows Email and Password fields with visible labels and a "Sign in" button; pressing Enter in either field submits.
- [ ] Submitting an empty login form shows field errors under the inputs and sends **no** request.
- [ ] Wrong credentials (API `401`, message "Invalid email or password") show that text as an **inline form error** above the button, not as a toast, and do not say which field was wrong.
- [ ] A deactivated user (API `403`, "Account is deactivated") sees that message inline.
- [ ] While a request is pending, the submit button is disabled and shows a spinner; the fields cannot be double-submitted.
- [ ] Successful login with `admin@acme.test` / `Password123` redirects to `/dashboard`; opening `/login?redirect=/projects` and logging in lands on `/projects`.
- [ ] `/register` has Full name, Organization name, Email, Password; Zod blocks a password like `abcdefgh` (no digit), `12345678` (no letter) and one shorter than 8 characters, with a clear message each.
- [ ] Registering with an email that already exists (API `409`) shows "This email is already registered" **on the email field**.
- [ ] A `400` from the API with `details` puts each message under the matching field.
- [ ] After a successful registration the user is logged in (cookie set by the API) and lands on `/dashboard`.
- [ ] The password input is masked (`type="password"`) and autocomplete attributes are set sensibly (`email`, `current-password` / `new-password`).
- [ ] At 375 px width the card fits with no sideways scroll.
- [ ] Screenshots of every new or changed screen (desktop and 375 px, including loading/empty/error states where relevant) are attached to the PR.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #30`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `frontend/src/features/auth/api.ts`, `hooks.ts` (`useLogin`, `useRegister`), `schemas.ts`, `types.ts`
- Create `frontend/src/features/auth/components/LoginForm.tsx` and `RegisterForm.tsx`
- Create `frontend/src/app/(auth)/layout.tsx`
- Create `frontend/src/app/(auth)/login/page.tsx` and `frontend/src/app/(auth)/register/page.tsx`
- Modify nothing else. Issue #31 (Intern B) will later import `CurrentUser` from your `types.ts` but adds its own hooks in a separate file.
Do not touch: `frontend/src/middleware.ts` and `features/auth/use-session.ts` (#31), `lib/api-client.ts` (#26), `components/shared/*` (#28, #29).

## Out of scope
- Route protection / middleware, `useCurrentUser` and logout (issue #31). Until #31 lands, protected pages are not redirected automatically.
- "Forgot password", social login or email verification (not in the MVP).
- Shared components themselves (issue #29) - only use them.
