---
id: 29
title: "feat(frontend): shared dialog, form field and toast components"
day: 6
priority: P0
type: frontend
labels: [P0, frontend, day-6]
milestone: "Week 2 – Frontend and Integration"
assignee: A
reviewer: B
hours: 1.5
depends_on: [4]
stories: []
branch: feature/29-shared-dialog-form-toast
pr_title: "feat(frontend): shared dialog, form field and toast components"
---

## Description
Build four small shared building blocks for the frontend: a `ConfirmDialog` ("Are you sure?" popup), a `FormField` (label + input + error text, wired for accessibility), toast helpers (`notifyError`, `notifySuccess`) and `applyApiErrorsToForm` (puts API validation messages under the right form fields). Layout and copy rules are in [05 §6](../docs/05-ui-ux-design.md#6-shared-component-inventory), [05 §7](../docs/05-ui-ux-design.md#7-forms) and [05 §8](../docs/05-ui-ux-design.md#8-toast-copy-consistency).

## Business context
Almost every screen in the app has a form, a confirmation or a toast (the small message that pops up after an action). Building them once keeps the app consistent for users and means the same bug is fixed in one place instead of five. Issues #30, #32, #34, #35 and #37 are blocked until these exist.

## Technical requirements
1. Create `ConfirmDialog` in `frontend/src/components/shared/` (built on the shadcn `Dialog` from issue #04). Props: `open`, `onOpenChange`, `title`, `description`, `confirmLabel`, `onConfirm`, `destructive?` (red confirm button), `isPending?`. While `isPending` is true both buttons are disabled and the confirm button shows a spinner.
2. Create `FormField` in `components/shared/`. It renders a visible `<label>`, the input (passed as children or a render prop), and the error text underneath. It must wire `htmlFor`/`id`, `aria-invalid` and `aria-describedby` so screen readers read the error. It must work with both React Hook Form `register` and `Controller`.
3. Create `notifyError(error: unknown)` in `lib/notify.ts`. It accepts anything that was thrown and shows a toast with the `message` of an `ApiError` (class from issue #26), otherwise the fallback copy from [05 §8](../docs/05-ui-ux-design.md#8-toast-copy-consistency). A `403` status shows the "Forbidden" copy.
4. Create `applyApiErrorsToForm(error, setError)` in `lib/form-errors.ts`. If `error` is an `ApiError` with status `400` and `details` (shape `[{ field, messages }]`, see [04 §1.3](../docs/04-api-contract.md#13-error-response-all-errors)), call React Hook Form's `setError` for each field with its first message. Return `true` if it handled at least one field, `false` otherwise, so the caller knows whether to also show a toast.
5. Also add `notifySuccess(message: string)` in `lib/notify.ts` so screens never import the toast library directly.
6. Make sure the toast container (shadcn `Sonner`/`Toaster`) is mounted once in the app. Do not ship a showcase page: test with a throwaway page and delete it before the PR.

## References
- **Visual reference:** open the [clickable prototype](../docs/prototype/index.html) and read the [design system and interaction spec](../docs/10-design-system-and-prototype.md) (match spacing, states and behaviour).
- [05 §6 Shared component inventory](../docs/05-ui-ux-design.md#6-shared-component-inventory)
- [05 §7 Forms](../docs/05-ui-ux-design.md#7-forms) and [05 §8 Toast copy](../docs/05-ui-ux-design.md#8-toast-copy-consistency)
- [05 §10 Accessibility checklist](../docs/05-ui-ux-design.md#10-accessibility-checklist)
- [04 §1.3 Error response](../docs/04-api-contract.md#13-error-response-all-errors)
- [02 §4.3 API client contract](../docs/02-architecture.md#43-api-client-contract-libapi-clientts)

## Implementation hints
- **Why `unknown`?** In TypeScript a `catch` or mutation `onError` value can be anything. `unknown` forces you to check what it is (`error instanceof ApiError`) before using it, which is safer than `any`.
- **Why `FormField` instead of repeating markup?** Accessibility wiring (`id`, `aria-*`) is easy to forget. Doing it once means every form gets it for free. React's `useId()` hook generates unique ids.
- **RHF `setError`** has the shape `setError("title", { message: "..." })`. Making the helper generic over the form's field names keeps it type-safe without `any`; ask your mentor if the generics feel confusing.
- Keep the first-message-only rule simple; you do not need to show every message of a field.
- Test the helpers by temporarily calling them from a button on a scratch page, then delete the page.

## Acceptance criteria
- [ ] `ConfirmDialog` opens and closes by prop; pressing `Esc` closes it; focus moves into the dialog and returns to the trigger on close.
- [ ] With `destructive` the confirm button is visibly red; with `isPending` both buttons are disabled and a spinner shows, and the confirm action cannot be fired twice.
- [ ] `FormField` shows the label, and when an error is passed it shows the error text and sets `aria-invalid="true"` on the input and `aria-describedby` pointing to the error element's id.
- [ ] Clicking the label focuses the input (label is correctly linked).
- [ ] `notifyError(new ApiError(...))` with message "Project not found" shows a toast with exactly that text.
- [ ] `notifyError(new Error("x"))`, `notifyError("oops")` and `notifyError(undefined)` all show `Something went wrong. Please try again.` (never `undefined` or `[object Object]`).
- [ ] An `ApiError` with status `403` shows `You don't have permission to do that.`
- [ ] `applyApiErrorsToForm` with a `400` whose `details` is `[{ field: "title", messages: ["title must be longer than or equal to 2 characters"] }]` makes the `title` field show that message and returns `true`; with a non-400 error it changes nothing and returns `false`.
- [ ] A `details` entry for a field that does not exist in the form does not crash.
- [ ] No `any` anywhere: `error` is typed `unknown` and narrowed with `instanceof`.
- [ ] Screenshots of every new or changed screen (desktop and 375 px, including loading/empty/error states where relevant) are attached to the PR. For this issue, take them from your throwaway test page (dialog open, destructive + pending, field with error, toast) before deleting it.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #29`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `frontend/src/components/shared/ConfirmDialog.tsx`
- Create `frontend/src/components/shared/FormField.tsx`
- Create `frontend/src/lib/notify.ts` (`notifyError`, `notifySuccess`)
- Create `frontend/src/lib/form-errors.ts` (`applyApiErrorsToForm`)
- Create (only if missing) the shadcn `sonner` component in `frontend/src/components/ui/` via the shadcn CLI
- Modify `frontend/src/app/providers.tsx` (created in #26): add `<Toaster />` only if it is not mounted yet. You are the only person editing this file until #29 is merged; #30 and #31 edit it afterwards.
Do not touch: `lib/api-client.ts` (#26), `DataTable`, `Pagination` and badges in `components/shared/` (#28), anything under `features/`.

## Out of scope
- Using these components in real screens (that happens in #30 and later issues).
- Creating the `ApiError` class or the API client (issue #26). If #26 is not merged yet, agree with its author on the `ApiError` shape from [02 §4.3](../docs/02-architecture.md#43-api-client-contract-libapi-clientts) and rebase once it lands.
- Any data table, badge or empty-state component (issue #28).
