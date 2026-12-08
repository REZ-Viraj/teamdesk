# 01 – Requirements

Every requirement has an ID (`US-xx`). Issues reference these IDs. Priority: **MUST** = required for the demo, **COULD** = optional stretch.

## 1. Personas

| Persona | Description |
|---|---|
| **Admin (Alice)** | Owns the organization. Creates projects, manages members, can do everything. |
| **Member (Mike)** | Regular teammate. Creates tasks, comments, updates the tasks he owns or is assigned. |

## 2. User stories

Conventions: "the API" = NestJS backend, "the UI" = Next.js frontend. Error shapes, status codes and pagination are defined once in [04-api-contract.md](04-api-contract.md) and are **not repeated** in every story.

### 2.1 Authentication

#### US-A1 Register — MUST
*As a visitor, I want to create an account so that I can use TeamDesk.*
- Form fields: full name, email, password, organization name.
- Registering creates a **user**, a new **organization**, and an **organization membership** with role `ADMIN` (in one DB transaction).
- Email must be unique (case-insensitive). Duplicate → `409 Conflict`.
- Password: min 8 chars, at least one letter and one number. Stored **hashed** (bcrypt), never returned by the API.
- After success the user is logged in (cookie set) and redirected to the dashboard.

#### US-A2 Login — MUST
*As a registered user, I want to log in with email and password.*
- Wrong email **or** wrong password → `401` with the same generic message ("Invalid email or password") — never reveal which one was wrong.
- Success sets an httpOnly cookie containing the JWT and returns the user profile.
- Deactivated users (`isActive = false`) cannot log in → `403`.

#### US-A3 Logout — MUST
- The UI has a logout action in the header user menu.
- `POST /auth/logout` clears the cookie. UI clears the TanStack Query cache and redirects to `/login`.

#### US-A4 Current user profile — MUST
- `GET /auth/me` returns the user, their organization and their role.
- The UI header shows the user's name and role; the profile information is available through a `useCurrentUser` hook.

#### US-A5 Protected routes — MUST
- All routes except `/login` and `/register` require authentication.
- Unauthenticated visit to a protected page → redirect to `/login?redirect=<original path>`.
- Authenticated visit to `/login` or `/register` → redirect to `/dashboard`.
- Any API `401` response in the UI → clear session and redirect to `/login`.
- Every API endpoint except register/login/health requires a valid JWT.

### 2.2 Dashboard

#### US-D1 Dashboard overview — MUST
- Shows 4 summary numbers: total projects, total tasks, tasks that are *not done*, tasks assigned to me.  
  *(Brief requires total projects + total tasks + tasks grouped by status; the extra two are cheap and recommended.)*
- Shows task counts grouped by each status (`TODO`, `IN_PROGRESS`, `IN_REVIEW`, `DONE`).
- Shows the 5 most recently updated tasks (title, project, status, updated time) each linking to the task detail page.
- Counts only include data from the user's own organization and only **non-archived** projects.
- Has loading skeletons, an empty state (new org with no data) and an error state with retry.

### 2.3 Projects

#### US-P1 List projects — MUST
- Shows a table/cards of projects: name, status, number of tasks, created date.
- Default shows `ACTIVE` projects; a toggle/filter allows `ARCHIVED` or `ALL`.
- Search by name (optional param `q`), paginated.
- Empty state with a "Create project" call-to-action (ADMIN only; members see a message only).

#### US-P2 Create project — MUST (ADMIN)
- Fields: name (required, 2–80 chars), description (optional, ≤ 500).
- Name must be unique **within the organization** (case-insensitive) → `409` otherwise.
- MEMBER attempting this → `403`; the UI hides the button for MEMBERs.

#### US-P3 View project details — MUST
- Page shows name, description, status, created by, created date, and the **task list** of that project (see US-T1).
- Project from a different organization or nonexistent → `404`.

#### US-P4 Edit project — MUST (ADMIN)
- Edit name and description. Same validation as US-P2.

#### US-P5 Archive / unarchive project — MUST (ADMIN)
- Archive sets `status = ARCHIVED`. Archived projects are read-only: tasks cannot be created/edited/deleted and comments cannot be added (the API answers **`409 Conflict`** — `"Project is archived"`).
- Unarchive sets it back to `ACTIVE`.
- UI asks for confirmation before archiving.
- *Hard delete is a COULD (optional issue).*

### 2.4 Tasks

#### US-T1 List tasks of a project (paginated) — MUST
- Table columns: title, status badge, priority badge, assignee, due date (overdue highlighted), updated.
- Default sort: `updatedAt` desc. Sort options: `createdAt`, `updatedAt`, `dueDate`, `priority`.
- Pagination: `page`, `limit` (default 10, max 50). UI shows page controls and total count.

#### US-T2 Create task — MUST
- Fields: title (required, 2–120), description (optional, ≤ 2000), status (default `TODO`), priority (default `MEDIUM`), assignee (optional), due date (optional, date only).
- Any member of the organization may create tasks in an `ACTIVE` project of that organization.
- `createdBy` is set from the logged-in user — never from the request body.
- Assignee must be a member of the same organization → otherwise `422`.

#### US-T3 Edit task — MUST
- All fields from US-T2 can be edited (see permissions in §4).
- Partial updates (`PATCH`): only sent fields change.

#### US-T4 Delete task — MUST
- Allowed for `ADMIN` or the task's creator. UI asks for confirmation. Deleting a task also deletes its comments.

#### US-T5 Assign task — MUST
- Assignee picker lists organization members. Can be cleared (unassigned).
- Assignment is part of create/edit (US-T2/T3).

#### US-T6 Change status quickly — MUST
- Status can be changed directly from the task list and the task detail page without opening the full edit form.
- Allowed for `ADMIN`, the task creator, **or the current assignee**.
- Any status → any status is allowed (no strict workflow). Statuses: `TODO`, `IN_PROGRESS`, `IN_REVIEW`, `DONE`.
- UI updates **optimistically** and rolls back with a toast on failure (Day 8).

#### US-T7 Filter and search — MUST
- Filter by status (single value), priority (single value), assignee (optional extra), and search by title (case-insensitive "contains").
- Filters + search + page are reflected in the URL (`?status=TODO&priority=HIGH&q=login&page=2`) so the page can be refreshed/shared.
- Changing any filter resets to page 1. Search input is debounced (≈300 ms).
- No results → an empty state that says "No tasks match your filters" with a *Clear filters* button.

### 2.5 Task details

#### US-TD1 View task details — MUST
- Page shows: title, description, project (link), status, priority, assignee, due date, created by, created/updated timestamps, and the comments section.
- Edit and delete actions respect permissions (hide/disable what the user cannot do).
- Nonexistent / other organization → 404 page.

#### US-TD2 View comments — MUST
- Comments are listed oldest-first with author name, relative time and body. Paginated (default 20).

#### US-TD3 Add comment — MUST
- Any member can comment on tasks of ACTIVE projects in their organization. Body 1–1000 chars, trimmed, not blank.
- New comment appears immediately (optimistic, Day 8).

#### US-TD4 Delete comment — MUST
- Allowed for the comment author or an `ADMIN`.

#### US-TD5 Edit comment — COULD (optional)

### 2.6 Users

#### US-U1 List organization members — MUST
- Table: name, email, role, active flag, joined date. Search by name/email (`q`), paginated.
- Visible to every member of the organization (needed for the assignee picker).

#### US-U2 View user details — MUST
- Basic details: name, email, role, joined date, number of assigned (non-done) tasks.

#### US-U3 Add member — COULD (ADMIN, optional issue #23)
> Planned as optional (P2). Seed data already contains members; the MVP demo does not need this. Endpoint 24 is only implemented if #23 is done.
- ADMIN enters name, email, role and a temporary password. If the email already belongs to a user that is not yet in this organization, that user is added to the organization instead of creating a new one; if already in the organization → `409`.
- *(No invitation emails in the MVP.)*

#### US-U4 Change role / deactivate — COULD (ADMIN, optional issue #23)
> Planned as optional (P2), same issue as US-U3 (endpoint 25).
- ADMIN can change another member's role and deactivate/reactivate them.
- An admin **cannot demote or deactivate themselves**, and the organization must always keep at least one active ADMIN → `409`.

### 2.7 Optional stories — COULD

| ID | Story |
|---|---|
| US-X1 | Task number per project (e.g. `TD-12`) with a project key |
| US-X2 | Per-project membership (restrict visibility) |
| US-X3 | Hard-delete a project (ADMIN, with confirmation) |
| US-X4 | Edit own comment (shows "edited") |
| US-X5 | "My tasks" page listing tasks assigned to me across projects |
| US-X6 | Dark-mode toggle (CSS variables / shadcn theme) |
| US-X7 | Frontend unit test for a form component |

## 3. Business rules (summary)

1. **Tenant isolation:** a user can only read/write data of **their own organization**. Requesting another organization's resource returns `404` (not `403`, so existence is not leaked).
2. Users belong to organizations through **organization memberships**; the role is stored on the membership, not on the user. (The MVP UI uses one organization per user, but the model supports many.)
3. A task's assignee must have a membership in the task's organization and be active.
4. Tasks in **ARCHIVED** projects are read-only.
5. Deleting a task deletes its comments (cascade). Users are never hard-deleted (they are deactivated) so history stays valid.
6. All timestamps are stored in UTC; the due date is a calendar date without time.
7. Validation happens in the API (class-validator) **and** in the UI (Zod). The API never trusts the UI.

## 4. Roles and permissions

`✔` allowed, `✖` forbidden, *own* = only resources the user created/owns, *assigned* = only tasks assigned to the user.

| Capability | ADMIN | MEMBER |
|---|---|---|
| View organization data (projects, tasks, users, dashboard) | ✔ | ✔ |
| Create / edit / archive project | ✔ | ✖ |
| Create task (in active project) | ✔ | ✔ |
| Edit task fields (title, description, priority, due date, assignee) | ✔ | *own* (tasks they created) |
| Change task **status** | ✔ | *own* or *assigned* |
| Delete task | ✔ | *own* |
| Comment on task | ✔ | ✔ |
| Delete comment | ✔ (any) | *own* |
| List users / view user | ✔ | ✔ |
| Add member, change role, deactivate | ✔ | ✖ |

> Interpretation note for mentors: the original brief says MEMBERs "update tasks" and "update assigned task status". We resolve the ambiguity as shown above to keep the rule simple and testable. Implement the check in **one place** (a `TasksService` private helper or small policy function) — no duplicated permission logic.

Forbidden action → `403 Forbidden`. Unauthenticated → `401 Unauthorized`.

## 5. Non-functional requirements

| Area | Requirement |
|---|---|
| Security | Passwords hashed with bcrypt (≥10 rounds). JWT in httpOnly cookie. No secrets in the repo (`.env` is git-ignored, `.env.example` is committed). CORS limited to the frontend origin. |
| Validation | Every request body/query validated by DTOs (`whitelist`, `forbidNonWhitelisted`, `transform`). |
| Errors | One consistent error JSON shape from a global exception filter. |
| Performance | List endpoints are always paginated (max `limit` 50). Indexes on foreign keys and filter columns. No N+1 queries (use Prisma `include`/`select`). |
| Usability | Loading skeletons, empty states, error states with retry, toast feedback for every mutation. |
| Accessibility | Keyboard-operable dialogs/forms, visible focus, labels on inputs, colour is never the only indicator (badges contain text). |
| Responsiveness | Usable from 375 px wide to desktop; sidebar collapses on small screens. |
| Maintainability | Rules in [07-code-quality-standards.md](07-code-quality-standards.md). TypeScript `strict`, no `any`, no `console.log`. |
| Docs | Swagger available at `/api/docs` and matches [openapi.yaml](openapi.yaml). |

## 6. Traceability: story → area

| Story | Backend | Frontend |
|---|---|---|
| US-A1..A5 | `auth`, guards | login/register pages, middleware, header menu |
| US-D1 | `dashboard` | `/dashboard` |
| US-P1..P5 | `projects` | `/projects`, `/projects/[id]` |
| US-T1..T7 | `tasks` | project detail task table, task dialogs |
| US-TD1..TD4 | `tasks`, `comments` | `/tasks/[id]` |
| US-U1..U4 | `users` | `/users` |
