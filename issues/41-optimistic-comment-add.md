---
id: 41
title: "feat(comments): optimistic comment add"
day: 10
priority: P2
type: frontend
labels: [P2, frontend, day-10]
milestone: "Week 2 – Frontend and Integration"
assignee: B
reviewer: A
hours: 2.5
depends_on: [38, 37]
stories: [US-TD3]
branch: feature/41-optimistic-comment-add
pr_title: "feat(comments): optimistic comment add"
---

## Description
Optional, only when P0/P1 work is done and the mentor agrees. Make "add comment" **optimistic**: the comment appears immediately with a "sending" look and is replaced by the real one when contract endpoint 20 (`POST /tasks/:taskId/comments`) answers. If the server refuses, the temporary comment disappears and the text returns to the input so nothing the user typed is lost. It is the second practice of the pattern from [02 §4.5](../docs/02-architecture.md#45-cache-invalidation-matrix-what-a-mutation-must-refresh); issue #40 (status) is the first.

## Business context
Writing a comment is a small, social action, and waiting for a spinner every time makes conversations feel slow. Losing a long message because of a network blip is one of the most annoying bugs a user can hit. This issue improves the feel of the product and teaches a pattern used in many real apps.

## Technical requirements
1. Start only after #37 (comments) and #38 (query-key factory) are merged. Extend `useAddComment(taskId)` in `features/comments/hooks.ts` with the optimistic lifecycle:
   - `onMutate`: cancel running comment queries for the task, snapshot the cache, append a **temporary comment** with a temporary id (e.g. a `temp-` prefix plus a random/uuid value), the current user as `author` (from `useCurrentUser`), the trimmed body, and the current time.
   - `onError`: restore the snapshot, show an error toast with the API message (fallback copy from [05 §8](../docs/05-ui-ux-design.md#8-toast-copy-consistency)) and **restore the typed text** into the form.
   - `onSettled`: invalidate the comments list of the task (via `queryKeys`) so the temporary item is replaced by the server's version (real id, real timestamps).
2. Temporary comments are rendered with a pending style (reduced opacity, "Sending..." label) and **must not** show the delete button (they have no real id yet).
3. Clear the textarea immediately on submit (feels instant), and put the text back on failure.
4. Pagination caveat: the list is oldest-first and paginated (default 20). Decide and **document in the PR** where the optimistic comment appears: apply it only when the user is viewing the last page (or when the total fits on the current page); otherwise skip the optimistic append and rely on the normal invalidation, or switch to the last page after success. Implement your decision consistently, including updating `meta.total` so "Comments (N)" is not wrong.
5. Optional: scroll the new comment into view.

## References
- **Visual reference:** open the [clickable prototype](../docs/prototype/index.html) and read the [design system and interaction spec](../docs/10-design-system-and-prototype.md) (match spacing, states and behaviour).
- [02 §4.4 Query keys](../docs/02-architecture.md#44-query-keys-libquery-keysts) and [§4.5 Invalidation matrix](../docs/02-architecture.md#45-cache-invalidation-matrix-what-a-mutation-must-refresh)
- [04 contract endpoint 20](../docs/04-api-contract.md#4-endpoints) (body 1-1000 characters after trimming) and `CommentDto` in [§3](../docs/04-api-contract.md#3-shared-schemas)
- [05 §5.7 Task details (comments)](../docs/05-ui-ux-design.md#57-task-details-taskstaskid), [§8 Toast copy](../docs/05-ui-ux-design.md#8-toast-copy-consistency)
- TanStack Query docs: "Optimistic Updates"

## Implementation hints
- **Temporary ids:** the server will give the real id later, so your fake id must never be sent anywhere and must never collide with a real UUID. A prefix makes it easy to detect (`id.startsWith('temp-')`) when hiding the delete button.
- **Who is the author?** The real response contains `author: { id, fullName }`. For the guess use the same fields from the current user (`useCurrentUser`), so the UI looks identical once confirmed.
- **Why restore the text?** Read the text before clearing the field and hand it back in `onError`.
- **Cache shape:** your cached list is `Paginated<Comment>`, i.e. `{ data, meta }`. Update `data` *and* `meta.total` in the same immutable copy (never mutate the cached object).
- Compare with `useChangeTaskStatus` of #40 once it is open for review; both should follow the same four-step structure.

## Acceptance criteria
- [ ] Writing "Hello" and pressing Comment shows the comment in the list immediately, styled as pending (dimmed + "Sending..."), and the textarea is empty at once.
- [ ] With DevTools throttled to "Slow 3G", the pending comment is visible for the whole request, then switches to normal style with the real author/time; there is no duplicate (the temporary one is replaced, not shown twice).
- [ ] The request body is exactly `{ "body": "Hello" }` (trimmed) and the server replies `201`.
- [ ] The heading count "Comments (N)" goes up by one immediately and ends with the server's value after the refetch.
- [ ] Pending comments have **no delete button**; the real comment gets it (for author/ADMIN) once confirmed.
- [ ] Failure simulation (DevTools "Request blocking" or stopping the backend): the temporary comment disappears, the error toast appears, and the typed text is back in the textarea so it can be resent.
- [ ] If the API replies `409` because the project got archived meanwhile, the toast shows "Project is archived" and the temporary comment is removed.
- [ ] On a task with more than one page of comments, adding a comment behaves according to the documented decision (no wrong page content, no wrong totals, no duplicate across pages).
- [ ] Double-clicking the Comment button does not post twice (button disabled during pending or a guard in place).
- [ ] The temporary item uses a stable `key` (its temp id), so React does not remount or flicker the list.
- [ ] A blank or whitespace-only comment never creates an optimistic item.
- [ ] No `any`: the temporary comment is typed as a `Comment` (same shape as the real one).
- [ ] Screenshots of every new or changed screen (desktop and 375 px, including loading/empty/error states where relevant) are attached to the PR.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #41`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `frontend/src/features/comments/optimistic.ts`: small pure helpers (build a temporary `Comment`, append it to a cached page, detect `temp-` ids)
- Modify `frontend/src/features/comments/hooks.ts` (yours from #37): `useAddComment` only
- Modify `frontend/src/features/comments/components/CommentForm.tsx`, `CommentItem.tsx` and `CommentList.tsx` (yours from #37): pending style, restore text, hide delete for temporary items
- Import (do not edit) `lib/query-keys.ts` (#38) and `useCurrentUser` from `features/auth/use-session.ts` (#31).
Do not touch: `features/tasks/*` (including Intern A's `use-change-task-status.ts` from #40), backend files.

## Out of scope
- Optimistic delete of comments or optimistic editing (editing is optional issue #56).
- Optimistic task changes (issue #40 handles status only).
- Real-time updates from other users, offline queue, retry buttons.
- Changing backend behaviour.
