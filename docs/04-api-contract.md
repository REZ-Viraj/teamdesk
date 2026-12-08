# 04 – REST API Contract

> **Contract first.** Backend and frontend are built against this document. The machine-readable twin is [openapi.yaml](openapi.yaml). The Swagger UI that your NestJS app serves at `/api/docs` must match it (issue #25 checks this).

- **Base URL (dev):** `http://localhost:4000/api/v1`
- **Content type:** `application/json` (UTF-8)
- **Auth:** JWT stored in an **httpOnly cookie** named `teamdesk_token` (see §2). Every endpoint requires it **except** those marked *Public*.
- **Frontend origin (CORS):** `http://localhost:3000`, `credentials: true`. The frontend API client must send `credentials: 'include'`.

## 1. Conventions

### 1.1 Naming
- Paths: lowercase, plural nouns, kebab-case if multi-word. IDs are UUIDs.
- JSON properties: `camelCase`.
- Dates/times: ISO-8601 UTC strings (`2026-03-14T09:30:00.000Z`). `dueDate` is a **date only**: `"2026-03-20"`.
- Enums are `UPPER_SNAKE_CASE` strings.

### 1.2 HTTP methods and status codes

| Situation | Method | Success code |
|---|---|---|
| Read one / list | GET | `200 OK` |
| Create | POST | `201 Created` (+ created resource in body) |
| Partial update | PATCH | `200 OK` (+ updated resource) |
| Action (archive, login) | POST | `200 OK` (+ resource) |
| Delete / logout | DELETE / POST | `204 No Content` (empty body) |

| Error | Code | When |
|---|---|---|
| Bad Request | `400` | Validation failed (wrong type, missing field, unknown field, bad UUID) |
| Unauthorized | `401` | No / invalid / expired token, or wrong login credentials |
| Forbidden | `403` | Authenticated but not allowed (role/ownership rule), or deactivated account |
| Not Found | `404` | Resource does not exist **or belongs to another organization** |
| Conflict | `409` | Duplicate (email, project name), archived project is read-only, last-admin rule |
| Unprocessable Entity | `422` | Request is well-formed but semantically invalid (e.g. assignee is not a member of this organization) |
| Internal Server Error | `500` | Unexpected bug. Body must **not** leak stack traces |

### 1.3 Error response (all errors)

Produced by **one** global exception filter.

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "details": [
    { "field": "title", "messages": ["title must be longer than or equal to 2 characters"] },
    { "field": "priority", "messages": ["priority must be one of: LOW, MEDIUM, HIGH, URGENT"] }
  ],
  "path": "/api/v1/projects/6f1c.../tasks",
  "timestamp": "2026-03-14T09:30:00.000Z"
}
```
- `details` is present **only** for validation errors (`400`).
- For all other errors `message` is a human-readable string, e.g. `"Project not found"`.

### 1.4 Pagination (all list endpoints)

Query: `page` (integer ≥ 1, default `1`), `limit` (integer 1–50, default `10`).

```json
{
  "data": [ /* items */ ],
  "meta": { "page": 2, "limit": 10, "total": 37, "totalPages": 4 }
}
```
`totalPages = ceil(total / limit)` (0 when `total` is 0). A page past the end returns `data: []` (not an error).

### 1.5 Validation rules for every request
- Unknown body fields or query params → `400` (`whitelist` + `forbidNonWhitelisted`).
- Strings are trimmed; blank strings count as empty.
- Path params that must be UUIDs are validated (`ParseUUIDPipe`) → `400` if malformed.

### 1.6 Tenant isolation
Every resource lookup is scoped to the caller's organization. A resource from another organization is reported as `404`.

## 2. Authentication details

- On successful register/login the API sets:  
  `Set-Cookie: teamdesk_token=<jwt>; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800` (+ `Secure` when `NODE_ENV=production`).
- JWT payload: `{ "sub": "<userId>", "orgId": "<organizationId>" }`, signed with `JWT_SECRET`, expires in 7 days (`JWT_EXPIRES_IN`).
- On each request the JWT strategy loads the user + membership from the DB, so **role changes and deactivation take effect immediately**, and builds `request.user`:

```ts
interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  organizationId: string;
  role: 'ADMIN' | 'MEMBER';
}
```
- Logout clears the cookie (`Max-Age=0`).

## 3. Shared schemas

```ts
type Role = 'ADMIN' | 'MEMBER';
type ProjectStatus = 'ACTIVE' | 'ARCHIVED';
type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE';
type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

interface UserRef { id: string; fullName: string }

interface CurrentUserDto {
  id: string; email: string; fullName: string;
  organization: { id: string; name: string };
  role: Role;
}

interface UserDto {                      // member of the caller's organization
  id: string; email: string; fullName: string;
  role: Role; isActive: boolean;
  joinedAt: string;                      // membership.createdAt
}
interface UserDetailDto extends UserDto { openTaskCount: number }  // assigned & status != DONE

interface ProjectDto {
  id: string; name: string; description: string | null;
  status: ProjectStatus;
  taskCount: number;
  createdBy: UserRef;
  createdAt: string; updatedAt: string;
}

interface TaskDto {
  id: string; title: string; description: string | null;
  status: TaskStatus; priority: TaskPriority;
  dueDate: string | null;                // "YYYY-MM-DD"
  project: { id: string; name: string };
  assignee: UserRef | null;
  createdBy: UserRef;
  createdAt: string; updatedAt: string;
}

interface CommentDto {
  id: string; taskId: string; body: string;
  author: UserRef;
  createdAt: string; updatedAt: string;
}

interface Paginated<T> {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}
```

> `passwordHash` must never appear in any response.

## 4. Endpoints

Legend — **Auth**: *Public* / *Any* (any authenticated member) / *ADMIN*.

| # | Method | Path | Auth | Summary |
|---|---|---|---|---|
| 1 | GET | `/health` | Public | Liveness check |
| 2 | POST | `/auth/register` | Public | Create user + organization |
| 3 | POST | `/auth/login` | Public | Log in |
| 4 | POST | `/auth/logout` | Any | Log out |
| 5 | GET | `/auth/me` | Any | Current user |
| 6 | GET | `/dashboard` | Any | Dashboard summary |
| 7 | GET | `/projects` | Any | List projects |
| 8 | POST | `/projects` | ADMIN | Create project |
| 9 | GET | `/projects/:id` | Any | Project details |
| 10 | PATCH | `/projects/:id` | ADMIN | Edit project |
| 11 | POST | `/projects/:id/archive` | ADMIN | Archive project |
| 12 | POST | `/projects/:id/unarchive` | ADMIN | Unarchive project |
| 13 | GET | `/projects/:projectId/tasks` | Any | List/filter/search tasks of a project |
| 14 | POST | `/projects/:projectId/tasks` | Any | Create task |
| 15 | GET | `/tasks/:id` | Any | Task details |
| 16 | PATCH | `/tasks/:id` | Any* | Edit task (*ADMIN or creator) |
| 17 | PATCH | `/tasks/:id/status` | Any* | Change status (*ADMIN, creator or assignee) |
| 18 | DELETE | `/tasks/:id` | Any* | Delete task (*ADMIN or creator) |
| 19 | GET | `/tasks/:taskId/comments` | Any | List comments |
| 20 | POST | `/tasks/:taskId/comments` | Any | Add comment |
| 21 | DELETE | `/comments/:id` | Any* | Delete comment (*ADMIN or author) |
| 22 | GET | `/users` | Any | List organization members |
| 23 | GET | `/users/:id` | Any | User details |
| 24 | POST | `/users` | ADMIN | Add member |
| 25 | PATCH | `/users/:id` | ADMIN | Change role / activate / deactivate |

---

### 4.1 Health

#### 1. `GET /health` — Public
`200` → `{ "status": "ok" }`

### 4.2 Auth

#### 2. `POST /auth/register` — Public
Request:
```json
{ "fullName": "Alice Admin", "email": "alice@acme.test", "password": "Password123", "organizationName": "Acme Corp" }
```
| Field | Rules |
|---|---|
| fullName | string, 2–100 |
| email | valid email, ≤ 255 (lowercased by the server) |
| password | string, 8–72 chars, ≥ 1 letter and ≥ 1 digit |
| organizationName | string, 2–100 |

Responses: `201` + `CurrentUserDto` + `Set-Cookie`; `400` validation; `409` email already registered.
Behaviour: one DB **transaction** creates user, organization and an `ADMIN` membership.

#### 3. `POST /auth/login` — Public
Request: `{ "email": "alice@acme.test", "password": "Password123" }`  
Responses: `200` + `CurrentUserDto` + `Set-Cookie`; `400` validation; `401` `"Invalid email or password"` (same message for unknown email and wrong password); `403` `"Account is deactivated"`.  
If the user has several memberships, the first (oldest) one is used in the MVP.

#### 4. `POST /auth/logout` — Any
`204`, `Set-Cookie` clears `teamdesk_token`.

#### 5. `GET /auth/me` — Any
`200` → `CurrentUserDto`. `401` if not logged in.

### 4.3 Dashboard

#### 6. `GET /dashboard` — Any
Only non-archived projects of the caller's organization are counted.
```json
{
  "totals": { "projects": 3, "tasks": 35, "openTasks": 24, "assignedToMe": 6 },
  "tasksByStatus": { "TODO": 10, "IN_PROGRESS": 8, "IN_REVIEW": 6, "DONE": 11 },
  "recentTasks": [ /* up to 5 TaskDto, ordered by updatedAt desc */ ]
}
```
`tasksByStatus` **always contains all four keys** (0 when none). `openTasks` = tasks whose status ≠ `DONE`. `assignedToMe` = open tasks (status ≠ `DONE`) assigned to the caller.

### 4.4 Projects

#### 7. `GET /projects`
Query: `status` = `ACTIVE` (default) \| `ARCHIVED` \| `ALL`, `q` (name contains, case-insensitive), `page`, `limit`.  
`200` → `Paginated<ProjectDto>` ordered by `createdAt` desc.

#### 8. `POST /projects` — ADMIN
Request: `{ "name": "Website Redesign", "description": "New marketing site" }`
| Field | Rules |
|---|---|
| name | required, 2–80 |
| description | optional, ≤ 500 (`null` allowed) |

`201` → `ProjectDto`; `400`; `403` for MEMBER; `409` `"A project with this name already exists"` (case-insensitive, per organization).

#### 9. `GET /projects/:id`
`200` → `ProjectDto`; `404`.

#### 10. `PATCH /projects/:id` — ADMIN
Request: any of `name`, `description` (same rules). `200` → `ProjectDto`; `404`; `409` duplicate name; `409` if project is archived (`"Project is archived"`).

#### 11. `POST /projects/:id/archive` — ADMIN
No body. `200` → `ProjectDto` with `status: "ARCHIVED"`. Archiving an already archived project is idempotent (`200`).

#### 12. `POST /projects/:id/unarchive` — ADMIN
No body. `200` → `ProjectDto` with `status: "ACTIVE"`.

### 4.5 Tasks

#### 13. `GET /projects/:projectId/tasks`
Query:

| Param | Type | Default | Notes |
|---|---|---|---|
| status | TaskStatus | – | exact match |
| priority | TaskPriority | – | exact match |
| assigneeId | UUID \| `unassigned` | – | filter by assignee, or tasks with none |
| q | string (≤ 100) | – | title contains, case-insensitive |
| sortBy | `createdAt` \| `updatedAt` \| `dueDate` \| `priority` | `updatedAt` | `dueDate` sorts nulls last; `priority` follows LOW < MEDIUM < HIGH < URGENT |
| order | `asc` \| `desc` | `desc` | |
| page, limit | – | 1, 10 | |

`200` → `Paginated<TaskDto>`; `404` project not found. Works for archived projects too (read-only).

#### 14. `POST /projects/:projectId/tasks`
```json
{
  "title": "Design homepage hero",
  "description": "Use the new brand colours",
  "status": "TODO",
  "priority": "HIGH",
  "dueDate": "2026-03-20",
  "assigneeId": "b4a1c7de-0f3e-4d6a-9d1a-2f4e8c1b7a90"
}
```
| Field | Rules |
|---|---|
| title | required, 2–120 |
| description | optional, ≤ 2000, nullable |
| status | optional, default `TODO` |
| priority | optional, default `MEDIUM` |
| dueDate | optional, `YYYY-MM-DD`, nullable |
| assigneeId | optional UUID, nullable |

`201` → `TaskDto` (`createdBy` = caller); `400`; `404` project; `409` project archived; `422` `"Assignee must be an active member of your organization"`.

#### 15. `GET /tasks/:id`
`200` → `TaskDto`; `404`.

#### 16. `PATCH /tasks/:id`
Body: any subset of the fields of #14 (all optional; `null` clears `description`, `dueDate`, `assigneeId`).  
`200` → `TaskDto`; `400`; `403` (MEMBER who is not the creator); `404`; `409` project archived; `422` bad assignee.  
An empty body `{}` is valid and changes nothing (returns the task).

#### 17. `PATCH /tasks/:id/status`
Request: `{ "status": "IN_PROGRESS" }`  
`200` → `TaskDto`; `400`; `403` (not ADMIN / creator / assignee); `404`; `409` project archived.

#### 18. `DELETE /tasks/:id`
`204`; `403` (MEMBER who is not the creator); `404`; `409` project archived. Comments are deleted with the task.

### 4.6 Comments

#### 19. `GET /tasks/:taskId/comments`
Query: `page`, `limit` (default **20**, max 50). Ordered by `createdAt` **asc**. `200` → `Paginated<CommentDto>`; `404` task.

#### 20. `POST /tasks/:taskId/comments`
Request: `{ "body": "Looks good, shipping tomorrow." }` — `body` required, 1–1000 chars after trimming.  
`201` → `CommentDto`; `400`; `404`; `409` project archived.

#### 21. `DELETE /comments/:id`
`204`; `403` (not author and not ADMIN); `404`; `409` project archived.

### 4.7 Users

#### 22. `GET /users`
Query: `q` (matches `fullName` or `email`, case-insensitive), `isActive` (`true`\|`false`, optional), `page`, `limit`.  
`200` → `Paginated<UserDto>` ordered by `fullName` asc. Only members of the caller's organization.

#### 23. `GET /users/:id`
`200` → `UserDetailDto`; `404` (unknown or not in caller's organization).

#### 24. `POST /users` — ADMIN
```json
{ "fullName": "Dev Patel", "email": "dev@acme.test", "password": "TempPass123", "role": "MEMBER" }
```
Rules as register (`role` required: `ADMIN`\|`MEMBER`).  
Behaviour: if no user with that email exists → create user + membership. If the user exists but is not in this organization → create only the membership (**the supplied password is ignored**). If already a member → `409`.  
`201` → `UserDto`; `400`; `403`; `409`.

#### 25. `PATCH /users/:id` — ADMIN
Request: any of `{ "role": "ADMIN" | "MEMBER", "isActive": boolean }`.  
`200` → `UserDto`; `400`; `403`; `404`; `409` `"You cannot change your own role or status"` / `"The organization must keep at least one active admin"`.

## 5. Contract change process

1. Need to change an endpoint? Open an issue labelled `api-change`, discuss with the mentor.
2. Update this file **and** `openapi.yaml` in the same PR as the code.
3. The frontend types (`frontend/src/features/*/types.ts`) are written by hand from this contract — if you change the contract, update them in the same PR or a linked PR.
