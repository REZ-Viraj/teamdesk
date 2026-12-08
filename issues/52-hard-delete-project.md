---
id: 52
title: "feat(projects): hard-delete a project"
day: 10
priority: P2
type: backend
labels: [P2, backend, day-10]
milestone: "Week 2 – Frontend and Integration"
assignee: unassigned
reviewer: the intern who did not pick it up
hours: 2.5
depends_on: [46]
stories: [US-X3]
branch: feature/52-hard-delete-project
pr_title: "feat(projects): hard-delete a project"
---

## Description
**Only start this issue with mentor permission.** Until now a project can only be *archived* (hidden and read-only, but still stored). A **hard delete** removes the project and everything inside it from the database forever. That is dangerous, so we add extra safety: only an ADMIN can do it, only for projects that are already archived, and the UI makes you type the project name to confirm. Story: US-X3 in [01 - Requirements](../docs/01-requirements.md#27-optional-stories--could).

## Business context
Archived projects pile up, and some contain test data or mistakes that admins want gone for good. Admins need a safe way to remove them. Because deleted data cannot be recovered, the extra rules (archived only, admin only, type the name) protect the whole team from a costly accident.

## Technical requirements
1. **Contract first** (label `api-change`): add a new endpoint `DELETE /projects/:id` (ADMIN) at the end of the endpoints table in [04-api-contract.md](../docs/04-api-contract.md#4-endpoints) and in `openapi.yaml`, using the next free endpoint number. Do not renumber existing endpoints. Document: `204` on success, `403` for MEMBER, `404` if missing or in another organization, `409` if the project is not archived.
2. **Backend:** add `remove` to the projects controller and a service method. Use the tenant-scoped project lookup you already have. Reject a non-archived project with `409` and the message `Only archived projects can be deleted` (agree on the wording with the mentor). Guard the route with `@Roles('ADMIN')` like the other admin endpoints.
3. **Cascade:** rely on the database delete rules (project -> tasks -> comments are `CASCADE`, see doc 03). Do not loop and delete children manually. Write down in the PR what was deleted and why it works.
4. **Frontend:** in the projects list row menu and on the project details page (ADMIN only, and only when the project is archived) add **Delete permanently**. It opens a confirm dialog that explains the consequences (all tasks and comments are deleted) and has a text input; the destructive button stays disabled until the typed text equals the project name exactly.
5. On success: toast `Project deleted`, refresh the affected caches (see the invalidation matrix: projects, dashboard, task lists), and redirect to `/projects` if you were on the details page.
6. Add the new row to the invalidation matrix table in doc 02 section 4.5.

## References
- [04 - API contract: contract change process](../docs/04-api-contract.md#5-contract-change-process)
- [04 - API contract: projects endpoints](../docs/04-api-contract.md#44-projects) (contract endpoints 7-12)
- [03 - Database design: delete behaviour](../docs/03-database-design.md#5-delete-behaviour-referential-actions)
- [02 - Architecture: cache invalidation matrix](../docs/02-architecture.md#45-cache-invalidation-matrix-what-a-mutation-must-refresh)
- [05 - UI/UX: design principles (destructive actions confirm)](../docs/05-ui-ux-design.md#1-design-principles)
- [05 - UI/UX: toast copy](../docs/05-ui-ux-design.md#8-toast-copy-consistency)

## Implementation hints
- **Cascade** means the database deletes dependent rows automatically when the parent row is deleted. It is configured in the Prisma schema with `onDelete: Cascade`; verify it is really in your migration SQL.
- Order of checks in the service: find (tenant-scoped, else 404) -> check archived (else 409) -> delete. The role check happens earlier in the guard.
- Why make people type the name? It forces a pause. This pattern is used by GitHub and many cloud tools for irreversible actions.
- Reuse the existing `ConfirmDialog` if you can by passing the extra input as children; if that gets awkward, create a small `TypeToConfirmDialog` built on it rather than copying it.
- Think about what happens to a user who has the deleted project's details page open in another tab. A `404` view is the right answer (see the not-found handling from issue #45).

## Acceptance criteria
- [ ] The contract table, the endpoint description and `openapi.yaml` include the new delete endpoint, and Swagger at `/api/docs` shows it.
- [ ] As ADMIN, deleting an **archived** project of your organization returns `204` with an empty body.
- [ ] Deleting an **active** project returns `409` and the project still exists afterwards.
- [ ] A MEMBER gets `403`; a project of another organization (use the Globex project id as an Acme admin) returns `404`; a malformed id returns `400`.
- [ ] After deleting a project that had tasks and comments, a SQL check in `psql` shows no tasks or comments with that `project_id` remain (paste the query and result in the PR).
- [ ] The delete menu item is visible only to ADMINs and only for archived projects.
- [ ] The confirm button is disabled until the exact project name is typed; typing a different case or extra spaces keeps it disabled.
- [ ] While the request is running the button shows a pending state and the dialog cannot be submitted twice.
- [ ] After success the project disappears from the `ARCHIVED` list without a manual refresh, and the dashboard totals stay correct.
- [ ] A backend unit test covers: archived -> deleted, active -> 409, foreign organization -> 404.
- [ ] Screenshots of every new or changed screen (desktop and 375 px, including loading/empty/error states where relevant) are attached to the PR.
- [ ] PR description lists the exact requests (Swagger or curl) a reviewer can run to verify, with expected responses.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #52`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Modify `docs/04-api-contract.md`, `docs/openapi.yaml` and the matrix in `docs/02-architecture.md` (contract first, same PR).
- Modify `backend/src/modules/projects/projects.controller.ts` and `projects.service.ts` (add one route and one method; the original issue is merged by now, so pull `develop` first).
- Create `backend/src/modules/projects/projects-delete.spec.ts` for the three unit-test cases.
- Create `frontend/src/features/projects/components/DeleteProjectDialog.tsx` (type-the-name confirm; build it on `ConfirmDialog`) and `frontend/src/features/projects/use-delete-project.ts` (the mutation hook, so `features/projects/hooks.ts` stays untouched).
- Modify the projects list row menu (from #32) and the project details page (from #33) to add **Delete permanently** (small additions only).

Do not touch: `features/projects/hooks.ts` and `lib/query-keys.ts` (owned by #32 and #38) except for an additive entry if the invalidation needs one; other optional issues.

## Out of scope
- Deleting organizations or users.
- "Undo", a trash bin or soft-delete tables.
- Bulk deleting several projects.
- Any other optional issue.
