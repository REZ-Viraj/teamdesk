---
id: 54
title: "feat(frontend): dark-mode toggle"
day: 10
priority: P2
type: frontend
labels: [P2, frontend, day-10]
milestone: "Week 2 – Frontend and Integration"
assignee: unassigned
reviewer: the intern who did not pick it up
hours: 3
depends_on: [46]
stories: [US-X6]
branch: feature/54-dark-mode-toggle
pr_title: "feat(frontend): dark-mode toggle"
---

## Description
**Only start this issue with mentor permission.** Many people prefer a dark interface, especially at night. shadcn/ui is built on **CSS variables** (named colours such as `--background`) that can be swapped for a dark set of values, so most of the work is wiring a toggle, remembering the choice, and checking that our custom badges are still readable. The light theme is required and the dark theme is an optional extra in [05 - UI/UX](../docs/05-ui-ux-design.md#33-other). Story: US-X6.

## Business context
Many people work in dark rooms or simply prefer a dark interface to reduce eye strain, and apps that ignore the system setting feel dated. It is also a good exercise in design tokens and accessible contrast: every colour must stay readable in both themes.

## Technical requirements
1. Enable the dark colour set: shadcn's generated `globals.css` already defines variables for a `.dark` class. Make sure Tailwind is configured to switch themes with that class.
2. Add a theme provider, using the `next-themes` package (or a small hand-written equivalent if the mentor prefers). Defaults: follow the operating system (`prefers-color-scheme`), and remember an explicit user choice in the browser.
3. Add a **ThemeToggle** control to the header user menu or next to it, offering Light, Dark and System. It must be keyboard operable and have an accessible name (icon-only buttons need an `aria-label`).
4. Avoid the "flash of wrong theme" on page load (the page briefly shows light before switching to dark).
5. Review the `StatusBadge`, `PriorityBadge` and `RoleBadge` colours from [05 section 3](../docs/05-ui-ux-design.md#3-design-tokens). Add `dark:` variants so text stays readable. Also check the red "Overdue" text, the archived banner, skeletons, table row hover and dialogs.
6. Replace any hard-coded colours such as `bg-white` or `text-black` in components with theme tokens (`bg-background`, `text-foreground`, `border`, ...).
7. Update [05 - UI/UX](../docs/05-ui-ux-design.md#33-other) to say dark theme is implemented.

## References
- [05 - UI/UX: design tokens (badges)](../docs/05-ui-ux-design.md#3-design-tokens)
- [05 - UI/UX: accessibility checklist](../docs/05-ui-ux-design.md#10-accessibility-checklist) (contrast and text-not-colour-only)
- [01 - Requirements: optional stories](../docs/01-requirements.md#27-optional-stories--could)
- [07 - Code quality: frontend rules](../docs/07-code-quality-standards.md#5-frontend-rules)
- shadcn/ui documentation, "Dark mode" page (external; read it before you start)

## Implementation hints
- **How it works:** a class named `dark` on the `<html>` element switches all CSS variables to their dark values. The provider adds or removes that class.
- Typical setup idea:
  ```tsx
  <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
    {children}
  </ThemeProvider>
  ```
  `next-themes` needs `suppressHydrationWarning` on the `<html>` tag because the server cannot know the theme.
- Reading the saved theme only works in the browser, so render the toggle's current state only after the component has mounted, otherwise you get a server/client mismatch.
- Tailwind colour classes like `bg-green-100 text-green-700` are not theme-aware. Pair each with a dark version, for example `dark:bg-green-900/40 dark:text-green-300`, then measure; do not guess.
- Colour must never be the only signal (doc 05 section 10): the badges keep their text labels in both themes.
- Quick testing: DevTools -> Rendering -> "Emulate CSS prefers-color-scheme".

## Acceptance criteria
- [ ] A visible theme control offers Light, Dark and System, and each option changes the whole app immediately without a page reload.
- [ ] The choice is remembered after a browser refresh and after closing and reopening the tab.
- [ ] With "System" selected, switching your operating system between light and dark changes the app accordingly.
- [ ] Reloading the page in dark mode shows no visible flash of the light theme, and the browser console has no hydration warnings.
- [ ] The toggle works with the keyboard (Tab to focus, Enter/Space to open, arrow keys to choose, Esc to close) and has an accessible name.
- [ ] Every status badge, priority badge, role badge and the overdue text has a contrast ratio of at least 4.5:1 in **both** themes. Record the check (browser DevTools contrast checker or similar) with a short table in the PR.
- [ ] Screenshots of the dashboard, projects list, project details with the task table, task details and a dialog in dark mode are attached to the PR.
- [ ] No page has unreadable text, invisible borders or white boxes in dark mode; the login page also respects the theme.
- [ ] No hard-coded `bg-white`/`text-black` remains in `components` or `features` (the PR shows the `grep` result).
- [ ] Screenshots of every new or changed screen (desktop and 375 px, including loading/empty/error states where relevant) are attached to the PR.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #54`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `frontend/src/components/layout/ThemeToggle.tsx` (Light / Dark / System menu) and `frontend/src/components/layout/ThemeProvider.tsx` (thin wrapper around `next-themes`).
- Modify `frontend/package.json` (add `next-themes`; only one optional issue should change dependencies at a time).
- Modify `frontend/src/app/layout.tsx` (`suppressHydrationWarning`) and `frontend/src/app/providers.tsx` (wrap with the provider): both are shared files, so make the edits small and last.
- Modify `frontend/src/components/layout/Header.tsx` (place the toggle) and `frontend/src/app/globals.css` (check the `.dark` variables).
- Modify the badge components in `frontend/src/components/shared/` (`StatusBadge`, `PriorityBadge`, `RoleBadge`) to add `dark:` variants, and replace hard-coded colours where found.
- Modify `docs/05-ui-ux-design.md` (state that dark theme is implemented).

Do not touch: feature logic in `frontend/src/features/` beyond swapping colour classes, and other optional issues.

## Out of scope
- Custom brand colours, more than two themes, or per-user theme saved on the server (no backend change).
- Redesigning components or the layout.
- Animations between themes.
