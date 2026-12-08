---
id: 48
title: "refactor(frontend): quality-checklist pass"
day: 10
priority: P0
type: architecture
labels: [P0, architecture, day-10]
milestone: "Week 2 – Frontend and Integration"
assignee: B
reviewer: A
hours: 2.5
depends_on: [46]
stories: []
branch: feature/48-frontend-quality-pass
pr_title: "refactor(frontend): quality-checklist pass"
---

## Description
Same idea as #47, for the frontend: no new features, only making the existing code cleaner, more consistent and more accessible. You review your own team's UI code against the written standards, fix the findings and document them. Because behaviour must not change, test the main journeys by hand before and after.

## Business context
The frontend is what every user sees, so inconsistent screens, missing loading or error states and unusable keyboard navigation are noticed immediately. This pass makes the UI consistent and accessible for people who use a keyboard, a screen reader or a phone, and leaves code the next developer can understand.

## Technical requirements
1. Read the frontend rules in [07 - Code quality standards, section 5](../docs/07-code-quality-standards.md#5-frontend-rules) and the [accessibility checklist](../docs/05-ui-ux-design.md#10-accessibility-checklist).
2. Search `/frontend/src` for `console.`, `: any`, `as any`, `eslint-disable`, `debugger`, `TODO`, commented-out code and inline `style={{` and fix or justify each.
3. Find and fix duplicated JSX and logic: repeated badge markup, repeated permission checks (`canEditTask` must exist **once**, in `features/tasks/permissions.ts`), repeated date formatting, repeated error-to-toast code.
4. Check component size and responsibility: any component over roughly 150 lines or holding unrelated state is split.
5. Make sure **every data screen has four states** (loading, error with retry, empty, success). Create a table in the PR: `screen | loading | error | empty | success`, one row each for dashboard, projects, project details (tasks), task details, comments, users.
6. Check the app at 375 px width and at desktop width: no horizontal page scroll, dialogs usable, tables scroll inside their container.
7. Run the accessibility checklist: labelled inputs, visible focus, `aria-label` on icon-only buttons, dialogs close on `Esc`, status never shown by colour alone.
8. Remove any development-only pages (for example `/dev/components`) and unused components, hooks, files and dependencies.
9. Write a **findings table** in the PR description: `file | problem | rule | fix` with at least three concrete fixes.

## References
- **Visual reference:** open the [clickable prototype](../docs/prototype/index.html) and read the [design system and interaction spec](../docs/10-design-system-and-prototype.md) (match spacing, states and behaviour).
- [07 - Code quality standards](../docs/07-code-quality-standards.md)
- [05 - UI/UX design: states and components](../docs/05-ui-ux-design.md#6-shared-component-inventory)
- [02 - Architecture: frontend principles](../docs/02-architecture.md#41-principles)

## Implementation hints
- Browser DevTools has a "device toolbar" for the 375 px check, and a Lighthouse "Accessibility" audit that finds many problems quickly.
- If you extract a component, give it one clear job and typed props; do not create a new abstraction used only once.
- Keep each refactor in its own commit so the reviewer can follow it.

## Acceptance criteria
- [ ] No `console.`, `debugger`, `any` or unexplained `eslint-disable` remain in `/frontend/src`.
- [ ] Permission logic exists in one place and is reused by the task table, task details and dialogs.
- [ ] No component fetches data with raw `fetch`/`useEffect`; all server data goes through TanStack Query hooks.
- [ ] The four-state table is in the PR and every cell is "yes" (or has an explanation).
- [ ] At 375 px the page never scrolls sideways on any screen (checked and noted for each screen).
- [ ] Every icon-only button has an accessible name and every form control has a label (spot-checked with keyboard-only navigation).
- [ ] Development-only pages and unused code are removed.
- [ ] `npm run lint` and `npm run build` pass; the main journey (login, create project, create task, change status, comment, logout) still works.
- [ ] The PR contains the findings table (`file | problem | rule | fix`) with at least 3 concrete fixes.
- [ ] Screenshots of every new or changed screen (desktop and 375 px, including loading/empty/error states where relevant) are attached to the PR.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #48`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Modify files inside `frontend/src/` only where a real finding exists. Prefer one commit per kind of fix.
- Create new files only when a finding needs them (for example a shared component extracted from duplicated JSX under `frontend/src/components/shared/`, or `frontend/src/features/tasks/permissions.ts` if it does not exist yet).
- Delete development-only pages and unused components, hooks and dependencies (`frontend/package.json` changes: removals only).
- The findings table and the four-state table go in the PR description; do not add a report file.
- Start after #46 fixes are merged and after #45. Intern A should not merge other frontend changes while this PR is open.

Do not touch: anything under `backend/` (that is #47).

## Out of scope
- New screens or features, visual redesigns, dark mode (optional issue #54).
- Backend changes (that is #47).
