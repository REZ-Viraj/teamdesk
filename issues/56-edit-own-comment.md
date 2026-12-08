---
id: 56
title: "feat(comments): edit own comment"
day: 10
priority: P2
type: backend
labels: [P2, backend, day-10, api-change]
milestone: "Week 2 – Frontend and Integration"
assignee: unassigned
reviewer: the intern who did not pick it up
hours: 3.5
depends_on: [46]
stories: [US-TD5]
branch: feature/56-edit-own-comment
pr_title: "feat(comments): edit own comment"
---

## Description
**Only start this issue with mentor permission.** People make typos. This optional story lets the **author** of a comment correct it and shows a small "edited" label so readers know the text changed. It cuts through the whole stack: a new API endpoint (contract change), a permission rule, and an inline edit experience in the comments list from issue #37. The story is listed as US-TD5 in [01 - Requirements](../docs/01-requirements.md#25-task-details) (it is also the optional story US-X4 in the optional table).

## Business context
People make typos in comments, and today the only fix is deleting and posting again, which loses the order and the context of the conversation. Letting authors correct their own comments keeps discussions clean, and the "edited" label keeps readers informed that the text changed.

## Technical requirements
1. **Contract first** (label `api-change`): add `PATCH /comments/:id` to the endpoints table in [04-api-contract.md](../docs/04-api-contract.md#46-comments) and `openapi.yaml`, with the next free endpoint number (comment endpoints 19-21 keep their numbers). Body: `{ "body": "..." }`, 1-1000 characters after trimming. Responses: `200` with `CommentDto`, `400` validation, `403` if the caller is not the author, `404` if missing or in another organization, `409` if the project is archived.
2. **Backend:** `UpdateCommentDto` (same rules as the create DTO), a controller method and a service method in the comments module. Look the comment up through the tenant-scoped helper path (the comment belongs to a task that belongs to a project of the caller's organization). Only the **author** may edit; an ADMIN who is not the author gets `403`.
3. Put the author rule in the existing permission policy file from issue #24 as a pure function (for example `canEditComment`), next to `canDeleteComment`. Do not repeat the check in the controller or the UI code.
4. **"Edited" indicator:** a comment counts as edited when `updatedAt` is later than `createdAt`. Check how your Prisma schema sets both timestamps on creation: if they can differ by a few milliseconds for a brand-new comment, handle it (compare with a small tolerance or agree another approach with the mentor). The UI shows `(edited)` next to the time, with the absolute edit time in a tooltip.
5. **Frontend:** an **Edit** icon button (visible only to the author, hidden when the project is archived) turns the comment into an inline editor: textarea pre-filled, character counter `x/1000`, **Save** and **Cancel**, Save disabled when blank or unchanged, Esc cancels. Use React Hook Form + Zod (same rules as add-comment). Toast `Comment updated`. Add a `useUpdateComment` hook and an invalidation row to the matrix (`comments.list(task)`).
6. Update `frontend/src/features/comments/types.ts` by hand from the new contract.

## References
- [04 - API contract: comments endpoints](../docs/04-api-contract.md#46-comments) (contract endpoints 19-21) and [contract change process](../docs/04-api-contract.md#5-contract-change-process)
- [04 - API contract: shared schemas (`CommentDto`)](../docs/04-api-contract.md#3-shared-schemas)
- [01 - Requirements: roles and permissions](../docs/01-requirements.md#4-roles-and-permissions)
- [05 - UI/UX: task details and comments](../docs/05-ui-ux-design.md#5-screens) (section 5.7)
- [05 - UI/UX: accessibility checklist](../docs/05-ui-ux-design.md#10-accessibility-checklist)
- [02 - Architecture: cache invalidation matrix](../docs/02-architecture.md#45-cache-invalidation-matrix-what-a-mutation-must-refresh)

## Implementation hints
- This is a good place to practise the layers: controller (thin, one call), service (rules, scoping, exceptions), policy function (pure, easy to test).
- Prisma updates `updatedAt` automatically when the model uses `@updatedAt`. Check the actual values for a new comment in `psql` before deciding how to detect "edited".
- Trim on the server too (class-validator `@Transform` + length checks), as in the add-comment DTO; the API never trusts the UI.
- Keep editor state local (`useState` for "is editing") and form state in React Hook Form. Server data stays in the TanStack Query cache.
- Split the comment row into small components (`CommentItem`, `CommentEditForm`) so neither grows past about 150 lines.
- Order of checks in the service: find tenant-scoped (404) -> archived (409) -> author permission (403). Discuss in the PR whether 403 or 409 should win when both apply, and make a note.

## Acceptance criteria
- [ ] The contract, `openapi.yaml` and Swagger agree on the new endpoint, including all five error cases.
- [ ] The author edits their comment: response is `200`, the body is the new trimmed text and `updatedAt` is later than before; the order of comments in the list does not change.
- [ ] A different MEMBER gets `403`, and an ADMIN who is not the author also gets `403`.
- [ ] A comment in another organization (e.g. Globex comment as an Acme user) returns `404`; a malformed id returns `400`.
- [ ] A comment on a task of an archived project returns `409` with `Project is archived`.
- [ ] Sending an empty or whitespace-only body, or 1001 characters, returns `400` with the field name in `details`; unknown extra fields are rejected.
- [ ] A freshly created comment is **not** labelled `(edited)`; after an edit it is, with an absolute-time tooltip.
- [ ] In the UI the Edit button appears only on the user's own comments, and never when the project is archived.
- [ ] Inline editor: Save is disabled for blank or unchanged text; Esc and Cancel restore the original text without a request; pressing Save shows a pending state and the editor closes on success; errors keep the editor open with a toast.
- [ ] The permission function has unit tests (author yes; admin non-author no; other member no) and the service has tests for 404 and 409.
- [ ] Screenshots of every new or changed screen (desktop and 375 px, including loading/empty/error states where relevant) are attached to the PR.
- [ ] PR description lists the exact requests (Swagger or curl) a reviewer can run to verify, with expected responses.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #56`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Modify `docs/04-api-contract.md` and `docs/openapi.yaml` (contract first, same PR).
- Create `backend/src/modules/comments/dto/update-comment.dto.ts`, and a spec such as `backend/src/modules/comments/comments-update.spec.ts` for the service tests.
- Modify `backend/src/modules/comments/comments.controller.ts` and `comments.service.ts` (add one route and one method; owned by #18, merged by now, so pull `develop` first).
- Modify `backend/src/modules/tasks/task-permissions.ts` (owned by #24): append `canEditComment` only, and add its cases to the existing `task-permissions.spec.ts` from #43 if it is merged.
- Create `frontend/src/features/comments/components/CommentEditForm.tsx` and `frontend/src/features/comments/use-update-comment.ts` (a new hook file, so the comments hooks from #37 stay untouched).
- Modify the comment row component from #37 (add the Edit button and the `(edited)` label), `frontend/src/features/comments/types.ts` and `frontend/src/lib/query-keys.ts` (append only if a new key is needed).

Do not touch: delete-comment behaviour and the other optional issues.

## Out of scope
- Edit history or "view previous versions".
- Letting ADMINs edit other people's comments (they can still delete them).
- Optimistic updates for edits (a simple invalidate after success is enough).
- Notifications or real-time updates.
