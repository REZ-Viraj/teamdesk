# 08 – Two-Week Schedule

10 working days. Each day: **morning mentor session (≈ 90 min)** introducing the concepts → **hands-on issues** → **end-of-day checkpoint (15 min)** where the mentor reviews merged PRs and the demo for the day.

Issue numbers (`#07`) refer to files in [`/issues`](../issues/README.md). Intern A and Intern B get a balanced mix; pairs swap who takes backend-heavy vs. frontend-heavy items so both touch the whole stack. Every issue carries an estimate in hours (1.5–5 h), a priority (**P0** must, **P1** should, **P2** optional), an owner and a reviewer. The full management view is in [11 – Project Management](11-project-management.md).

Daily rhythm
| Time | Activity |
|---|---|
| 09:30 | Stand-up (5 min): yesterday / today / blockers |
| 09:35–11:00 | Mentor concept session + live demo |
| 11:15–13:00 | Work on issue 1 |
| 14:00–17:00 | Work on issue 2 (+3), review teammate's PR |
| 17:00–17:15 | Checkpoint: merged PRs, what to demo, tomorrow's plan |

---

## Week 1 — Backend & Database

### Day 1 — Architecture, Git workflow and project setup
**Goals:** shared mental model of the product; Git/GitHub workflow in practice; both apps boot locally and talk to a database container.

**Mentor session topics:** product tour (docs 00–01); modular monolith & the architecture diagram; REST + contract-first idea; Git branching, Conventional Commits, PR + review etiquette (doc 06); live demo: branch → commit → PR → review → merge.

<!-- DAY-1-START -->
| Issue | Title | Prio | Owner | Reviewer | Hours |
|---|---|---|---|---|---|
| [#1](../issues/01-repo-setup.md) | repository setup, branch protection and labels | P0 | A (+mentor) | B | 2 |
| [#2](../issues/02-postgres-docker-compose.md) | PostgreSQL with Docker Compose | P0 | B | A | 2 |
| [#3](../issues/03-scaffold-nestjs-app.md) | scaffold NestJS app | P0 | A | B | 2.5 |
| [#4](../issues/04-scaffold-nextjs-app.md) | scaffold Next.js app with Tailwind and shadcn/ui | P0 | B | A | 2.5 |
| [#5](../issues/05-eslint-prettier-commit-hooks.md) | ESLint, Prettier and commit hooks | P1 | A | B | 1.5 |
| [#6](../issues/06-readmes-env-examples.md) | READMEs and .env.example files | P1 | B | A | 1.5 |

*Planned: Intern A 6 h · Intern B 6 h.*
<!-- DAY-1-END -->

**End-of-day demo:** `docker compose up`, backend `/api/v1/health` + `/api/docs`, frontend home page, a rejected bad commit message.

### Day 2 — PostgreSQL and database design
**Goals:** understand relational modelling, constraints, indexes, migrations; the schema exists in the DB with realistic seed data.

**Mentor session topics:** tables, keys, FK actions, junction tables, indexes & `EXPLAIN`; multi-tenancy; Prisma schema → migration → client; ER diagram walk-through (doc 03).

<!-- DAY-2-START -->
| Issue | Title | Prio | Owner | Reviewer | Hours |
|---|---|---|---|---|---|
| [#7](../issues/07-prisma-identity-models.md) | Prisma setup with User, Organization, OrganizationMember | P0 | A | B | 3 |
| [#8](../issues/08-project-task-comment-models.md) | Project, Task and Comment models and migration | P0 | B | A | 3 |
| [#9](../issues/09-idempotent-seed-script.md) | idempotent seed script | P0 | A | B | 3 |
| [#10](../issues/10-verify-db-constraints.md) | verify constraints and relationships against the ER diagram | P1 | B | A | 2 |

*Planned: Intern A 6 h · Intern B 5 h.*
<!-- DAY-2-END -->

**End-of-day demo:** `prisma migrate reset` produces a seeded DB; show Prisma Studio; show an FK violation and a unique violation in `psql`.

### Day 3 — NestJS architecture and API development
**Goals:** modules/controllers/services/DTOs; global error handling; the first real endpoints with Swagger.

**Mentor session topics:** NestJS DI & modules; DTO validation pipeline; exception filters; Swagger decorators; the "current user seam" (doc 02 §3.5).

<!-- DAY-3-START -->
| Issue | Title | Prio | Owner | Reviewer | Hours |
|---|---|---|---|---|---|
| [#12](../issues/12-prisma-module-exception-filter.md) | PrismaModule and global exception filter | P0 | A | B | 3 |
| [#13](../issues/13-pagination-and-dev-user.md) | pagination helpers and dev current-user stub | P0 | B | A | 3 |
| [#14](../issues/14-projects-module.md) | projects module (CRUD, archive) | P0 | A | B | 3.5 |
| [#15](../issues/15-users-module-list-details.md) | users module (list and details) | P0 | B | A | 3 |

*Planned: Intern A 6.5 h · Intern B 6 h.*
<!-- DAY-3-END -->

**End-of-day demo:** in Swagger — create/list/archive projects (using `x-dev-user-id`), see a consistent validation error and a 404.

### Day 4 — Prisma, CRUD, validation and pagination
**Goals:** the core domain API: tasks (CRUD, filters, search, pagination), comments, dashboard; tenant scoping everywhere.

**Mentor session topics:** Prisma `where`/`include`/`select`, transactions, `count` + `findMany` for pagination, enums in queries, avoiding N+1; how to keep two interns out of each other's files (see the collision table in doc 11).

<!-- DAY-4-START -->
| Issue | Title | Prio | Owner | Reviewer | Hours |
|---|---|---|---|---|---|
| [#16](../issues/16-tasks-module-crud-status.md) | tasks module — create, read, update, status, delete | P0 | A | B | 3.5 |
| [#17](../issues/17-task-list-filters-search-sorting.md) | task list with filters, search, sorting and pagination | P0 | A | B | 2.5 |
| [#18](../issues/18-comments-module.md) | comments module | P0 | B | A | 3 |
| [#19](../issues/19-dashboard-summary-endpoint.md) | dashboard summary endpoint | P1 | B | A | 2.5 |

*Planned: Intern A 6 h · Intern B 5.5 h.*
<!-- DAY-4-END -->

**End-of-day demo:** filter `?status=TODO&priority=HIGH&q=nav&page=2` in Swagger; org-isolation test with the Globex seed user.

### Day 5 — Authentication and authorization
**Goals:** real login; JWT cookie; guards; roles; ownership rules. The stub is gone; **Week-1 backend complete** → `develop` merged to `main`.

**Mentor session topics:** password hashing, JWT anatomy, httpOnly cookies vs localStorage, guards & decorators, RBAC vs ownership checks, 401 vs 403 vs 404.

<!-- DAY-5-START -->
| Issue | Title | Prio | Owner | Reviewer | Hours |
|---|---|---|---|---|---|
| [#20](../issues/20-register-login-logout-me-endpoints.md) | register, login, logout and me endpoints | P0 | A | B | 4 |
| [#21](../issues/21-global-jwt-guard-public.md) | global JWT guard, @Public and removal of the dev stub | P0 | A | B | 2.5 |
| [#22](../issues/22-rolesguard-roles-decorator.md) | RolesGuard and @Roles decorator applied to endpoints | P0 | B | A | 2.5 |
| [#24](../issues/24-task-comment-permission-rules.md) | task and comment permission rules | P0 | B | A | 2.5 |
| [#25](../issues/25-swagger-audit-openapi.md) | Swagger audit against openapi.yaml | P1 | B | A | 1.5 |

*Planned: Intern A 6.5 h · Intern B 6.5 h.*
<!-- DAY-5-END -->

**End-of-day demo (Week-1 demo):** full API walk-through in Swagger: register → login → create project (admin) → member forbidden → task → comment. Mentor merges `develop` → `main`.

---

## Week 2 — Frontend & Integration

### Day 6 — Next.js architecture and frontend setup
**Goals:** App Router layouts, feature folders, the API client, login flow, protected routes, reusable building blocks.

**Mentor session topics:** App Router (layouts, route groups, server vs client components, middleware); feature-folder structure; typed API client & error handling; React Hook Form + Zod; shadcn/ui usage.

<!-- DAY-6-START -->
| Issue | Title | Prio | Owner | Reviewer | Hours |
|---|---|---|---|---|---|
| [#26](../issues/26-api-client-queryclientprovider.md) | API client and QueryClientProvider | P0 | A | B | 2.5 |
| [#27](../issues/27-app-shell-layout-sidebar-header.md) | app shell — layout, sidebar and header | P0 | B | A | 2.5 |
| [#28](../issues/28-shared-table-pagination-state.md) | shared table, pagination and state components | P0 | B | A | 3.5 |
| [#29](../issues/29-shared-dialog-form-toast.md) | shared dialog, form field and toast components | P0 | A | B | 1.5 |
| [#30](../issues/30-login-and-register-pages.md) | login and register pages | P0 | A | B | 3 |

*Planned: Intern A 7 h · Intern B 6 h.*
<!-- DAY-6-END -->

**End-of-day demo:** register → redirected to empty dashboard shell → logout → protected URL redirects to login.

### Day 7 — UI implementation and API integration
**Goals:** every MVP screen works against the real API (basic fetching/mutations first; refinement tomorrow).

**Mentor session topics:** composing features (hooks → components → pages), forms in dialogs, URL-driven filters (`useSearchParams`), handling API errors in forms, permission-aware UI helpers.

<!-- DAY-7-START -->
| Issue | Title | Prio | Owner | Reviewer | Hours |
|---|---|---|---|---|---|
| [#31](../issues/31-route-protection-current-user-logout.md) | route protection, current user hook and logout | P0 | B | A | 2.5 |
| [#32](../issues/32-projects-list-create-edit-archive.md) | projects list with create, edit and archive | P0 | A | B | 3.5 |
| [#33](../issues/33-project-details-page-task-table.md) | project details page with task table, filters and pagination | P0 | B | A | 4 |

*Planned: Intern A 3.5 h · Intern B 6.5 h.*
<!-- DAY-7-END -->

**End-of-day demo:** end-to-end user journey with the seeded Acme data as admin and as member.

### Day 8 — TanStack Query in depth
**Goals:** replace ad-hoc fetching with disciplined query hooks, cache invalidation, smooth pagination, optimistic updates; dashboard.

**Mentor session topics:** query keys, `staleTime`/`gcTime`, invalidation vs `setQueryData`, `placeholderData: keepPreviousData`, mutation lifecycle (`onMutate/onError/onSettled`), optimistic update + rollback, DevTools.

<!-- DAY-8-START -->
| Issue | Title | Prio | Owner | Reviewer | Hours |
|---|---|---|---|---|---|
| [#34](../issues/34-create-and-edit-task-dialog.md) | create and edit task dialog | P0 | A | B | 2.5 |
| [#35](../issues/35-task-details-page.md) | task details page | P0 | B | A | 2.5 |
| [#37](../issues/37-comments-list-add-delete.md) | comments list and add/delete | P0 | B | A | 2.5 |
| [#38](../issues/38-query-key-factory-feature-hooks.md) | query-key factory and per-feature query hooks | P0 | B | A | 2 |
| [#40](../issues/40-optimistic-status-change-rollback.md) | optimistic status change with rollback | P0 | A | B | 3 |

*Planned: Intern A 5.5 h · Intern B 7 h.*
<!-- DAY-8-END -->

**End-of-day demo:** React Query DevTools open: show cache keys; flip network to offline/force a 403 and show the status rollback toast.

### Day 9 — Advanced interactions, testing and debugging
**Goals:** tests for the riskiest logic; polish of edge states; a structured debugging session.

**Mentor session topics:** unit vs e2e tests (Jest/Supertest), mocking Prisma, testing guards; browser DevTools network/React Query DevTools debugging; systematic bug triage; reading stack traces.

<!-- DAY-9-START -->
| Issue | Title | Prio | Owner | Reviewer | Hours |
|---|---|---|---|---|---|
| [#36](../issues/36-users-page-add-member-role.md) | members list and details page | P1 | B | A | 2.5 |
| [#42](../issues/42-dashboard-page.md) | dashboard page | P1 | A | B | 2.5 |
| [#43](../issues/43-tasks-service-unit-tests.md) | unit tests for TasksService permissions and rules | P1 | A | B | 2.5 |
| [#44](../issues/44-auth-roles-guard-e2e-tests.md) | AuthService, RolesGuard and an auth→task e2e test | P1 | B | A | 2.5 |
| [#46](../issues/46-bug-bash-round.md) | bug-bash round and report | P0 | A+B | each other | 2 |

*Planned: Intern A 7 h · Intern B 7 h.*
<!-- DAY-9-END -->

**Bug bash:** mentor hands over a checklist (see [09](09-mentor-guide.md#day-9-bug-bash-checklist)); interns log bugs as `bug` issues, fix them on `fix/…` branches.

### Day 10 — Code review, refactoring and final demonstration
**Goals:** raise quality to the Definition of Done; demo to stakeholders; retrospective.

<!-- DAY-10-START -->
| Issue | Title | Prio | Owner | Reviewer | Hours |
|---|---|---|---|---|---|
| [#45](../issues/45-error-boundary-404-forbidden-overdue.md) | error boundary, 404, forbidden state and overdue indicator | P1 | B | A | 2 |
| [#47](../issues/47-backend-quality-pass.md) | quality-checklist pass | P0 | A | B | 2.5 |
| [#48](../issues/48-frontend-quality-pass.md) | quality-checklist pass | P0 | B | A | 2.5 |
| [#49](../issues/49-final-readme-demo-script.md) | final README, Swagger sanity and demo script | P0 | A | B | 2 |
| [#50](../issues/50-cross-review-retrospective.md) | cross-review round and retrospective | P1 | A+B | each other | 1.5 |

*Planned: Intern A 6 h · Intern B 6 h.*
<!-- DAY-10-END -->

**Final demo (30 min):** script in [09](09-mentor-guide.md#final-demo-script). Mentor merges `develop` → `main`, tags `v1.0.0`.

---

## Optional / stretch issues (only with mentor permission)

<!-- OPTIONAL-START -->
| Issue | Title | Prio | Hours |
|---|---|---|---|
| [#11](../issues/11-sql-practice-queries.md) | SQL practice queries | P2 | 2 |
| [#23](../issues/23-admin-creates-members-roles.md) | admin add member and role change (API and UI) | P2 | 5 |
| [#39](../issues/39-smooth-pagination-invalidation-audit.md) | smooth pagination and invalidation audit | P2 | 2 |
| [#41](../issues/41-optimistic-comment-add.md) | optimistic comment add | P2 | 2.5 |
| [#51](../issues/51-task-number-per-project.md) | task number per project (e.g. TD-12) | P2 | 5 |
| [#52](../issues/52-hard-delete-project.md) | hard-delete a project | P2 | 2.5 |
| [#53](../issues/53-my-tasks-page.md) | "My tasks" page | P2 | 4 |
| [#54](../issues/54-dark-mode-toggle.md) | dark-mode toggle | P2 | 3 |
| [#55](../issues/55-task-form-dialog-test.md) | unit test for TaskFormDialog | P2 | 3 |
| [#56](../issues/56-edit-own-comment.md) | edit own comment | P2 | 3.5 |
<!-- OPTIONAL-END -->

## Effort check
Planned build time is about 6–7 h per intern per day (P0 + P1 together ≈ 120 h for both interns; P0 alone ≈ 97 h). Mentor sessions and PR reviews consume the rest of the day. **P1 issues are the buffer: if a day slips, cut them first** (order in [09](09-mentor-guide.md#scope-cut-order-if-behind)). Hour totals per day and intern are in [11 – Project Management](11-project-management.md#6-day-by-day-implementation-schedule).

## Dependency overview

```
#01 ─▶ everything (branch protection, labels)
#02,#03 ─▶ #07 ─▶ #08 ─▶ #09 ─▶ #12 ─▶ #13 ─▶ #14,#15 ─▶ #16 ─▶ #17,#18,#19 ─▶ #20 ─▶ #21 ─▶ #22,#23,#24
#04 ─▶ #26 ─▶ #27,#28,#29 ─▶ #30 ─▶ #31 ─▶ #32..#37 ─▶ #38..#42 ─▶ #43..#46 ─▶ #47..#50
Frontend Day 6 requires backend Day 5 done (auth).
```
