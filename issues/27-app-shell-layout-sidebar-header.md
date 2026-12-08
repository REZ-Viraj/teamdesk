---
id: 27
title: "feat(frontend): app shell — layout, sidebar and header"
day: 6
priority: P0
type: frontend
labels: [P0, frontend, day-6]
milestone: "Week 2 – Frontend and Integration"
assignee: B
reviewer: A
hours: 2.5
depends_on: [4]
stories: [US-A4]
branch: feature/27-app-shell-layout-sidebar-header
pr_title: "feat(frontend): app shell — layout, sidebar and header"
---

## Description
Every logged-in page of TeamDesk shares the same frame: a header on top, a navigation sidebar on the left and the page content next to it. This frame is called the **app shell**. You build it once, as a **layout** (a Next.js file that wraps all pages inside a folder), so each page only has to provide its own content. The shell must also work on phones, where the sidebar becomes a slide-in drawer. Real user data arrives in #31; for now the header shows a placeholder user. See the [app shell design](../docs/05-ui-ux-design.md#4-app-shell-all-authenticated-pages).

## Business context
Every logged-in page shares the same frame, so building it once keeps all screens consistent and lets every later page focus on its own content. Without it, the pages built in #32 to #42 would each have their own navigation and break on phones.

## Technical requirements
1. Create the **route group** `frontend/src/app/(app)/` (the parentheses mean the folder name is not part of the URL) with `layout.tsx` that renders the shell around `children`.
2. Components in `frontend/src/components/layout/`:
   - `Sidebar`: links **Dashboard** (`/dashboard`), **Projects** (`/projects`), **Members** (`/users`) with icons from `lucide-react`; the active link is highlighted and has `aria-current="page"`. A child route such as `/projects/123` keeps **Projects** active.
   - `Header`: hamburger button (visible only below 1024 px), app name `TeamDesk`, the organization name, and a user-menu placeholder showing avatar initials and a name (a `DropdownMenu` from shadcn/ui is fine).
   - `PageHeader`: props `title`, optional `description`, optional `actions` (right-aligned), optional `backHref` (renders a "back" link).
   - A small `MobileNav` (or similar) using the shadcn **Sheet** component as the slide-over drawer.
3. Layout rules: sidebar fixed at 240 px from 1024 px up; below 1024 px the sidebar is hidden and opens as a drawer from the hamburger. Content area max width about 1200 px, padding 24 px.
4. Stub pages inside `(app)`: `dashboard/page.tsx`, `projects/page.tsx`, `users/page.tsx`, each showing a `PageHeader` with its title and a short placeholder text. Real content comes later. (The root `/` already redirects to `/dashboard` from #04.)
5. Placeholder data (user name, initials, organization name) lives in **one** clearly named constant. Mark it with a comment `TODO(#31)`: #31 replaces it with the real current user. This is the only TODO allowed in this PR.
6. Add the shadcn components you need that are not installed yet (for example `sheet`, `avatar`) using the shadcn CLI.

## References
- **Visual reference:** open the [clickable prototype](../docs/prototype/index.html) and read the [design system and interaction spec](../docs/10-design-system-and-prototype.md) (match spacing, states and behaviour).
- [UI design: app shell](../docs/05-ui-ux-design.md#4-app-shell-all-authenticated-pages)
- [UI design: sitemap and routes](../docs/05-ui-ux-design.md#2-sitemap-and-routes)
- [UI design: responsive behaviour](../docs/05-ui-ux-design.md#9-responsive-behaviour)
- [UI design: accessibility checklist](../docs/05-ui-ux-design.md#10-accessibility-checklist)
- [UI design: shared component inventory](../docs/05-ui-ux-design.md#6-shared-component-inventory)
- [Architecture: frontend principles and folder structure](../docs/02-architecture.md#2-repository-structure)

## Implementation hints
- **Route groups:** `app/(app)/dashboard/page.tsx` is served at `/dashboard`. The group only exists so that `(app)/layout.tsx` wraps these pages and not the login page.
- **Server vs client components:** by default a component runs on the server. Anything using hooks (`usePathname`, `useState`) or event handlers needs `'use client'` at the top. Keep the client parts small: for example only the nav link list and the drawer.
- **Responsive with Tailwind:** use the `lg:` prefix for "1024 px and up", e.g. hidden by default and visible from `lg`. Mobile-first means you write the small-screen style first.
- **Active link:** compare `usePathname()` with each link; `pathname.startsWith('/projects')` handles child routes. Put the nav items in one array so adding an item is a one-line change.
- **Avoid sideways scroll:** a wide child inside a flex layout needs `min-w-0` or `overflow-x-auto` on its own container; fix the cause, do not hide overflow on `body`.
- The Sheet component is built on Radix, which already gives you focus trap and `Esc`. Test it with the keyboard instead of assuming.
- Use text for icon-only controls through `aria-label` or visually hidden text, see the accessibility checklist.

## Acceptance criteria
- [ ] Visiting `/dashboard`, `/projects` and `/users` shows the same shell: header on top, sidebar on the left, page title and placeholder in the content area.
- [ ] On a window **1024 px or wider**, the sidebar is always visible, 240 px wide, and the hamburger is **not** shown.
- [ ] On a window **below 1024 px**, the sidebar is hidden and the hamburger is visible; clicking it opens a drawer containing the same three links.
- [ ] The drawer closes when a link is clicked, when the overlay is clicked and when `Esc` is pressed; focus moves into the drawer when it opens and back to the hamburger when it closes.
- [ ] The current page's link is visually highlighted **and** has `aria-current="page"`; on `/projects/anything` (any child path) Projects stays active.
- [ ] Header shows `TeamDesk`, an organization name and a user-menu button with initials (placeholder values). The menu opens with the keyboard (`Enter` or `Space`) and closes with `Esc`.
- [ ] `PageHeader` renders title, optional description, optional right-aligned actions and an optional back link; verify by using each prop at least once on the stub pages (or in a short note with a screenshot).
- [ ] At 375 px width there is **no horizontal page scrollbar** on any of the three pages.
- [ ] Every interactive element can be reached with `Tab` in a sensible order and shows a visible focus ring; the hamburger and any icon-only button have an `aria-label`.
- [ ] The page uses landmarks: `<header>`, `<nav aria-label="Main">` (or equivalent) and `<main>`.
- [ ] The root `/` still redirects to `/dashboard`, and the shell does not appear on pages outside the `(app)` group (for example, a temporary `/login` stub, if it exists).
- [ ] Layout components are small and typed (no `any`); only the parts that need state or `usePathname` carry `'use client'`, not the whole layout by default.
- [ ] The placeholder user/org constant is in one file only.
- [ ] Screenshots of desktop and 375 px views (including the open drawer) are attached to the PR.
- [ ] Screenshots of every new or changed screen (desktop and 375 px, including loading/empty/error states where relevant) are attached to the PR.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #27`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
Create:
- `frontend/src/app/(app)/layout.tsx`
- `frontend/src/components/layout/Sidebar.tsx`, `Header.tsx`, `PageHeader.tsx`, `MobileNav.tsx`
- `frontend/src/components/layout/placeholder-user.ts` (the single `TODO(#31)` placeholder constant)
- Stub pages: `frontend/src/app/(app)/dashboard/page.tsx`, `projects/page.tsx`, `users/page.tsx` (later replaced by #42, #32 and #36 after this PR is merged)
- shadcn components added by the CLI under `frontend/src/components/ui/` (for example `sheet.tsx`, `avatar.tsx`, `dropdown-menu.tsx`)

Modify:
- `frontend/package.json`: only what the shadcn CLI changes. If it conflicts with another PR, rebase and re-run `npm install`.

Do not touch: `lib/api-client.ts` and `app/providers.tsx` (#26), `components/shared/` (#28), `features/` (later issues), `middleware.ts` (#31).

## Out of scope
- Fetching the real user, role badge or logout (#31).
- Page content: tables, dashboards, forms (later issues).
- Route protection and redirects to `/login` (#31).
- Dark mode (optional issue #54).
