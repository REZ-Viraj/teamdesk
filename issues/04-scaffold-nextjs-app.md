---
id: 4
title: "chore(frontend): scaffold Next.js app with Tailwind and shadcn/ui"
day: 1
priority: P0
type: frontend
labels: [P0, frontend, day-1]
milestone: "Week 1 – Backend and Architecture"
assignee: B
reviewer: A
hours: 2.5
depends_on: [1]
stories: []
branch: feature/4-scaffold-nextjs-app
pr_title: "chore(frontend): scaffold Next.js app with Tailwind and shadcn/ui"
---

## Description
This creates the empty-but-correct frontend: a Next.js app using the App Router, TypeScript, Tailwind CSS and the **shadcn/ui** component kit (components are copied into your repo, so you can read and change them). All screens in Week 2 are built on this foundation. The target structure is in [02 Architecture, section 2](../docs/02-architecture.md#2-repository-structure) and the principles in [section 4.1](../docs/02-architecture.md#41-principles).

## Business context
All Week 2 screens are built on this foundation by both interns. If each of them configured Tailwind, shadcn/ui and the folder layout differently, every frontend PR would turn into a merge conflict, so one clean, agreed starting point saves time for the whole team.

## Technical requirements
1. Create the app in `/frontend` with `create-next-app` using npm and these choices: TypeScript, ESLint, Tailwind CSS, `src/` directory, App Router, import alias `@/*`.
2. Make sure TypeScript runs in **strict mode** (`"strict": true`).
3. Initialise **shadcn/ui** and add these components: `button`, `input`, `label`, `dialog`, `select`, `table`, `skeleton`, `sonner` (toasts), `dropdown-menu`, `badge`, `card`.
4. Install the libraries we will use later: `@tanstack/react-query`, `react-hook-form`, `zod`, `@hookform/resolvers`, `lucide-react`. Do **not** write any code with them yet.
5. Create the folder skeleton from doc 02 section 2 inside `frontend/src`: `app/(auth)`, `app/(app)`, `features/{auth,dashboard,projects,tasks,comments,users}`, `components/{ui,layout,shared}`, `lib/`, `hooks/`. Use `.gitkeep` files for folders that stay empty for now.
6. Environment: create `frontend/.env.example` with `NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1` and `NEXT_PUBLIC_APP_NAME=TeamDesk` ([02 section 4.9](../docs/02-architecture.md#49-environment-variables--frontend-frontendenvexample)). Local copies (`.env.local`) must be git-ignored.
7. Placeholder pages: `/` immediately redirects to `/dashboard`, and `/dashboard` (file `src/app/(app)/dashboard/page.tsx`) shows a simple heading "Dashboard". Set the page title/metadata to "TeamDesk".
8. Delete the default Next.js demo content (logo, links, sample CSS) so the project starts clean.

## References
- [02 Architecture, sections 2 and 4: frontend structure and principles](../docs/02-architecture.md#4-frontend-architecture)
- [05 UI/UX design, section 2: sitemap and routes](../docs/05-ui-ux-design.md#2-sitemap-and-routes)
- [07 Code quality, frontend rules](../docs/07-code-quality-standards.md#5-frontend-rules)

## Implementation hints
- The **App Router** uses folders as URLs: `src/app/(app)/dashboard/page.tsx` becomes `/dashboard`. A folder in parentheses like `(app)` is a **route group**: it groups files (for example to share a layout) without appearing in the URL.
- Variables starting with `NEXT_PUBLIC_` are sent to the browser, so never put secrets in them.
- For the redirect, look at the `redirect()` helper from `next/navigation` (or a redirect rule in the Next config) and decide which is simpler to read.
- shadcn components are normal files you own. Read one (for example `button.tsx`) to see how Tailwind classes and variants are organised.
- The shadcn `toast` component was replaced by `sonner`; follow the current shadcn docs if a command differs from what you remember.

## Acceptance criteria
- [ ] `npm run dev` in `/frontend` starts the app on `http://localhost:3000` without errors or warnings in the terminal.
- [ ] Opening `http://localhost:3000/` redirects to `/dashboard`, which shows the heading "Dashboard" on a clean page (no Next.js starter content).
- [ ] Tailwind works: a utility class (for example `text-2xl font-bold`) visibly styles the dashboard heading.
- [ ] `src/components/ui/` contains the 11 shadcn components listed above, and `import { Button } from "@/components/ui/button"` resolves (alias `@/` works).
- [ ] `package.json` lists the five extra libraries (`@tanstack/react-query`, `react-hook-form`, `zod`, `@hookform/resolvers`, `lucide-react`).
- [ ] The folder skeleton from doc 02 section 2 exists, with `app/` containing only routes/layouts (no business logic).
- [ ] `tsconfig.json` has `"strict": true`; `npm run build` and `npm run lint` both pass.
- [ ] `frontend/.env.example` contains `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_APP_NAME` with the values above; `.env.local` is not tracked by Git.
- [ ] Screenshots of every new or changed screen (desktop and 375 px, including loading/empty/error states where relevant) are attached to the PR.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #4`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create the Next.js project in `frontend/` with `create-next-app` (`frontend/package.json`, `frontend/tsconfig.json`, `frontend/next.config.ts`).
- Create `frontend/components.json` and the 11 shadcn files in `frontend/src/components/ui/` (plus `frontend/src/lib/utils.ts` generated by shadcn).
- Create `frontend/src/app/layout.tsx` (metadata "TeamDesk"), `frontend/src/app/page.tsx` (redirect) and `frontend/src/app/globals.css`.
- Create `frontend/src/app/(app)/dashboard/page.tsx` (heading only).
- Create `frontend/.env.example` with the two `NEXT_PUBLIC_` variables.
- Create `.gitkeep` files in the empty folders (`features/*`, `components/layout`, `components/shared`, `hooks`, `app/(auth)`).

Do not touch: `backend/` (#3), `frontend/src/app/providers.tsx` and `frontend/src/lib/api-client.ts` (#26), `frontend/src/app/(app)/layout.tsx` (#27), ESLint/Prettier setup (#5).

## Out of scope
- The API client, `QueryClientProvider` and the `Toaster` mount (issue #26).
- The app shell with sidebar and header (issue #27) and route protection middleware (issue #31).
- Any real screen or call to the backend.
- Custom theming or dark mode (an optional issue later).
