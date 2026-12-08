---
id: 45
title: "feat(frontend): error boundary, 404, forbidden state and overdue indicator"
day: 10
priority: P1
type: frontend
labels: [P1, frontend, day-10]
milestone: "Week 2 – Frontend and Integration"
assignee: B
reviewer: A
hours: 2
depends_on: [35, 33]
stories: [US-T1, US-TD1]
branch: feature/45-error-boundary-404-forbidden-overdue
pr_title: "feat(frontend): error boundary, 404, forbidden state and overdue indicator"
---

## Description
Real users hit unhappy paths: a page crashes, a link points to something that does not exist, or the API says "you are not allowed". Today those cases probably show a blank screen or a raw error. This issue gives every one of them a clear, friendly screen, and adds the red "Overdue" indicator for late tasks. Behaviour is specified in [05 - UI/UX design](../docs/05-ui-ux-design.md#5-screens) and the "every screen has four states" principle in [section 1](../docs/05-ui-ux-design.md#1-design-principles).

## Business context
When a page crashes, a link is wrong or the API says "not allowed", users need clear guidance instead of a blank screen. The overdue marker helps team members and admins spot late work at a glance, which is the main reason to track due dates at all.

## Technical requirements
1. `app/error.tsx`: an error boundary (a React component that catches crashes in the page below it). It shows a short message and a **Try again** button that calls the `reset` function Next.js passes in. It must be a client component and must not print the technical error to the user.
2. `app/not-found.tsx`: global 404 page with the text "Page not found" and a link to `/dashboard`. Polish it if #31 only created a basic one.
3. `components/shared/ForbiddenState.tsx`: shown when the API answers `403`. Contains a title, the message "You don't have permission to do that." and a link back to the dashboard.
4. One consistent rule for page-level query errors: `ApiError` status `404` -> not-found view (for tasks: "Task not found"), `403` -> `ForbiddenState`, anything else -> the existing `ErrorState` with retry. Put the decision in **one** small helper or component and use it on the project details page and the task details page.
5. `isOverdue(task)` helper in the tasks feature (for example `features/tasks/utils.ts`). A task is overdue when `dueDate` is earlier than today **and** status is not `DONE`. Compare the `YYYY-MM-DD` strings; do not rely on timezone-sensitive `Date` parsing.
6. A due-date formatter in `lib/format.ts` producing `Mar 14, 2026` (see [05 section 3.3](../docs/05-ui-ux-design.md#33-other)).
7. Use `isOverdue` in the task table (#33) and on the task details page (#35): overdue dates are red (`text-red-600`) **and** show the word "Overdue" (text, not colour only).
8. Remove leftovers from earlier issues: the temporary `/dev/components` page (from #28), unused showcase components, and any `console.log`.

## References
- **Visual reference:** open the [clickable prototype](../docs/prototype/index.html) and read the [design system and interaction spec](../docs/10-design-system-and-prototype.md) (match spacing, states and behaviour).
- [05 - UI/UX: design principles (four states)](../docs/05-ui-ux-design.md#1-design-principles)
- [05 - UI/UX: overdue and date formats](../docs/05-ui-ux-design.md#33-other)
- [05 - UI/UX: toast and error copy](../docs/05-ui-ux-design.md#8-toast-copy-consistency)
- [05 - UI/UX: accessibility checklist](../docs/05-ui-ux-design.md#10-accessibility-checklist)
- [01 - Requirements: roles and permissions](../docs/01-requirements.md#4-roles-and-permissions)
- [04 - API contract: error response](../docs/04-api-contract.md#13-error-response-all-errors)
- [07 - Code quality: frontend rules](../docs/07-code-quality-standards.md#5-frontend-rules) (rule 7: no business logic in JSX)

## Implementation hints
- **Error boundary:** in the Next.js App Router, an `error.tsx` file next to a route automatically wraps that route. Read the "Error Handling" page of the Next.js docs; note it must start with `'use client'`.
- **The timezone trap:** `new Date("2026-03-14")` is interpreted as midnight **UTC**, which can display as March 13 in some timezones. For comparison, build today's date as a `YYYY-MM-DD` string from the local year/month/day and compare strings; they sort correctly because the format is fixed-width.
- Idea in 4 lines:
  ```ts
  // today = local date as "YYYY-MM-DD"
  // overdue when dueDate !== null && dueDate < today && status !== 'DONE'
  ```
- For the date formatter you can split the string yourself (`year`, `month`, `day`) and use a month-name array, or `Intl.DateTimeFormat` with a `Date` created from those local parts.
- Keep "what to show" (a component) separate from "which error is it" (the helper). Pages should stay thin.
- Accessibility: the word "Overdue" must be real text (or visually hidden text) so screen readers get it; do not rely on the red colour alone.

## Acceptance criteria
- [ ] Visiting an unknown URL such as `/does-not-exist` shows "Page not found" with a working link to `/dashboard`.
- [ ] Opening `/tasks/<random-valid-uuid>` shows the "Task not found" view, not a blank page or a toast only.
- [ ] Temporarily making a page component throw an error (do not commit this) shows the `error.tsx` screen; **Try again** re-renders the page. No stack trace is visible to the user.
- [ ] When an API call returns `403` (force it locally, for example with a member calling an admin-only action through a throwaway change), `ForbiddenState` is shown with the text "You don't have permission to do that." Add a screenshot to the PR.
- [ ] A task with `dueDate` yesterday and status `TODO` shows a red date plus the text "Overdue" in both the table and the details page.
- [ ] A task due **today**, a task due in the future, a task with no due date, and an overdue task with status `DONE` do **not** show "Overdue".
- [ ] `isOverdue` is defined once and imported by both places (no duplicated date comparison in JSX).
- [ ] Due dates display like `Mar 14, 2026`, and the displayed day matches the stored `YYYY-MM-DD` value (check around midnight or by changing your OS timezone).
- [ ] `grep -r "dev/components" frontend/src` finds nothing and the route returns 404.
- [ ] Everything works at 375 px width without horizontal page scroll.
- [ ] Screenshots of every new or changed screen (desktop and 375 px, including loading/empty/error states where relevant) are attached to the PR.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #45`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `frontend/src/features/tasks/utils.ts` (`isOverdue`).
- Create `frontend/src/components/shared/ForbiddenState.tsx` and one small component or helper that decides which error view to show (for example `frontend/src/components/shared/QueryErrorView.tsx`).
- Create `frontend/src/app/error.tsx` and `frontend/src/app/not-found.tsx`; if #31 already created a basic `not-found.tsx`, improve that file instead.
- Modify `frontend/src/lib/format.ts` (append the due-date formatter only; do not change other functions).
- Modify the task table component from #33, the task details components from #35 and the two page files (`projects/[projectId]/page.tsx`, `tasks/[taskId]/page.tsx`) to use the new pieces. All of these are your own earlier work as Intern B, so pull `develop` first.
- Delete `frontend/src/app/dev/components/page.tsx` and any unused showcase components.

Do not touch: `features/*/hooks.ts` and `lib/query-keys.ts` (owned by #38), `TaskFormDialog.tsx` (#34).

## Out of scope
- Unit tests for `isOverdue` are optional here (a nice bonus if you finish early); a full test setup belongs to optional issue #55.
- New backend behaviour or changing API messages.
- Redesigning the layout, adding dark mode, or logging errors to an external service.
