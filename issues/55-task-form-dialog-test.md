---
id: 55
title: "test(frontend): unit test for TaskFormDialog"
day: 10
priority: P2
type: testing
labels: [P2, testing, day-10]
milestone: "Week 2 – Frontend and Integration"
assignee: unassigned
reviewer: the intern who did not pick it up
hours: 3
depends_on: [46]
stories: [US-X7]
branch: feature/55-task-form-dialog-test
pr_title: "test(frontend): unit test for TaskFormDialog"
---

## Description
**Only start this issue with mentor permission.** So far all automated tests live in the backend. The frontend has no test setup at all, so this issue introduces one and uses it on the most complex form in the app, `TaskFormDialog` (built in issue #34). A **component test** renders the component in a fake browser (jsdom), acts like a user (typing, clicking) and checks what appears on screen. The aim is to test what a person would see and do, not the internals of React. Story: US-X7 in [01 - Requirements](../docs/01-requirements.md#27-optional-stories--could).

## Business context
The task form is the most complex form in the app, and a bug in it (wrong payload, missing error message) blocks the main user journey. Tests make future changes to it safe, and the setup you add becomes the starting point for every other frontend test the team writes later.

## Technical requirements
1. **Set up the test tooling** in `/frontend`: a test runner (Vitest or Jest; pick one and say why in the PR), React Testing Library, `@testing-library/user-event`, `@testing-library/jest-dom` and the jsdom environment. Add `npm test` (and optionally `npm run test:watch`) scripts, and keep `tsc`/lint happy with the test files.
2. Create a small shared test helper that renders a component inside a fresh `QueryClientProvider` (retries turned off) so every test starts with an empty cache.
3. Write `TaskFormDialog.test.tsx` next to the component. **Mock the API layer** (the functions in `features/tasks/api.ts` and the users hook or API used for the assignee list), never the browser `fetch` or the API client internals. Use typed mocks (`vi.mocked` / `jest.mocked`), no `any`.
4. Cover at least these behaviours:
   - submitting an empty form shows the title validation message and does not call the API;
   - a title that is too short (1 character) or too long (121 characters) shows the validation message from your Zod schema;
   - a valid submit calls the create function once with the expected payload: trimmed title, defaults for status and priority, and `null` (not an empty string) for cleared optional fields such as description, due date and assignee;
   - the edit mode pre-fills the existing task values;
   - a `400` `ApiError` whose `details` names the `title` field shows that message under the Title input;
   - a `422` `ApiError` shows its message under the Assignee field.
5. Document how to run the tests in `frontend/README.md` (scripts table).

## References
- [05 - UI/UX: create / edit task dialog](../docs/05-ui-ux-design.md#5-screens) (section 5.6)
- [05 - UI/UX: forms rules](../docs/05-ui-ux-design.md#7-forms)
- [04 - API contract: tasks endpoints](../docs/04-api-contract.md#45-tasks) (contract endpoints 14 and 16: field rules and error codes)
- [04 - API contract: error response](../docs/04-api-contract.md#13-error-response-all-errors)
- [01 - Requirements: US-X7](../docs/01-requirements.md#27-optional-stories--could)
- [07 - Code quality: frontend rules](../docs/07-code-quality-standards.md#5-frontend-rules)
- [06 - Git workflow: pre-push checks](../docs/06-git-workflow.md#4-pull-request-rules) (frontend `npm test` once tests exist)

## Implementation hints
- **Test behaviour, not implementation:** ask "what would a user see?" rather than "which state variable changed?". This keeps tests stable when you refactor.
- **Arrange, act, assert** structure: render with props, perform user events (`await user.type(...)`, `await user.click(...)`), then assert on the screen or on the mock call.
- Idea for the payload assertion (keep it this small):
  ```ts
  expect(mockCreateTask).toHaveBeenCalledWith(
    'project-id',
    expect.objectContaining({ title: 'Write docs', assigneeId: null }),
  );
  ```
- Dialogs from Radix/shadcn render in a portal, so query through `screen`, not the render container. Radix `Select` can fail in jsdom with errors such as `scrollIntoView is not a function` or `hasPointerCapture`; add small stubs in the test setup file.
- Use `findBy...` (waits) for things that appear after async work and `queryBy...` to assert that something is **not** there.
- Build a tiny `buildTask()` factory in the test file so each test only names the fields it cares about.
- Avoid snapshot tests: they break on harmless markup changes and teach nothing.

## Acceptance criteria
- [ ] `npm test` in `/frontend` runs and passes from a clean install (`rm -rf node_modules && npm ci && npm test`).
- [ ] At least 6 tests exist and cover every behaviour listed in requirement 4.
- [ ] No test uses `any`, `@ts-ignore`, `it.skip`, `it.only` or `console.log`; `npm run lint` and `npm run build` still pass.
- [ ] The API layer is mocked at the feature API / hook level; no test mocks global `fetch`.
- [ ] Elements are found the way a user finds them (`getByRole`, `getByLabelText`, `getByText`), not by CSS class names or test-ids unless there is no accessible alternative.
- [ ] The "valid submit" test asserts the **exact payload** sent to the mocked create function, including `null` for cleared fields.
- [ ] The test for a `400` field error and the test for a `422` assignee error both assert the visible message next to the right field.
- [ ] Break the component on purpose once (for example remove the `null` conversion), confirm a test fails, then undo; mention this in the PR.
- [ ] No snapshot tests are used.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #55`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `frontend/vitest.config.ts` (or the Jest equivalent) and `frontend/vitest.setup.ts` (jest-dom matchers and the jsdom stubs for Radix).
- Create `frontend/src/test/render-with-providers.tsx` (fresh `QueryClientProvider` per test).
- Create `frontend/src/features/tasks/components/TaskFormDialog.test.tsx` next to the component.
- Modify `frontend/package.json` (dev dependencies and the `test` script) and `frontend/README.md` (scripts table). Only one optional issue should edit `package.json` at a time.
- Modify `TaskFormDialog.tsx` (owned by #34) only if something is truly untestable, for example exporting a prop type; mention it in the PR.

Do not touch: other components, the API layer files, and other optional issues.

## Out of scope
- Testing every other component or page; adding end-to-end browser tests (Playwright/Cypress).
- Chasing a coverage percentage.
- Refactoring `TaskFormDialog` beyond what is needed to make it testable (for example exporting a prop type). Mention any change in the PR.
