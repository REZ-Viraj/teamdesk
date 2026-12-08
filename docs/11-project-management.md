# 11 – Project Management Handbook

> **Generated** by `node scripts/build-issues.mjs` from the issue files. Do not edit by hand; change the issue front matter and re-run.
> For the narrative of each day (mentor sessions, demos) see [08 – Schedule](08-schedule.md). For the issues themselves see [issues/README.md](../issues/README.md).

## 1. Capacity check (is this realistic?)

Two interns, 10 working days. Each day has about 2 hours of mentor session, stand-up and checkpoint, about 1 hour of PR reviews, leaving **roughly 6–6.5 hours of build time per intern per day**, about **62 hours each, 125 hours in total**.

| Priority | Meaning | Issues | Hours (sum of both interns) |
|---|---|---|---|
| **P0** | Must finish: the MVP demo path breaks without it | 35 | 97.5 |
| **P1** | Should finish: part of the MVP, can slip by a day without breaking the demo | 11 | 24 |
| **P2** | Optional stretch: only with spare time and mentor permission | 10 | 32.5 |

- **P0 + P1 = 121.5 h** of planned work (Intern A 60 h, Intern B 61.5 h) against ~125 h of capacity. **P0 alone uses about 78 % of it, so the P1 issues are the buffer**: when debugging, merge conflicts or slow reviews eat time, P1 work is what slips, and the MVP stays intact.
- **P0 alone = 97.5 h.** If the team is behind, **drop P1 work first, never P0**; scope-cut order is in [09](09-mentor-guide.md#scope-cut-order-if-behind).
- P2 work is never planned into the days: start it only when everything P0/P1 of the current day is merged and the mentor agrees.
- Shared (pair) issues count in full for each intern.

## 2. GitHub labels

| Group | Label | Meaning |
|---|---|---|
| Priority | `P0` | Must finish: the MVP demo path breaks without it |
| Priority | `P1` | Should finish: part of the MVP, can slip by a day without breaking the demo |
| Priority | `P2` | Optional stretch: only with spare time and mentor permission |
| Type | `frontend` | Next.js / React / UI work |
| Type | `backend` | NestJS API work |
| Type | `database` | PostgreSQL, Prisma schema, migrations, seed |
| Type | `architecture` | Project structure, tooling, repo setup, refactoring and quality passes |
| Type | `testing` | Automated tests and bug bashes |
| Type | `documentation` | READMEs, Swagger and written docs |
| Type | `learning` | Exercises and reflection (no feature code) |
| Other | `good-first-issue` | Gentle starting point |
| Other | `blocked` | Waiting on another issue or a decision |
| Other | `review-required` | PR is open and needs the other intern’s review |
| Helper | `api-change` | Changes the API contract (update docs/04 and openapi.yaml) |
| Helper | `bug` | Something does not work as documented |
| Helper | `intern-a` | Owned by Intern A |
| Helper | `intern-b` | Owned by Intern B |
| Helper | `day-1` … `day-10` | The day the issue is planned for |

Every issue carries exactly **one priority label, one type label and one day label** (plus the owner's `intern-a` / `intern-b`). Use `review-required` on a PR when it is ready for the other intern, and `blocked` on an issue (with a comment saying why) when you cannot continue.

## 3. Milestones

| Milestone | Days | Goal | Issues |
|---|---|---|---|
| **Week 1 – Backend and Architecture** | 1–5 | Working, documented, secured REST API on PostgreSQL | 23 |
| **Week 2 – Frontend and Integration** | 6–10 | Next.js app integrated with the API, tests, review, demo (plus all P2 issues) | 33 |

## 4. Assignment mapping

Rules used: **both interns work on PostgreSQL, NestJS, Next.js, TanStack Query, REST and Git/PRs**; ownership alternates so nobody is "the backend person"; the **other intern is always the reviewer**; the **mentor approves every PR**.

### 4.1 Per intern

#### Intern A (60 h planned)

| # | Day | Prio | Type | Title | Hours | Reviewer |
|---|---|---|---|---|---|---|
| [#1](../issues/01-repo-setup.md) | 1 | P0 | architecture | repository setup, branch protection and labels | 2 | B |
| [#3](../issues/03-scaffold-nestjs-app.md) | 1 | P0 | backend | scaffold NestJS app | 2.5 | B |
| [#5](../issues/05-eslint-prettier-commit-hooks.md) | 1 | P1 | architecture | ESLint, Prettier and commit hooks | 1.5 | B |
| [#7](../issues/07-prisma-identity-models.md) | 2 | P0 | database | Prisma setup with User, Organization, OrganizationMember | 3 | B |
| [#9](../issues/09-idempotent-seed-script.md) | 2 | P0 | database | idempotent seed script | 3 | B |
| [#12](../issues/12-prisma-module-exception-filter.md) | 3 | P0 | backend | PrismaModule and global exception filter | 3 | B |
| [#14](../issues/14-projects-module.md) | 3 | P0 | backend | projects module (CRUD, archive) | 3.5 | B |
| [#16](../issues/16-tasks-module-crud-status.md) | 4 | P0 | backend | tasks module — create, read, update, status, delete | 3.5 | B |
| [#17](../issues/17-task-list-filters-search-sorting.md) | 4 | P0 | backend | task list with filters, search, sorting and pagination | 2.5 | B |
| [#20](../issues/20-register-login-logout-me-endpoints.md) | 5 | P0 | backend | register, login, logout and me endpoints | 4 | B |
| [#21](../issues/21-global-jwt-guard-public.md) | 5 | P0 | backend | global JWT guard, @Public and removal of the dev stub | 2.5 | B |
| [#26](../issues/26-api-client-queryclientprovider.md) | 6 | P0 | frontend | API client and QueryClientProvider | 2.5 | B |
| [#29](../issues/29-shared-dialog-form-toast.md) | 6 | P0 | frontend | shared dialog, form field and toast components | 1.5 | B |
| [#30](../issues/30-login-and-register-pages.md) | 6 | P0 | frontend | login and register pages | 3 | B |
| [#32](../issues/32-projects-list-create-edit-archive.md) | 7 | P0 | frontend | projects list with create, edit and archive | 3.5 | B |
| [#34](../issues/34-create-and-edit-task-dialog.md) | 8 | P0 | frontend | create and edit task dialog | 2.5 | B |
| [#40](../issues/40-optimistic-status-change-rollback.md) | 8 | P0 | frontend | optimistic status change with rollback | 3 | B |
| [#42](../issues/42-dashboard-page.md) | 9 | P1 | frontend | dashboard page | 2.5 | B |
| [#43](../issues/43-tasks-service-unit-tests.md) | 9 | P1 | testing | unit tests for TasksService permissions and rules | 2.5 | B |
| [#46](../issues/46-bug-bash-round.md) | 9 | P0 | testing | bug-bash round and report *(pair)* | 2 | each other |
| [#47](../issues/47-backend-quality-pass.md) | 10 | P0 | architecture | quality-checklist pass | 2.5 | B |
| [#49](../issues/49-final-readme-demo-script.md) | 10 | P0 | documentation | final README, Swagger sanity and demo script | 2 | B |
| [#50](../issues/50-cross-review-retrospective.md) | 10 | P1 | learning | cross-review round and retrospective *(pair)* | 1.5 | each other |

#### Intern B (61.5 h planned)

| # | Day | Prio | Type | Title | Hours | Reviewer |
|---|---|---|---|---|---|---|
| [#2](../issues/02-postgres-docker-compose.md) | 1 | P0 | database | PostgreSQL with Docker Compose | 2 | A |
| [#4](../issues/04-scaffold-nextjs-app.md) | 1 | P0 | frontend | scaffold Next.js app with Tailwind and shadcn/ui | 2.5 | A |
| [#6](../issues/06-readmes-env-examples.md) | 1 | P1 | documentation | READMEs and .env.example files | 1.5 | A |
| [#8](../issues/08-project-task-comment-models.md) | 2 | P0 | database | Project, Task and Comment models and migration | 3 | A |
| [#10](../issues/10-verify-db-constraints.md) | 2 | P1 | learning | verify constraints and relationships against the ER diagram | 2 | A |
| [#11](../issues/11-sql-practice-queries.md) | 3 | P2 | learning | SQL practice queries | 2 | A |
| [#13](../issues/13-pagination-and-dev-user.md) | 3 | P0 | backend | pagination helpers and dev current-user stub | 3 | A |
| [#15](../issues/15-users-module-list-details.md) | 3 | P0 | backend | users module (list and details) | 3 | A |
| [#18](../issues/18-comments-module.md) | 4 | P0 | backend | comments module | 3 | A |
| [#19](../issues/19-dashboard-summary-endpoint.md) | 4 | P1 | backend | dashboard summary endpoint | 2.5 | A |
| [#22](../issues/22-rolesguard-roles-decorator.md) | 5 | P0 | backend | RolesGuard and @Roles decorator applied to endpoints | 2.5 | A |
| [#23](../issues/23-admin-creates-members-roles.md) | 10 | P2 | backend | admin add member and role change (API and UI) | 5 | A |
| [#24](../issues/24-task-comment-permission-rules.md) | 5 | P0 | backend | task and comment permission rules | 2.5 | A |
| [#25](../issues/25-swagger-audit-openapi.md) | 5 | P1 | documentation | Swagger audit against openapi.yaml | 1.5 | A |
| [#27](../issues/27-app-shell-layout-sidebar-header.md) | 6 | P0 | frontend | app shell — layout, sidebar and header | 2.5 | A |
| [#28](../issues/28-shared-table-pagination-state.md) | 6 | P0 | frontend | shared table, pagination and state components | 3.5 | A |
| [#31](../issues/31-route-protection-current-user-logout.md) | 7 | P0 | frontend | route protection, current user hook and logout | 2.5 | A |
| [#33](../issues/33-project-details-page-task-table.md) | 7 | P0 | frontend | project details page with task table, filters and pagination | 4 | A |
| [#35](../issues/35-task-details-page.md) | 8 | P0 | frontend | task details page | 2.5 | A |
| [#36](../issues/36-users-page-add-member-role.md) | 9 | P1 | frontend | members list and details page | 2.5 | A |
| [#37](../issues/37-comments-list-add-delete.md) | 8 | P0 | frontend | comments list and add/delete | 2.5 | A |
| [#38](../issues/38-query-key-factory-feature-hooks.md) | 8 | P0 | frontend | query-key factory and per-feature query hooks | 2 | A |
| [#39](../issues/39-smooth-pagination-invalidation-audit.md) | 10 | P2 | frontend | smooth pagination and invalidation audit | 2 | A |
| [#41](../issues/41-optimistic-comment-add.md) | 10 | P2 | frontend | optimistic comment add | 2.5 | A |
| [#44](../issues/44-auth-roles-guard-e2e-tests.md) | 9 | P1 | testing | AuthService, RolesGuard and an auth→task e2e test | 2.5 | A |
| [#45](../issues/45-error-boundary-404-forbidden-overdue.md) | 10 | P1 | frontend | error boundary, 404, forbidden state and overdue indicator | 2 | A |
| [#46](../issues/46-bug-bash-round.md) | 9 | P0 | testing | bug-bash round and report *(pair)* | 2 | each other |
| [#48](../issues/48-frontend-quality-pass.md) | 10 | P0 | architecture | quality-checklist pass | 2.5 | A |
| [#50](../issues/50-cross-review-retrospective.md) | 10 | P1 | learning | cross-review round and retrospective *(pair)* | 1.5 | each other |

#### Optional (P2, unassigned until the mentor agrees)

| # | Title | Type | Hours |
|---|---|---|---|
| [#51](../issues/51-task-number-per-project.md) | task number per project (e.g. TD-12) | backend | 5 |
| [#52](../issues/52-hard-delete-project.md) | hard-delete a project | backend | 2.5 |
| [#53](../issues/53-my-tasks-page.md) | "My tasks" page | frontend | 4 |
| [#54](../issues/54-dark-mode-toggle.md) | dark-mode toggle | frontend | 3 |
| [#55](../issues/55-task-form-dialog-test.md) | unit test for TaskFormDialog | testing | 3 |
| [#56](../issues/56-edit-own-comment.md) | edit own comment | backend | 3.5 |

### 4.2 Skill coverage (planned P0/P1 work)

| Skill | Intern A | Intern B |
|---|---|---|
| PostgreSQL / Prisma | #7, #9 | #2, #8, #10 |
| NestJS | 8 issues | 7 issues |
| REST + Swagger | 7 issues | 7 issues |
| Next.js / React | 7 issues | 10 issues |
| TanStack Query | #26, #34, #40, #42 | #33, #35, #36, #37, #38 |
| Git, PRs, reviews | every issue (own PR + review of the other's) | every issue |

Hours by type — A: database 6, backend 21.5, frontend 18.5, architecture 6, testing 4.5, documentation 2, learning 1.5 · B: database 5, backend 16.5, frontend 26.5, architecture 2.5, testing 4.5, documentation 3, learning 3.5.

## 5. Dependency mapping

### 5.1 Table

| # | Title | Blocked by | Blocks |
|---|---|---|---|
| [#1](../issues/01-repo-setup.md) | repository setup, branch protection and labels | – | #2, #3, #4 |
| [#2](../issues/02-postgres-docker-compose.md) | PostgreSQL with Docker Compose | #1 | #6, #7 |
| [#3](../issues/03-scaffold-nestjs-app.md) | scaffold NestJS app | #1 | #5, #6, #7 |
| [#4](../issues/04-scaffold-nextjs-app.md) | scaffold Next.js app with Tailwind and shadcn/ui | #1 | #5, #6, #26, #27, #28, #29 |
| [#5](../issues/05-eslint-prettier-commit-hooks.md) | ESLint, Prettier and commit hooks | #3, #4 | – |
| [#6](../issues/06-readmes-env-examples.md) | READMEs and .env.example files | #2, #3, #4 | – |
| [#7](../issues/07-prisma-identity-models.md) | Prisma setup with User, Organization, OrganizationMember | #2, #3 | #8 |
| [#8](../issues/08-project-task-comment-models.md) | Project, Task and Comment models and migration | #7 | #9, #10 |
| [#9](../issues/09-idempotent-seed-script.md) | idempotent seed script | #8 | #11, #12 |
| [#10](../issues/10-verify-db-constraints.md) | verify constraints and relationships against the ER diagram | #8 | – |
| [#11](../issues/11-sql-practice-queries.md) | SQL practice queries | #9 | – |
| [#12](../issues/12-prisma-module-exception-filter.md) | PrismaModule and global exception filter | #9 | #13, #14, #15 |
| [#13](../issues/13-pagination-and-dev-user.md) | pagination helpers and dev current-user stub | #12 | #14, #15 |
| [#14](../issues/14-projects-module.md) | projects module (CRUD, archive) | #12, #13 | #16, #19 |
| [#15](../issues/15-users-module-list-details.md) | users module (list and details) | #12, #13 | – |
| [#16](../issues/16-tasks-module-crud-status.md) | tasks module — create, read, update, status, delete | #14 | #17, #18, #20 |
| [#17](../issues/17-task-list-filters-search-sorting.md) | task list with filters, search, sorting and pagination | #16 | – |
| [#18](../issues/18-comments-module.md) | comments module | #16 | #24 |
| [#19](../issues/19-dashboard-summary-endpoint.md) | dashboard summary endpoint | #14 | – |
| [#20](../issues/20-register-login-logout-me-endpoints.md) | register, login, logout and me endpoints | #16 | #21 |
| [#21](../issues/21-global-jwt-guard-public.md) | global JWT guard, @Public and removal of the dev stub | #20 | #22, #23, #24, #44 |
| [#22](../issues/22-rolesguard-roles-decorator.md) | RolesGuard and @Roles decorator applied to endpoints | #21 | #23, #25, #44 |
| [#23](../issues/23-admin-creates-members-roles.md) | admin add member and role change (API and UI) | #21, #22, #36 | – |
| [#24](../issues/24-task-comment-permission-rules.md) | task and comment permission rules | #18, #21 | #25, #43 |
| [#25](../issues/25-swagger-audit-openapi.md) | Swagger audit against openapi.yaml | #22, #24 | #26 |
| [#26](../issues/26-api-client-queryclientprovider.md) | API client and QueryClientProvider | #4, #25 | #30, #31 |
| [#27](../issues/27-app-shell-layout-sidebar-header.md) | app shell — layout, sidebar and header | #4 | #31 |
| [#28](../issues/28-shared-table-pagination-state.md) | shared table, pagination and state components | #4 | #32, #33, #36, #42 |
| [#29](../issues/29-shared-dialog-form-toast.md) | shared dialog, form field and toast components | #4 | #30, #32 |
| [#30](../issues/30-login-and-register-pages.md) | login and register pages | #26, #29 | #31, #32 |
| [#31](../issues/31-route-protection-current-user-logout.md) | route protection, current user hook and logout | #26, #27, #30 | #32, #33, #36, #42 |
| [#32](../issues/32-projects-list-create-edit-archive.md) | projects list with create, edit and archive | #28, #29, #30, #31 | #38 |
| [#33](../issues/33-project-details-page-task-table.md) | project details page with task table, filters and pagination | #28, #31 | #34, #35, #38, #40, #45 |
| [#34](../issues/34-create-and-edit-task-dialog.md) | create and edit task dialog | #33 | – |
| [#35](../issues/35-task-details-page.md) | task details page | #33 | #37, #38, #45 |
| [#36](../issues/36-users-page-add-member-role.md) | members list and details page | #28, #31 | #23 |
| [#37](../issues/37-comments-list-add-delete.md) | comments list and add/delete | #35 | #38, #41 |
| [#38](../issues/38-query-key-factory-feature-hooks.md) | query-key factory and per-feature query hooks | #32, #33, #35, #37 | #39, #40, #41 |
| [#39](../issues/39-smooth-pagination-invalidation-audit.md) | smooth pagination and invalidation audit | #38 | – |
| [#40](../issues/40-optimistic-status-change-rollback.md) | optimistic status change with rollback | #38, #33 | – |
| [#41](../issues/41-optimistic-comment-add.md) | optimistic comment add | #38, #37 | – |
| [#42](../issues/42-dashboard-page.md) | dashboard page | #31, #28 | – |
| [#43](../issues/43-tasks-service-unit-tests.md) | unit tests for TasksService permissions and rules | #24 | #46 |
| [#44](../issues/44-auth-roles-guard-e2e-tests.md) | AuthService, RolesGuard and an auth→task e2e test | #22, #21 | #46 |
| [#45](../issues/45-error-boundary-404-forbidden-overdue.md) | error boundary, 404, forbidden state and overdue indicator | #35, #33 | – |
| [#46](../issues/46-bug-bash-round.md) | bug-bash round and report | #43, #44 | #47, #48, #51, #52, #53, #54, #55, #56 |
| [#47](../issues/47-backend-quality-pass.md) | quality-checklist pass | #46 | #49, #50 |
| [#48](../issues/48-frontend-quality-pass.md) | quality-checklist pass | #46 | #49, #50 |
| [#49](../issues/49-final-readme-demo-script.md) | final README, Swagger sanity and demo script | #47, #48 | – |
| [#50](../issues/50-cross-review-retrospective.md) | cross-review round and retrospective | #47, #48 | – |
| [#51](../issues/51-task-number-per-project.md) | task number per project (e.g. TD-12) | #46 | – |
| [#52](../issues/52-hard-delete-project.md) | hard-delete a project | #46 | – |
| [#53](../issues/53-my-tasks-page.md) | "My tasks" page | #46 | – |
| [#54](../issues/54-dark-mode-toggle.md) | dark-mode toggle | #46 | – |
| [#55](../issues/55-task-form-dialog-test.md) | unit test for TaskFormDialog | #46 | – |
| [#56](../issues/56-edit-own-comment.md) | edit own comment | #46 | – |

### 5.2 Main chains

```
Setup       #01 ─┬─▶ #03 backend scaffold ──┐        #04 frontend scaffold ─────────────────────────────┐
                 └─▶ #02 Postgres ──────────┤                                                           │
Database    #07 ─▶ #08 ─▶ #09 seed ─────────┘                                                           │
API core    #12 ─▶ #13 ─▶ #14 projects ─▶ #16 tasks ─▶ #17 filters, #18 comments ─┐   #19 dashboard    │
Security    #20 register/login ─▶ #21 JWT guard ─▶ #22 roles, #24 permissions ─▶ #25 Swagger audit      │
Frontend    #26 API client ─▶ #30 auth pages ─▶ #31 route protection ─▶ #32/#33 pages ─▶ #34,#35,#37 ◀──┘
Query       #38 query keys ─▶ #40 optimistic status ;  #42 dashboard UI ;  #36 members page
Quality     #43,#44 tests ─▶ #46 bug bash (+ #45 states) ─▶ #47,#48 quality passes ─▶ #49 README ─▶ #50 retro
```
- **Critical path (59 h of dependent work):** #1 → #3 → #7 → #8 → #9 → #12 → #13 → #14 → #16 → #20 → #21 → #22 → #25 → #26 → #30 → #31 → #33 → #35 → #37 → #38 → #40
- **Frontend integration rule:** no frontend page is built before the API contract section for it exists (it does: [04](04-api-contract.md)) **and** the matching backend issue is merged, **except** Day 6 foundation work (#26–#28), which needs no running API.
- **Day 6 starts only after Day 5's auth is merged** (#20, #21), otherwise login pages cannot be tested.

### 5.3 Avoiding edit collisions (two interns, same files)

| Shared file | Rule |
|---|---|
| `backend/prisma/schema.prisma` + migrations | #07 (A) first, #08 (B) starts after #07 is merged; never two open migrations |
| `backend/src/app.module.ts`, `main.ts` | Only touched by the owner of the module being added; one-line additions; rebase before opening the PR |
| `tasks.service.ts` / `tasks.controller.ts` | Owned by Intern A for #16 **and** #17 (sequential, same owner); #18 (B) only *calls* the exported `getTaskOrThrow` |
| `APP_GUARD` registration (#21 then #22) | #22 starts after #21 is merged |
| `frontend/src/features/auth/hooks.ts` | Owned by #30; #31 uses a new file `use-session.ts` |
| `features/projects/hooks.ts` | Owned by #32; #33 uses a new `use-project.ts` |
| Query hooks (#38 refactor) | #38 starts only after #32, #33, #35, #37 are merged; nobody else merges hook changes that day |

If you discover an unplanned overlap, tell the mentor **before** you start: the other issue gets re-sequenced.

## 6. Day-by-day implementation schedule

Hours are focused build time per intern. Mentor sessions, demos and topics for each day: [08 – Schedule](08-schedule.md). **Order within a day = order of the list** (items marked ↳ wait for another PR to be merged).

| Day | Theme | Intern A | Intern B | A h | B h |
|---|---|---|---|---|---|
| 1 | Architecture, Git, setup | [#1](../issues/01-repo-setup.md) repository setup, branch protection and labels (2h)<br>[#3](../issues/03-scaffold-nestjs-app.md) scaffold NestJS app (2.5h)<br>[#5](../issues/05-eslint-prettier-commit-hooks.md) ESLint, Prettier and commit hooks (1.5h) | [#2](../issues/02-postgres-docker-compose.md) PostgreSQL with Docker Compose (2h)<br>[#4](../issues/04-scaffold-nextjs-app.md) scaffold Next.js app with Tailwind and shadcn/ui (2.5h)<br>[#6](../issues/06-readmes-env-examples.md) READMEs and .env.example files (1.5h) | 6 | 6 |
| 2 | PostgreSQL & Prisma | [#7](../issues/07-prisma-identity-models.md) Prisma setup with User, Organization, OrganizationMember (3h)<br>[#9](../issues/09-idempotent-seed-script.md) idempotent seed script (3h) | [#8](../issues/08-project-task-comment-models.md) Project, Task and Comment models and migration (3h)<br>[#10](../issues/10-verify-db-constraints.md) verify constraints and relationships against the ER diagram (2h) | 6 | 5 |
| 3 | NestJS architecture | [#12](../issues/12-prisma-module-exception-filter.md) PrismaModule and global exception filter (3h)<br>[#14](../issues/14-projects-module.md) projects module (CRUD, archive) (3.5h) | [#13](../issues/13-pagination-and-dev-user.md) pagination helpers and dev current-user stub (3h)<br>[#15](../issues/15-users-module-list-details.md) users module (list and details) (3h) | 6.5 | 6 |
| 4 | CRUD, validation, pagination | [#16](../issues/16-tasks-module-crud-status.md) tasks module — create, read, update, status, delete (3.5h)<br>[#17](../issues/17-task-list-filters-search-sorting.md) task list with filters, search, sorting and pagination (2.5h) | [#18](../issues/18-comments-module.md) comments module (3h)<br>[#19](../issues/19-dashboard-summary-endpoint.md) dashboard summary endpoint (2.5h) | 6 | 5.5 |
| 5 | Authentication & authorization | [#20](../issues/20-register-login-logout-me-endpoints.md) register, login, logout and me endpoints (4h)<br>[#21](../issues/21-global-jwt-guard-public.md) global JWT guard, @Public and removal of the dev stub (2.5h) | [#22](../issues/22-rolesguard-roles-decorator.md) RolesGuard and @Roles decorator applied to endpoints (2.5h)<br>[#24](../issues/24-task-comment-permission-rules.md) task and comment permission rules (2.5h)<br>[#25](../issues/25-swagger-audit-openapi.md) Swagger audit against openapi.yaml (1.5h) | 6.5 | 6.5 |
| 6 | Next.js foundations | [#26](../issues/26-api-client-queryclientprovider.md) API client and QueryClientProvider (2.5h)<br>[#29](../issues/29-shared-dialog-form-toast.md) shared dialog, form field and toast components (1.5h)<br>[#30](../issues/30-login-and-register-pages.md) login and register pages (3h) | [#27](../issues/27-app-shell-layout-sidebar-header.md) app shell — layout, sidebar and header (2.5h)<br>[#28](../issues/28-shared-table-pagination-state.md) shared table, pagination and state components (3.5h) | 7 | 6 |
| 7 | UI + API integration | [#32](../issues/32-projects-list-create-edit-archive.md) projects list with create, edit and archive (3.5h) | [#31](../issues/31-route-protection-current-user-logout.md) route protection, current user hook and logout (2.5h)<br>[#33](../issues/33-project-details-page-task-table.md) project details page with task table, filters and pagination (4h) | 3.5 | 6.5 |
| 8 | TanStack Query | [#34](../issues/34-create-and-edit-task-dialog.md) create and edit task dialog (2.5h)<br>[#40](../issues/40-optimistic-status-change-rollback.md) optimistic status change with rollback (3h) | [#35](../issues/35-task-details-page.md) task details page (2.5h)<br>[#37](../issues/37-comments-list-add-delete.md) comments list and add/delete (2.5h)<br>[#38](../issues/38-query-key-factory-feature-hooks.md) query-key factory and per-feature query hooks (2h) | 5.5 | 7 |
| 9 | Advanced, testing, debugging | [#42](../issues/42-dashboard-page.md) dashboard page (2.5h)<br>[#43](../issues/43-tasks-service-unit-tests.md) unit tests for TasksService permissions and rules (2.5h)<br>[#46](../issues/46-bug-bash-round.md) bug-bash round and report (2h) | [#36](../issues/36-users-page-add-member-role.md) members list and details page (2.5h)<br>[#44](../issues/44-auth-roles-guard-e2e-tests.md) AuthService, RolesGuard and an auth→task e2e test (2.5h)<br>[#46](../issues/46-bug-bash-round.md) bug-bash round and report (2h) | 7 | 7 |
| 10 | Review, refactor, demo | [#47](../issues/47-backend-quality-pass.md) quality-checklist pass (2.5h)<br>[#49](../issues/49-final-readme-demo-script.md) final README, Swagger sanity and demo script (2h)<br>[#50](../issues/50-cross-review-retrospective.md) cross-review round and retrospective (1.5h) | [#45](../issues/45-error-boundary-404-forbidden-overdue.md) error boundary, 404, forbidden state and overdue indicator (2h)<br>[#48](../issues/48-frontend-quality-pass.md) quality-checklist pass (2.5h)<br>[#50](../issues/50-cross-review-retrospective.md) cross-review round and retrospective (1.5h) | 6 | 6 |
| | **Total** | | | **60** | **61.5** |

Daily rhythm: 09:30 stand-up (5 min) → 09:35–11:00 mentor session → build blocks → **review your teammate's PR before leaving** → 17:00 checkpoint (15 min). A PR waiting for review for more than 2 hours is a team problem: tell the mentor.

## 7. Git workflow in one page

1. Every task is a GitHub issue. **No issue → no work.**
2. Branch from latest `develop`: `feature/<issue-number>-short-description` (bug fixes: `fix/<issue-number>-short-description`).
3. Conventional commits (`feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`). Commit hooks check them.
4. Open a **draft PR** early; fill the PR template ([`.github/pull_request_template.md`](../.github/pull_request_template.md)): `Closes #n`, testing instructions, screenshots (frontend).
5. Mark ready → label `review-required` → the other intern reviews (checklist below) → fixes → **mentor approves** → squash merge into `develop`.
6. No direct commits to `main` or `develop` (branch protection). Full details: [06](06-git-workflow.md).

## 8. Code review checklist (copy into your review)

**Process:** read the issue first, run the branch locally, then review the diff. Prefix comments with `nit:`, `question:`, `suggestion:`, `blocking:`, `praise:`.

- [ ] **Works:** every acceptance criterion in the issue is met; I ran it (not only read it).
- [ ] **Scope:** the PR does only what the issue says; no unrelated changes; PR is small enough to review (≈ ≤ 400 lines).
- [ ] **Architecture:** logic is in the right layer ([02](02-architecture.md)); controllers thin; components small and reusable; no duplicated business logic.
- [ ] **Security / data:** organization scoping on every query; permission checks in the backend; input validated; no secrets; no `passwordHash` in responses.
- [ ] **TypeScript:** no `any`, types match the API contract.
- [ ] **UX (frontend):** loading, empty, error and success states; matches the [prototype](prototype/index.html); works at 375 px; keyboard usable.
- [ ] **Tests / evidence:** testing instructions in the PR are reproducible; screenshots attached (frontend); tests added where the issue asks.
- [ ] **Readability:** meaningful names, no dead code, no `console.log`, comments explain *why*.
- [ ] **Git hygiene:** conventional commits, PR title as in the issue, `Closes #n` present.
- [ ] **Docs:** contract / README updated if behaviour changed.

## 9. Definition of Done

An issue is **done** only when **all** of these are true (full text: [07 §7](07-code-quality-standards.md#7-definition-of-done)):

- [ ] All acceptance criteria are ticked and demonstrable.
- [ ] Edge cases handled (empty data, long text, wrong role, other organization, network error).
- [ ] Lint and build pass locally (and tests, where the issue requires them); no `any`, no `console.log`, no dead code, no secrets.
- [ ] Backend: visible and correct in Swagger and matches [04](04-api-contract.md). Frontend: matches the prototype in all four states, works at 375 px.
- [ ] PR: correct title, `Closes #n`, testing instructions, screenshots (frontend), conventional commits.
- [ ] Reviewed by the other intern, all comments resolved, **approved by the mentor**, squash-merged into `develop`, branch deleted, issue closed.
