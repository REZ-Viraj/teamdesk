# 00 – TeamDesk Overview

> Read this first. It tells you **what** you are building, **what is in scope**, and **what is not**.

## 1. What is TeamDesk?

TeamDesk is a small project and task management web app — think of a very simplified Jira or Linear.
A team signs up, creates projects, adds tasks to those projects, assigns tasks to teammates, moves tasks through a status workflow, and discusses them in comments.

You are **not** building a real product for customers. You are building a **realistic simulation** of working in a professional product team, so the focus is on *how* you build (architecture, Git, reviews, quality) as much as *what* you build.

## 2. Who is this for?

| Person | Role in this project |
|---|---|
| **Intern A / Intern B** | Implement everything. Work through GitHub Issues, open PRs, review each other's PRs. |
| **Mentor** | Runs the daily sessions, approves every PR before merge, runs the final demo. |

You already know React basics and have built a Todo app (localStorage) and a full-stack Todo app. So **we will not re-teach basic CRUD**. We go straight to: layered architecture, Prisma + PostgreSQL, authentication/authorization, TanStack Query, and professional Git workflow.

## 3. The 10-day plan at a glance

| Week | Day | Theme |
|---|---|---|
| 1 – Backend | 1 | Architecture, Git workflow, project setup |
| | 2 | PostgreSQL & database design (Prisma schema, migrations, seed) |
| | 3 | NestJS architecture, first modules |
| | 4 | Tasks, comments, validation, pagination, filtering |
| | 5 | Authentication & authorization |
| 2 – Frontend | 6 | Next.js architecture, API client, app shell |
| | 7 | UI implementation & API integration |
| | 8 | TanStack Query in depth (cache, pagination, optimistic updates) |
| | 9 | Advanced interactions, testing, debugging |
| | 10 | Code review, refactoring, final demo |

Details: [08-schedule.md](08-schedule.md).

## 4. MVP scope

### In scope (must be finished — "MUST")

1. **Authentication** – register, login, logout, current user profile, protected routes.
2. **Dashboard** – total projects, total tasks, tasks grouped by status, recently updated tasks.
3. **Projects** – list, create, view, edit, archive.
4. **Tasks** – list, create, edit, delete, assign to a user, change status, set priority, due date, filter by status & priority, search by title, pagination.
5. **Task details** – description, assignee, status, priority, due date, comments.
6. **Comments** – add and view comments on a task, delete own comment.
7. **Users** – list organization members, view basic user details; (ADMIN add-member and role change are optional, see below).
8. **Roles** – `ADMIN` and `MEMBER` with the rules in [01-requirements.md](01-requirements.md#4-roles-and-permissions).

### Optional / stretch ("COULD") — only if you are ahead of schedule

These are tracked as issues labelled `P2`. **Do not start them unless the mentor says so.**

- Admin adds a member and changes a member's role (issue #23, API + UI).
- Task number / project key (e.g. `TD-12`).
- Per-project membership (restrict who can see a project).
- Hard-delete a project.
- Edit a comment.
- "My tasks" page (tasks assigned to me, across projects).
- Dark-mode toggle.
- Frontend unit tests.

### Explicitly out of scope ("WON'T")

Microservices, real-time updates/WebSockets, file uploads, email sending/invitations, password reset, OAuth/social login, notifications, activity log, Kanban drag-and-drop, sub-tasks, labels/tags, time tracking, i18n, billing, CI/CD pipelines to production, Kubernetes.

> If a feature is not listed above, **do not build it**. Ask the mentor first.

## 5. Technology stack

| Layer | Technology |
|---|---|
| Frontend | Next.js (App Router), React, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, React Hook Form, Zod |
| Backend | NestJS, TypeScript, REST, Prisma ORM, JWT, class-validator, Swagger |
| Database | PostgreSQL |
| Tooling | Docker Compose, GitHub (Issues + PRs), ESLint, Prettier, Conventional Commits |

## 6. Repository layout

```
/frontend          Next.js app
/backend           NestJS app
/docker-compose.yml  PostgreSQL (and optionally pgAdmin)
/docs              All design documents (you are here)
/issues            Issue definitions (the mentor imports these to GitHub)
```

Frontend and backend are **separate applications** that talk over REST. There is no shared code package.

## 7. How to use the documents

| Question | Read |
|---|---|
| What exactly must feature X do? | [01-requirements.md](01-requirements.md) |
| Where does this code go? How do layers talk? | [02-architecture.md](02-architecture.md) |
| What tables/columns/constraints exist? | [03-database-design.md](03-database-design.md) |
| What does endpoint X accept and return? | [04-api-contract.md](04-api-contract.md) + [openapi.yaml](openapi.yaml) |
| What should this screen look like? | The clickable [prototype](prototype/index.html), then [10-design-system-and-prototype.md](10-design-system-and-prototype.md) and [05-ui-ux-design.md](05-ui-ux-design.md) |
| How do I branch, commit, open a PR? | [06-git-workflow.md](06-git-workflow.md) |
| Is my code good enough? | [07-code-quality-standards.md](07-code-quality-standards.md) |
| What am I doing today? | [08-schedule.md](08-schedule.md) and your GitHub Issues |

**Rule of thumb:** the **API contract is the source of truth** for requests/responses, the **database document** for schema, and the **issue's acceptance criteria** for "done". If two documents disagree, stop and ask the mentor — do not guess.

## 8. Glossary

| Term | Meaning |
|---|---|
| Organization | A company/team. All data belongs to exactly one organization (multi-tenancy). |
| Member | A user who belongs to an organization, with a role (`ADMIN` or `MEMBER`). |
| Project | A container of tasks inside an organization. Can be `ACTIVE` or `ARCHIVED`. |
| Task | A unit of work inside a project, with status, priority, optional assignee and due date. |
| Assignee | The user a task is assigned to (must be in the same organization). |
| Comment | A text message written by a user on a task. |
| DTO | Data Transfer Object — a class/type describing the shape of a request or response. |
| Module (NestJS) | A cohesive unit of controllers + services + providers (e.g. `ProjectsModule`). |
| Server state | Data that lives on the server and is cached on the client (managed by TanStack Query). |
| DoD | Definition of Done — the checklist a PR must pass, see [07](07-code-quality-standards.md#7-definition-of-done). |
