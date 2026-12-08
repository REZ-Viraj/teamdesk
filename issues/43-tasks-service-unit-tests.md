---
id: 43
title: "test(backend): unit tests for TasksService permissions and rules"
day: 9
priority: P1
type: testing
labels: [P1, testing, day-9]
milestone: "Week 2 – Frontend and Integration"
assignee: A
reviewer: B
hours: 2.5
depends_on: [24]
stories: [US-T3, US-T4, US-T6]
branch: feature/43-tasks-service-unit-tests
pr_title: "test(backend): unit tests for TasksService permissions and rules"
---

## Description
The task rules (who may edit, change status or delete; archived projects are read-only; other organizations' data is invisible) are the riskiest logic in the backend. A unit test is a small automatic check that runs one piece of code in isolation and tells you in milliseconds whether it still behaves as promised. In this issue you write a **small set of high-value tests**: one table-driven test for the pure permission policy from issue #24 and a handful of scenario tests for `TasksService` (issues #16 and #17). See the permission matrix in [01 - Requirements, section 4](../docs/01-requirements.md#4-roles-and-permissions).

## Business context
Task permissions are what stop one person from changing or deleting another person's work, and what keep one company's data hidden from another. If someone changes these rules by accident later, nobody would notice without tests. These tests are a safety net for the whole team, including the quality pass on Day 10.

## Technical requirements
1. Make sure Jest runs in `/backend` with `npm test`. Nest already includes Jest; check that it finds `*.spec.ts` files placed next to the code they test.
2. Create `task-permissions.spec.ts` next to the permission policy file from #24 (the pure functions `canEditTask`, `canChangeStatus`, `canDeleteTask`, `canDeleteComment`). Write it as a **table-driven test**: one list of cases (role x relation to the task x action x expected result) and one loop that runs them all. Relations to cover: creator, assignee, someone else. Roles: `ADMIN`, `MEMBER`.
3. Create `tasks.service.spec.ts` next to `TasksService`. Replace `PrismaService` with a mock (a fake object whose methods you control), so no database is needed. Build the testing module with `Test.createTestingModule` and provide the mock for `PrismaService`.
4. In `tasks.service.spec.ts` cover **these scenarios and no more** (one `it(...)` each):
   - create task with an assignee who is not an active member of the organization -> `UnprocessableEntityException` (422);
   - edit a task in an archived project -> `ConflictException` (409) with the message `Project is archived`;
   - read or edit a task of another organization -> `NotFoundException` (404);
   - update by a MEMBER who is not the creator -> `ForbiddenException` (403);
   - status change by the assignee (who is not the creator) -> succeeds;
   - delete by the creator -> succeeds; delete by an unrelated MEMBER -> 403; delete by an ADMIN -> succeeds.
5. Name tests so a failure explains itself, for example `it('rejects an assignee from another organization', ...)`, and structure each as arrange (set up), act (call the code), assert (check the result).

## References
- [01 - Requirements: roles and permissions](../docs/01-requirements.md#4-roles-and-permissions)
- [04 - API contract: status codes](../docs/04-api-contract.md#12-http-methods-and-status-codes) and [tasks endpoints](../docs/04-api-contract.md#45-tasks) (contract endpoints 13-18)
- [02 - Architecture: tenant scoping pattern](../docs/02-architecture.md#36-tenant-scoping-pattern-the-rule-that-prevents-data-leaks)
- [09 - Mentor guide: Day 9 notes](../docs/09-mentor-guide.md#per-day-mentor-notes-what-to-look-for-common-pitfalls)
- [08 - Schedule: Day 9](../docs/08-schedule.md#day-9--advanced-interactions-testing-and-debugging)

## Implementation hints
- **What is a mock?** A stand-in object that replaces a real dependency. Here `PrismaService` is replaced so the test never touches the database. With `jest.mocked(...)` you keep TypeScript's help when you tell a mock what to return.
- **Test behaviour, not implementation.** Assert on what the service returns or which exception it throws, not on how many times an internal helper was called.
- **Table-driven tests** avoid copy-paste. The idea in a few lines:
  ```ts
  const cases = [{ role: 'MEMBER', isCreator: false, expected: false }];
  it.each(cases)('canEditTask %j', ({ role, isCreator, expected }) => { /* arrange, act, assert */ });
  ```
- Prefer `await expect(promise).rejects.toThrow(ConflictException)` for error cases, and also check the message when the contract defines one.
- Use factory helpers such as `buildTask({ overrides })` at the top of the spec so each test only shows the data that matters to it. Do not put helpers in production folders.
- There is no coverage target. The listed scenarios are the goal; a handful of meaningful assertions beats many empty ones.
- Pitfall from the mentor guide: "tests that mock everything and assert nothing". If a test would still pass after you delete the service code, it is not testing anything.

## Acceptance criteria
- [ ] `npm test` in `/backend` passes with no skipped (`it.skip`) or focused (`it.only`) tests.
- [ ] The permission policy spec covers every action in the matrix for both roles and all three relations (creator, assignee, other), and the expected results match the matrix in doc 01 section 4.
- [ ] `TasksService` spec contains a test for each case in requirement 4 (assignee outside org -> 422, archived -> 409 `Project is archived`, foreign-org task -> 404, non-creator member edit -> 403, assignee status change ok, creator and admin delete ok, unrelated member delete -> 403).
- [ ] The 422 test asserts the message `Assignee must be an active member of your organization`.
- [ ] No test needs a running database or Docker (unplug Postgres and run `npm test` to prove it).
- [ ] Break the code on purpose once (for example, make `canDeleteTask` always return `true`), confirm a test fails, then undo it. Mention this in the PR.
- [ ] PR description lists the exact command a reviewer can run (for example `npm test -- tasks`) and the expected result (all green, how many tests).
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #43`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `backend/src/modules/tasks/task-permissions.spec.ts` (table-driven test of the pure policy from #24).
- Create `backend/src/modules/tasks/tasks.service.spec.ts` (service scenarios with a mocked `PrismaService`).
- Modify `backend/package.json` only if Jest is not yet configured to find `*.spec.ts` files. Intern B (#44) may add a `test:e2e` script to the same file, so keep your change minimal and rebase if the other PR merges first.
- No new production code: helper factories such as `buildTask()` live inside the spec files.

Do not touch: `tasks.service.ts`, `tasks.controller.ts`, `task-permissions.ts` (owned by #16, #17, #24), `backend/test/` and the auth specs (owned by #44).

## Out of scope
- Tests for auth, guards or end-to-end flows (that is issue #44).
- Changing permission rules or fixing bugs you discover. Write a `bug` issue instead (see issue #46) and keep this PR about tests only.
- Frontend tests.
- Snapshot tests.
