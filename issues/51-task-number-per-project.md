---
id: 51
title: "feat: task number per project (e.g. TD-12)"
day: 10
priority: P2
type: backend
labels: [P2, backend, day-10, api-change]
milestone: "Week 2 – Frontend and Integration"
assignee: unassigned
reviewer: the intern who did not pick it up
hours: 5
depends_on: [46]
stories: [US-X1]
branch: feature/51-task-number-per-project
pr_title: "feat: task number per project (e.g. TD-12)"
---

## Description
**Only start this issue with mentor permission.** It is an optional stretch task for when the required work is finished and merged. Teams like to say "please look at TD-12" instead of quoting a long UUID. In this issue every project gets a short **key** (2-5 uppercase letters, for example `TD`) and every task gets a **number** that counts up inside its project, so the task is shown as `TD-12`. It touches the database, the API contract and the UI, which makes it a great full-stack exercise. Story: US-X1 in [01 - Requirements](../docs/01-requirements.md#27-optional-stories--could).

## Business context
Teams talk about work in short names ("please look at TD-12"), not UUIDs or long titles. Readable task numbers make chat, planning and support easier. Because two people can create tasks at the same moment, the numbering must be safe under simultaneous requests, which is a real-world backend problem.

## Technical requirements
1. **Contract first.** Open an issue (or comment on this one) with the label `api-change`, agree on the shape with the mentor, then update [04-api-contract.md](../docs/04-api-contract.md) **and** `openapi.yaml` in the same PR, following the [contract change process](../docs/04-api-contract.md#5-contract-change-process). Suggested shape: `ProjectDto.key: string`, `TaskDto.number: number`, and `key` required in the create-project body. Do not renumber existing endpoints.
2. **Database:** add `key` to `projects` (unique per organization) and a task `number` (unique per project). Add a per-project counter column (for example `nextTaskNumber`) so numbers are never reused after a task is deleted. Create a migration named like `add_project_key_and_task_number`.
3. **Existing data:** the migration (or seed) must give every existing project a key and every existing task a number, so the app still works after `migrate reset` and on a database that already has data.
4. **Backend:** validate the key in the DTO (2-5 uppercase letters, `A-Z` only). A duplicate key in the same organization -> `409` with a clear message. Creating a task assigns the next number **inside one transaction** so two simultaneous requests can never get the same number.
5. **Frontend:** the project create/edit dialogs get a Key field (Zod rule mirrors the API). The task table and task details page show `KEY-12` (the title stays the main text). Update the TypeScript types by hand from the contract.
6. *(Bonus)* The task search (`q`) also matches `KEY-12`.

## References
- [04 - API contract: contract change process](../docs/04-api-contract.md#5-contract-change-process)
- [04 - API contract: shared schemas](../docs/04-api-contract.md#3-shared-schemas) and [projects endpoints](../docs/04-api-contract.md#44-projects)
- [03 - Database design: projects and tasks tables](../docs/03-database-design.md#34-projects) and [migrations workflow](../docs/03-database-design.md#10-migrations-workflow)
- [01 - Requirements: optional stories](../docs/01-requirements.md#27-optional-stories--could)
- [02 - Architecture: query keys and invalidation](../docs/02-architecture.md#45-cache-invalidation-matrix-what-a-mutation-must-refresh)

## Implementation hints
- **Race condition** means two requests interleave and both read the same old value. If both read "last number is 11", both would write 12. The fix is to let the database do the increment atomically in one statement, inside a transaction:
  ```ts
  const project = await tx.project.update({
    where: { id },
    data: { nextTaskNumber: { increment: 1 } },
  });
  // use project.nextTaskNumber - 1 as the task number
  ```
  Be careful about off-by-one: decide whether the counter stores "next" or "last used" and keep it consistent.
- Plan the migration in steps: add nullable columns, backfill existing rows (a SQL step inside the migration file is fine), then make them required. Ask the mentor to review the SQL.
- Existing seed must be updated so keys are set (for example Website Redesign `WEB`, Mobile App `MOB`).
- Discuss in your PR description: why is a unique constraint on `(project_id, number)` still useful even with the atomic increment?
- Update both the DTO **and** the response mapper; forgetting the mapper is the most common reason a new field does not appear.

## Acceptance criteria
- [ ] `openapi.yaml` and `04-api-contract.md` document `key` and `number`, and `/api/docs` matches them.
- [ ] After `npx prisma migrate reset`, every seeded project has a key and every seeded task has a number starting at 1 inside its project.
- [ ] Creating a project with key `td` or `T` or `TOOLONG` or `T1` returns `400` with a message in `details` for the `key` field.
- [ ] Creating a second project with the same key in the same organization returns `409`; the same key in another organization is allowed.
- [ ] Creating three tasks in a project gives numbers n, n+1, n+2. After deleting the latest task, the next new task does **not** reuse its number.
- [ ] Two concurrent `POST` requests to create a task (try it with a small script or two quick Swagger calls) never produce duplicate numbers, and the DB unique constraint is the safety net.
- [ ] The task table and details page show `KEY-12`; the project dialogs show a key field with inline validation errors.
- [ ] A key conflict (`409`) is shown on the Key field, not only as a toast.
- [ ] Backend tests (unit) cover key validation and number assignment.
- [ ] Screenshots of every new or changed screen (desktop and 375 px, including loading/empty/error states where relevant) are attached to the PR.
- [ ] PR description lists the exact requests (Swagger or curl) a reviewer can run to verify, with expected responses.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #51`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `backend/prisma/migrations/<timestamp>_add_project_key_and_task_number/migration.sql` with `npx prisma migrate dev --name add_project_key_and_task_number` (include the backfill step).
- Modify `backend/prisma/schema.prisma` and `backend/prisma/seed.ts` (the only shared files for this change). Check that no other schema PR is open, and ask the mentor to review the migration SQL before merging.
- Modify the project and task DTOs and mappers, `projects.service.ts` and `tasks.service.ts` in `backend/src/modules/` (small edits; the issues that created them are merged by now, so pull `develop` first). Add a new spec file for key validation and number assignment, for example `backend/src/modules/tasks/task-number.spec.ts`.
- Modify `docs/04-api-contract.md` and `docs/openapi.yaml` (contract first, same PR).
- Frontend: modify the project create/edit dialog from #32, the task table from #33 and the task details from #35 (display `KEY-12`), and the types in `frontend/src/features/projects/types.ts` and `frontend/src/features/tasks/types.ts`. Create a small `TaskKey` display component under `frontend/src/features/tasks/components/` so both places reuse it.

Do not touch: other optional issues' files (`#52`, `#53`, `#56`); do not run this in parallel with another schema change.

## Out of scope
- Changing a project's key after creation (discuss with the mentor; simplest is "key is read-only once set").
- Renumbering tasks when they move or are deleted.
- Per-project membership or any other optional story.
- URLs using the key (`/tasks/TD-12`); the URL still uses the task id.
