---
id: 37
title: "feat(comments): comments list and add/delete"
day: 8
priority: P0
type: frontend
labels: [P0, frontend, day-8]
milestone: "Week 2 – Frontend and Integration"
assignee: B
reviewer: A
hours: 2.5
depends_on: [35]
stories: [US-TD2, US-TD3, US-TD4]
branch: feature/37-comments-list-add-delete
pr_title: "feat(comments): comments list and add/delete"
---

## Description
Add the comments section to the task details page from #35: a paginated list (oldest first), an add-comment form and delete for allowed users. It uses contract endpoint 19 (`GET /tasks/:taskId/comments`), endpoint 20 (`POST /tasks/:taskId/comments`) and endpoint 21 (`DELETE /comments/:id`). Start with plain, safe mutations; optional issue #41 later makes "add comment" optimistic. See the end of [05 §5.7](../docs/05-ui-ux-design.md#57-task-details-taskstaskid).

## Business context
Comments are how teammates discuss work without leaving the task, so decisions stay attached to the task instead of getting lost in chat. People need to trust that their text is saved and that only the author (or an admin) can remove it. Without comments the task page is read-only information.

## Technical requirements
1. Create `frontend/src/features/comments/` with `api.ts`, `hooks.ts`, `schemas.ts`, `types.ts` (`Comment` from `CommentDto` in [04 §3](../docs/04-api-contract.md#3-shared-schemas)) and `components/` (`CommentsSection`, `CommentList`, `CommentItem`, `CommentForm`).
2. `useComments(taskId, page)` (default limit 20, as in the contract), `useAddComment(taskId)`, `useDeleteComment(taskId)`. On success invalidate the comments list of that task ([02 §4.5](../docs/02-architecture.md#45-cache-invalidation-matrix-what-a-mutation-must-refresh)).
3. Display with **numbered pagination** (reuse `Pagination` from #28) rather than "load more". Show the heading "Comments (N)" using `meta.total`.
4. Each item: author initials avatar, author name, relative time with the exact date in a `title` tooltip (use `formatRelativeTime` from `lib/format.ts`, created in #33; do not write another one), and the comment text (preserve line breaks, render as plain text, never as HTML).
5. `CommentForm`: textarea, live counter `x/1000`, submit button disabled when the text is blank (after trimming) or over 1000, Zod schema in `schemas.ts`, React Hook Form. On success clear the textarea and show a toast.
6. Delete icon button (with `aria-label="Delete comment"`) is shown only if the current user is the comment's author or an ADMIN; it opens a `ConfirmDialog`.
7. Archived project: hide the form and delete buttons and show a note ("Comments are read-only because this project is archived"). `TaskDto` only contains `project.id` and `project.name`, so read the project with `useProject(task.project.id)` (`features/projects/use-project.ts` from #33) and check its `status`.
8. Empty state: "No comments yet". Loading skeleton and error with retry for the list.
9. Mount `CommentsSection` in the placeholder left by #35 in `TaskDetails.tsx`.

## References
- **Visual reference:** open the [clickable prototype](../docs/prototype/index.html) and read the [design system and interaction spec](../docs/10-design-system-and-prototype.md) (match spacing, states and behaviour).
- [05 §5.7 Task details (comments part)](../docs/05-ui-ux-design.md#57-task-details-taskstaskid), [§3.3 Dates](../docs/05-ui-ux-design.md#33-other), [§10 Accessibility](../docs/05-ui-ux-design.md#10-accessibility-checklist)
- [04 contract endpoints 19-21](../docs/04-api-contract.md#4-endpoints), [§1.4 Pagination](../docs/04-api-contract.md#14-pagination-all-list-endpoints)
- [01 §4 Roles and permissions](../docs/01-requirements.md#4-roles-and-permissions)
- [02 §4.4 Query keys](../docs/02-architecture.md#44-query-keys-libquery-keysts)

## Implementation hints
- **XSS in one sentence:** if you render user text as HTML, someone can post a script that runs in everybody's browser. React escapes text by default, so just render the string as a child; never use `dangerouslySetInnerHTML`.
- **Line breaks:** Tailwind's `whitespace-pre-wrap` keeps newlines; long unbroken words may need `break-words`.
- **Query key detail:** the list key includes the page number (see [02 §4.4](../docs/02-architecture.md#44-query-keys-libquery-keysts)). After adding a comment, invalidate the whole comments key for the task, not only the current page.
- **Relative time** is already a pure helper in `lib/format.ts`; just import it.
- Where to land after adding a comment when you are on page 1 of 3? The newest comment is on the last page; decide and document it in the PR (jumping to the last page is a good choice).

## Acceptance criteria
- [ ] A task with seeded comments shows them oldest first with author name and relative time ("3 days ago"); hovering the time shows the exact date and time.
- [ ] The heading shows the total, e.g. "Comments (3)", and with more than 20 comments pagination appears and page 2 loads the next batch.
- [ ] A task without comments shows "No comments yet".
- [ ] The "Comment" button is disabled for empty or whitespace-only text; the counter turns red/warns at more than 1000 characters and submit stays disabled.
- [ ] Adding a comment: the request body is `{ "body": "..." }` with the text trimmed; the API replies `201`; the textarea clears, the toast says a success message, and the new comment appears in the list.
- [ ] Newlines typed in the comment are preserved when displayed; text like `<b>hi</b>` is shown literally and not rendered as HTML.
- [ ] If the API replies `400`/`409`/other errors, the typed text stays in the textarea and an error toast shows the API message.
- [ ] As `mike@acme.test`, the delete icon appears only on Mike's own comments; as `admin@acme.test` it appears on all comments.
- [ ] Deleting asks for confirmation; confirming removes the comment, shows a toast, and the heading count decreases; the API replied `204`.
- [ ] If a delete returns `403` (for example forced via the API), the error toast reads `You don't have permission to do that.` and the comment stays.
- [ ] For a task in an archived project the form and delete icons are not shown and the read-only note is.
- [ ] The delete icon button is keyboard reachable and has an accessible name; the textarea has a visible or `aria-label` label.
- [ ] At 375 px nothing overflows horizontally, including long words without spaces.
- [ ] Screenshots of every new or changed screen (desktop and 375 px, including loading/empty/error states where relevant) are attached to the PR.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #37`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `frontend/src/features/comments/api.ts`, `hooks.ts`, `schemas.ts`, `types.ts`
- Create `frontend/src/features/comments/components/CommentsSection.tsx`, `CommentList.tsx`, `CommentItem.tsx`, `CommentForm.tsx`
- Modify `frontend/src/features/tasks/components/TaskDetails.tsx` (yours from #35): replace the Comments placeholder with `<CommentsSection />`. Do this after #35 is merged.
- Import (do not edit) `formatRelativeTime` from `lib/format.ts` and `useProject` from `features/projects/use-project.ts` (both from #33).
Do not touch: `features/tasks/permissions.ts` (#34), `features/tasks/hooks.ts` (#33), `lib/query-keys.ts` (#38).

## Out of scope
- Optimistic add with rollback (optional issue #41).
- Editing a comment (optional issue #56).
- @mentions, attachments, markdown, real-time updates.
