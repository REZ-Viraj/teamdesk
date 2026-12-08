# 03 – Database Design (PostgreSQL + Prisma)

> Interns: you write `schema.prisma` and the migrations yourselves (issues #07, #08). The Prisma block in §6 is a **reference** to check your work against — try to model it from §3–§5 first, then compare.

## 1. ER diagram

```mermaid
erDiagram
    USERS ||--o{ ORGANIZATION_MEMBERS : "has memberships"
    ORGANIZATIONS ||--o{ ORGANIZATION_MEMBERS : "has members"
    ORGANIZATIONS ||--o{ PROJECTS : "owns"
    USERS ||--o{ PROJECTS : "creates"
    PROJECTS ||--o{ TASKS : "contains"
    USERS ||--o{ TASKS : "creates"
    USERS |o--o{ TASKS : "is assigned"
    TASKS ||--o{ COMMENTS : "has"
    USERS ||--o{ COMMENTS : "writes"

    USERS {
        uuid id PK
        string email UK "lowercase"
        string password_hash
        string full_name
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }
    ORGANIZATIONS {
        uuid id PK
        string name
        timestamptz created_at
        timestamptz updated_at
    }
    ORGANIZATION_MEMBERS {
        uuid id PK
        uuid organization_id FK
        uuid user_id FK
        enum role "ADMIN | MEMBER"
        timestamptz created_at
        timestamptz updated_at
    }
    PROJECTS {
        uuid id PK
        uuid organization_id FK
        string name
        string description
        enum status "ACTIVE | ARCHIVED"
        uuid created_by_id FK
        timestamptz created_at
        timestamptz updated_at
    }
    TASKS {
        uuid id PK
        uuid project_id FK
        string title
        text description
        enum status "TODO | IN_PROGRESS | IN_REVIEW | DONE"
        enum priority "LOW | MEDIUM | HIGH | URGENT"
        date due_date
        uuid assignee_id FK "nullable"
        uuid created_by_id FK
        timestamptz created_at
        timestamptz updated_at
    }
    COMMENTS {
        uuid id PK
        uuid task_id FK
        uuid author_id FK
        text body
        timestamptz created_at
        timestamptz updated_at
    }
```

A hand-drawn SVG version is embedded in the HTML viewer (`docs/viewer/index.html`).

**How to read it:** `||--o{` = "one to many" (exactly one parent, zero or more children). `|o--o{` on `assigned` means a task may have **zero or one** assignee.

## 2. Naming and general conventions

| Rule | Value |
|---|---|
| Table names | `snake_case`, **plural** (`organization_members`) |
| Column names | `snake_case` in DB; `camelCase` in Prisma (use `@map`) |
| Primary keys | `uuid`, default `gen_random_uuid()` (Prisma `@default(uuid())`) |
| Timestamps | Every table has `created_at` (default now) and `updated_at` (auto-updated, Prisma `@updatedAt`), type `timestamptz` |
| Foreign keys | `<singular>_id` |
| Enums | PostgreSQL enums created by Prisma, values `UPPER_SNAKE_CASE` |
| Soft vs hard delete | Users are **deactivated** (`is_active=false`), never deleted. Projects are **archived**. Tasks and comments are hard-deleted. |

## 3. Tables

### 3.1 `users`
Global identity. **Not** tied to one organization (that is what memberships are for).

| Column | Type | Null | Notes |
|---|---|---|---|
| id | uuid | NO | PK |
| email | varchar(255) | NO | **Unique**. Service lowercases + trims before saving, so a plain unique index is enough |
| password_hash | varchar(255) | NO | bcrypt hash. Never selected in API responses |
| full_name | varchar(100) | NO | |
| is_active | boolean | NO | default `true` |
| created_at / updated_at | timestamptz | NO | |

### 3.2 `organizations`

| Column | Type | Null | Notes |
|---|---|---|---|
| id | uuid | NO | PK |
| name | varchar(100) | NO | |
| created_at / updated_at | timestamptz | NO | |

### 3.3 `organization_members` (junction table: users ↔ organizations)
Resolves the **many-to-many** between users and organizations **and** stores the extra attribute `role`.

| Column | Type | Null | Notes |
|---|---|---|---|
| id | uuid | NO | PK (a surrogate key keeps the table easy to reference from other tables later) |
| organization_id | uuid | NO | FK → organizations.id, `ON DELETE CASCADE` |
| user_id | uuid | NO | FK → users.id, `ON DELETE RESTRICT` |
| role | enum `Role` | NO | `ADMIN` \| `MEMBER`, default `MEMBER` |
| created_at / updated_at | timestamptz | NO | |

Constraints / indexes:
- **UNIQUE (organization_id, user_id)** — a user can be in an organization only once.
- INDEX (user_id) — "which organizations is this user in?" (login, `/auth/me`). The unique index already serves lookups starting with `organization_id`.

### 3.4 `projects`

| Column | Type | Null | Notes |
|---|---|---|---|
| id | uuid | NO | PK |
| organization_id | uuid | NO | FK → organizations.id, `ON DELETE CASCADE` |
| name | varchar(80) | NO | |
| description | varchar(500) | YES | |
| status | enum `ProjectStatus` | NO | `ACTIVE` \| `ARCHIVED`, default `ACTIVE` |
| created_by_id | uuid | NO | FK → users.id, `ON DELETE RESTRICT` |
| created_at / updated_at | timestamptz | NO | |

Constraints / indexes:
- **UNIQUE (organization_id, name)** — no two projects with the same name in one organization. The service checks case-insensitively (`mode: 'insensitive'`); the DB constraint is the safety net against race conditions.
- INDEX (organization_id, status) — project list is always "my org, filtered by status".

### 3.5 `tasks`

| Column | Type | Null | Notes |
|---|---|---|---|
| id | uuid | NO | PK |
| project_id | uuid | NO | FK → projects.id, `ON DELETE CASCADE` |
| title | varchar(120) | NO | |
| description | text | YES | max 2000 enforced by DTO |
| status | enum `TaskStatus` | NO | `TODO`, `IN_PROGRESS`, `IN_REVIEW`, `DONE`; default `TODO` |
| priority | enum `TaskPriority` | NO | `LOW`, `MEDIUM`, `HIGH`, `URGENT`; default `MEDIUM` |
| due_date | date | YES | calendar date, no time (`@db.Date`) |
| assignee_id | uuid | YES | FK → users.id, `ON DELETE SET NULL` |
| created_by_id | uuid | NO | FK → users.id, `ON DELETE RESTRICT` |
| created_at / updated_at | timestamptz | NO | |

Indexes (each one exists for a real query — see §7):
- INDEX (project_id, status) — task list filtered by status, and the dashboard grouping.
- INDEX (project_id, priority)
- INDEX (project_id, updated_at DESC) — default sort of the list.
- INDEX (assignee_id) — "tasks assigned to me", user detail counts.
- *(optional, advanced)* `pg_trgm` GIN index on `title` for fast `ILIKE '%text%'` search. Not needed at MVP data sizes.

### 3.6 `comments`

| Column | Type | Null | Notes |
|---|---|---|---|
| id | uuid | NO | PK |
| task_id | uuid | NO | FK → tasks.id, `ON DELETE CASCADE` |
| author_id | uuid | NO | FK → users.id, `ON DELETE RESTRICT` |
| body | text | NO | 1–1000 chars enforced by DTO |
| created_at / updated_at | timestamptz | NO | |

Indexes: INDEX (task_id, created_at) — comment list for a task in chronological order.

## 4. Relationships summary

| Relationship | Type | Implemented by |
|---|---|---|
| user ↔ organization | many-to-many with attribute (`role`) | `organization_members` junction |
| organization → projects | one-to-many | `projects.organization_id` |
| project → tasks | one-to-many | `tasks.project_id` |
| task → comments | one-to-many | `comments.task_id` |
| user → tasks (assignee) | one-to-many, optional | `tasks.assignee_id` |
| user → tasks / projects / comments (author) | one-to-many | `*.created_by_id`, `comments.author_id` |

## 5. Delete behaviour (referential actions)

| Parent deleted | Child | Action | Why |
|---|---|---|---|
| organization | memberships, projects | CASCADE | Org data has no meaning without the org (we never delete orgs in the MVP) |
| project | tasks | CASCADE | Tasks belong to exactly one project |
| task | comments | CASCADE | Comments belong to exactly one task |
| user (assignee) | tasks.assignee_id | SET NULL | Task stays, becomes unassigned |
| user (creator/author) | projects/tasks/comments | RESTRICT | Preserve history — and since users are only deactivated, this never triggers in practice |

## 6. Prisma schema reference

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  ADMIN
  MEMBER
}

enum ProjectStatus {
  ACTIVE
  ARCHIVED
}

enum TaskStatus {
  TODO
  IN_PROGRESS
  IN_REVIEW
  DONE
}

enum TaskPriority {
  LOW
  MEDIUM
  HIGH
  URGENT
}

model User {
  id           String   @id @default(uuid()) @db.Uuid
  email        String   @unique @db.VarChar(255)
  passwordHash String   @map("password_hash") @db.VarChar(255)
  fullName     String   @map("full_name") @db.VarChar(100)
  isActive     Boolean  @default(true) @map("is_active")
  createdAt    DateTime @default(now()) @map("created_at") @db.Timestamptz
  updatedAt    DateTime @updatedAt @map("updated_at") @db.Timestamptz

  memberships     OrganizationMember[]
  createdProjects Project[]            @relation("ProjectCreator")
  createdTasks    Task[]               @relation("TaskCreator")
  assignedTasks   Task[]               @relation("TaskAssignee")
  comments        Comment[]

  @@map("users")
}

model Organization {
  id        String   @id @default(uuid()) @db.Uuid
  name      String   @db.VarChar(100)
  createdAt DateTime @default(now()) @map("created_at") @db.Timestamptz
  updatedAt DateTime @updatedAt @map("updated_at") @db.Timestamptz

  members  OrganizationMember[]
  projects Project[]

  @@map("organizations")
}

model OrganizationMember {
  id             String   @id @default(uuid()) @db.Uuid
  organizationId String   @map("organization_id") @db.Uuid
  userId         String   @map("user_id") @db.Uuid
  role           Role     @default(MEMBER)
  createdAt      DateTime @default(now()) @map("created_at") @db.Timestamptz
  updatedAt      DateTime @updatedAt @map("updated_at") @db.Timestamptz

  organization Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  user         User         @relation(fields: [userId], references: [id], onDelete: Restrict)

  @@unique([organizationId, userId])
  @@index([userId])
  @@map("organization_members")
}

model Project {
  id             String        @id @default(uuid()) @db.Uuid
  organizationId String        @map("organization_id") @db.Uuid
  name           String        @db.VarChar(80)
  description    String?       @db.VarChar(500)
  status         ProjectStatus @default(ACTIVE)
  createdById    String        @map("created_by_id") @db.Uuid
  createdAt      DateTime      @default(now()) @map("created_at") @db.Timestamptz
  updatedAt      DateTime      @updatedAt @map("updated_at") @db.Timestamptz

  organization Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  createdBy    User         @relation("ProjectCreator", fields: [createdById], references: [id], onDelete: Restrict)
  tasks        Task[]

  @@unique([organizationId, name])
  @@index([organizationId, status])
  @@map("projects")
}

model Task {
  id          String       @id @default(uuid()) @db.Uuid
  projectId   String       @map("project_id") @db.Uuid
  title       String       @db.VarChar(120)
  description String?      @db.Text
  status      TaskStatus   @default(TODO)
  priority    TaskPriority @default(MEDIUM)
  dueDate     DateTime?    @map("due_date") @db.Date
  assigneeId  String?      @map("assignee_id") @db.Uuid
  createdById String       @map("created_by_id") @db.Uuid
  createdAt   DateTime     @default(now()) @map("created_at") @db.Timestamptz
  updatedAt   DateTime     @updatedAt @map("updated_at") @db.Timestamptz

  project   Project   @relation(fields: [projectId], references: [id], onDelete: Cascade)
  assignee  User?     @relation("TaskAssignee", fields: [assigneeId], references: [id], onDelete: SetNull)
  createdBy User      @relation("TaskCreator", fields: [createdById], references: [id], onDelete: Restrict)
  comments  Comment[]

  @@index([projectId, status])
  @@index([projectId, priority])
  @@index([projectId, updatedAt(sort: Desc)])
  @@index([assigneeId])
  @@map("tasks")
}

model Comment {
  id        String   @id @default(uuid()) @db.Uuid
  taskId    String   @map("task_id") @db.Uuid
  authorId  String   @map("author_id") @db.Uuid
  body      String   @db.Text
  createdAt DateTime @default(now()) @map("created_at") @db.Timestamptz
  updatedAt DateTime @updatedAt @map("updated_at") @db.Timestamptz

  task   Task @relation(fields: [taskId], references: [id], onDelete: Cascade)
  author User @relation(fields: [authorId], references: [id], onDelete: Restrict)

  @@index([taskId, createdAt])
  @@map("comments")
}
```

## 7. Design decisions (and why)

1. **Why a separate `organization_members` table instead of `users.organization_id` + `users.role`?**  
   The brief requires multiple organizations. A user (e.g. a freelancer) may belong to several, with a *different role in each*. The role is a property of the **relationship**, so it lives on the junction table. The cost: one extra join when loading "the user's organization". The MVP hides this by using the user's first/only membership.

2. **Why UUIDs, not auto-increment integers?** IDs in URLs cannot be guessed or enumerated, and IDs can be generated before inserting. Cost: slightly bigger indexes. Fine at our size.

3. **Why no `organization_id` on `tasks` and `comments`?** The organization is reachable through `task → project → organization`. Duplicating it would risk the two values disagreeing. Trade-off: every task/comment query must be scoped through the project:
   ```ts
   prisma.task.findFirst({ where: { id, project: { organizationId } } })
   ```
   This is **the most important query pattern in the backend** — all tenant-isolation bugs come from forgetting it. (A real product might denormalize for speed; we choose correctness and simplicity.)

4. **Why enums in the DB?** The set of statuses/priorities is small and stable; the database rejects invalid values, and Prisma generates TypeScript types from them. If statuses must become configurable per project, we would move to a lookup table — not needed for the MVP.

5. **Why archive instead of delete projects?** Deleting a project would cascade-delete all tasks and comments (data loss). Archiving is reversible.

6. **Why `ON DELETE RESTRICT` for creators/authors but `SET NULL` for assignees?** A task with no assignee is a valid state; a task with no creator is not (history would be lost).

7. **Why `due_date` as `date`?** A due date is a calendar day, not an instant. Using `timestamptz` causes "off-by-one-day" bugs across time zones. API sends/receives `YYYY-MM-DD`.

8. **Email uniqueness:** emails are lowercased and trimmed in the service, so the plain unique index behaves case-insensitively. (Alternative: `citext` extension — mention as a discussion topic.)

9. **Pagination:** offset pagination (`skip`/`take`) with a `count()` — simple and fits our UI with page numbers. Cursor pagination is better for huge/infinite lists; discuss, don't build.

10. **Search:** `title ILIKE '%q%'` via Prisma `contains` + `mode: 'insensitive'`. Good enough for thousands of rows.

## 8. Seed data specification (issue #09)

The seed script must be **idempotent** (running it twice does not duplicate or crash — start by clearing tables in the right order, or use `upsert`) and must **not** be run in production.

| Entity | Data |
|---|---|
| Organization **Acme Corp** | 1 org |
| Users in Acme | `admin@acme.test` (ADMIN, "Alice Admin"), `mike@acme.test` (MEMBER, "Mike Member"), `sara@acme.test` (MEMBER, "Sara Singh"), `dev@acme.test` (MEMBER, "Dev Patel"). Password for all: `Password123` (documented in README as **dev only**; hash it in the seed) |
| Organization **Globex Inc** | 1 org with user `bob@globex.test` (ADMIN, "Bob Boss") — used to **test tenant isolation** |
| Projects in Acme | "Website Redesign" (ACTIVE), "Mobile App" (ACTIVE), "Internal Tools" (ACTIVE), "Legacy Migration" (ARCHIVED) |
| Projects in Globex | "Globex Launch" (ACTIVE) |
| Tasks | ≈ 35 in Acme (spread over projects, **all 4 statuses and all 4 priorities**, some unassigned, some with due dates in the past/today/future, at least 12 in "Website Redesign" so pagination at `limit=10` has 2 pages), 3 in Globex |
| Comments | ≈ 15, on varied tasks, from different authors |

## 9. SQL practice (issue #11)

Run these in `psql` / Prisma Studio SQL / pgAdmin against the seeded database and paste results in the PR. Then express each in Prisma Client.

1. List all members of "Acme Corp" with their roles.
2. Count tasks per status for the project "Website Redesign".
3. Tasks assigned to `mike@acme.test` that are not `DONE`, ordered by due date (nulls last).
4. Tasks that are overdue (`due_date < current_date` and status ≠ `DONE`), with project name and assignee name.
5. Number of comments per task, only tasks with more than 1 comment.
6. Projects with **no** tasks (`LEFT JOIN … WHERE t.id IS NULL`).
7. For each user: how many tasks they created vs. are assigned.
8. Using `EXPLAIN ANALYZE`, compare the plan for `SELECT … FROM tasks WHERE project_id = … AND status = 'TODO'` **with** and **without** the `(project_id, status)` index (drop it in a throw-away DB). Describe the difference in two sentences.

## 10. Migrations workflow

```bash
# after editing schema.prisma
npx prisma migrate dev --name <describe_the_change>   # creates + applies a migration, regenerates client
npx prisma migrate reset                               # DEV ONLY: drop DB, re-apply all, run seed
npx prisma studio                                      # browse data
```
Rules:
- **Never edit a migration that is already merged to `develop`** — create a new one.
- One logical change per migration; name it clearly (`add_tasks_table`, `add_task_priority_index`).
- Commit the generated `prisma/migrations/` folder.
