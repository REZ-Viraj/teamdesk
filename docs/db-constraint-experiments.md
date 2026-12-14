\# Database Constraint Experiments

\*\*Issue:\*\* #10 – Verify DB constraints and relationships against the ER diagram

\*\*Branch:\*\* `feature/10-verify-db-constraints`

\*\*Database:\*\* PostgreSQL 16

\*\*Schema:\*\* `public`

\## (a) Duplicate membership

\*\*Objective:\*\* Verify that a user cannot be added to the same organization more than once.

\*\*SQL executed:\*\*

```sql

BEGIN;



INSERT INTO organization\_members

&#x20;   (id, organization\_id, user\_id, role, created\_at, updated\_at)

VALUES

&#x20;   (

&#x20;       gen\_random\_uuid(),

&#x20;       'a847f954-6f25-4a47-94cd-4fd49356cc1b',

&#x20;       'ac9a0fd8-a197-4e85-96fb-242931860d9d',

&#x20;       'ADMIN',

&#x20;       NOW(),

&#x20;       NOW()

&#x20;   );



ROLLBACK;

```

\*\*Expected behaviour:\*\* PostgreSQL should reject the insert because the organization and user combination already exists.

\*\*Actual error (copied from psql):\*\*

```text

ERROR:  duplicate key value violates unique constraint "organization\_members\_organization\_id\_user\_id\_key"

DETAIL:  Key (organization\_id, user\_id)=(a847f954-6f25-4a47-94cd-4fd49356cc1b, ac9a0fd8-a197-4e85-96fb-242931860d9d) already exists.

```

\*\*Constraint:\*\* `organization\_members\_organization\_id\_user\_id\_key`

\*\*Explanation:\*\* This unique constraint prevents duplicate memberships for the same user within an organization.

\---

\## (b) Duplicate project name

\### (b1) Same project name in the same organization

\*\*Objective:\*\* Verify that two projects in the same organization cannot have the same name.

\*\*SQL executed:\*\*

```sql

BEGIN;



INSERT INTO projects

&#x20;   (id, organization\_id, name, status, created\_by\_id, created\_at, updated\_at)

VALUES

&#x20;   (

&#x20;       gen\_random\_uuid(),

&#x20;       'a847f954-6f25-4a47-94cd-4fd49356cc1b',

&#x20;       'Website Redesign',

&#x20;       'ACTIVE',

&#x20;       'ac9a0fd8-a197-4e85-96fb-242931860d9d',

&#x20;       NOW(),

&#x20;       NOW()

&#x20;   );



ROLLBACK;

```

\*\*Expected behaviour:\*\* PostgreSQL should reject the insert because the project name already exists in Acme Corp.

\*\*Actual error (copied from psql):\*\*

```text

ERROR:  duplicate key value violates unique constraint "projects\_organization\_id\_name\_key"

DETAIL:  Key (organization\_id, name)=(a847f954-6f25-4a47-94cd-4fd49356cc1b, Website Redesign) already exists.

```

\*\*Constraint:\*\* `projects\_organization\_id\_name\_key`

\*\*Explanation:\*\* This constraint ensures that project names are unique within an organization.

\### (b2) Same project name in a different organization

\*\*Objective:\*\* Verify that the same project name is allowed in another organization.

\*\*SQL executed:\*\*

```sql

BEGIN;



INSERT INTO projects

&#x20;   (id, organization\_id, name, status, created\_by\_id, created\_at, updated\_at)

VALUES

&#x20;   (

&#x20;       gen\_random\_uuid(),

&#x20;       '4ebb6670-a5d8-4e6f-bce1-6fc7c8d93bd1',

&#x20;       'Website Redesign',

&#x20;       'ACTIVE',

&#x20;       'ac9a0fd8-a197-4e85-96fb-242931860d9d',

&#x20;       NOW(),

&#x20;       NOW()

&#x20;   )

RETURNING id, name, organization\_id;



ROLLBACK;

```

\*\*Expected behaviour:\*\* The insert should succeed because Globex Inc is a different organization.

\*\*Actual output:\*\*

```text

BEGIN

&#x20;                 id                  |       name       |           organization\_id

\--------------------------------------+------------------+--------------------------------------

&#x20;b143ce8e-5e7a-471b-abbb-158c2af66b5a | Website Redesign | 4ebb6670-a5d8-4e6f-bce1-6fc7c8d93bd1

(1 row)

INSERT 0 1

ROLLBACK

```

\*\*Constraint:\*\* `projects\_organization\_id\_name\_key`

\*\*Explanation:\*\* The composite unique constraint allows different organizations to use the same project name while preventing duplicates within one organization.

\---

\## (c) Missing parent record

\*\*Objective:\*\* Verify that a task cannot reference a project that does not exist.

\*\*SQL executed:\*\*

```sql

BEGIN;



INSERT INTO tasks

&#x20;   (id, project\_id, title, status, priority, created\_by\_id, created\_at, updated\_at)

VALUES

&#x20;   (

&#x20;       gen\_random\_uuid(),

&#x20;       '00000000-0000-0000-0000-000000000999',

&#x20;       'Foreign Key Test Task',

&#x20;       'TODO',

&#x20;       'MEDIUM',

&#x20;       'ac9a0fd8-a197-4e85-96fb-242931860d9d',

&#x20;       NOW(),

&#x20;       NOW()

&#x20;   );



ROLLBACK;

```

\*\*Expected behaviour:\*\* PostgreSQL should reject the insert because the specified project ID does not exist.

\*\*Actual error (copied from psql):\*\*

```text

ERROR:  insert or update on table "tasks" violates foreign key constraint "tasks\_project\_id\_fkey"

DETAIL:  Key (project\_id)=(00000000-0000-0000-0000-000000000999) is not present in table "projects".

```

\*\*Constraint:\*\* `tasks\_project\_id\_fkey`

\*\*Explanation:\*\* This foreign key ensures that every task belongs to an existing project and prevents orphan task records.

\---

\## (d) Cascade delete

\*\*Objective:\*\* Verify that deleting a project automatically deletes its associated tasks and comments.

\*\*Project tested:\*\* Website Redesign

\*\*Project ID:\*\* `7036e031-5e73-4de1-8da2-0ec4bb0275f4`

\*\*SQL executed:\*\*

```sql

BEGIN;



SELECT

&#x20;   'BEFORE' AS stage,

&#x20;   (SELECT COUNT(\*) FROM tasks

&#x20;    WHERE project\_id = '7036e031-5e73-4de1-8da2-0ec4bb0275f4') AS tasks,

&#x20;   (SELECT COUNT(\*) FROM comments c

&#x20;    JOIN tasks t ON c.task\_id = t.id

&#x20;    WHERE t.project\_id = '7036e031-5e73-4de1-8da2-0ec4bb0275f4') AS comments;



DELETE FROM projects

WHERE id = '7036e031-5e73-4de1-8da2-0ec4bb0275f4';



SELECT

&#x20;   'AFTER' AS stage,

&#x20;   (SELECT COUNT(\*) FROM tasks

&#x20;    WHERE project\_id = '7036e031-5e73-4de1-8da2-0ec4bb0275f4') AS tasks,

&#x20;   (SELECT COUNT(\*) FROM comments c

&#x20;    JOIN tasks t ON c.task\_id = t.id

&#x20;    WHERE t.project\_id = '7036e031-5e73-4de1-8da2-0ec4bb0275f4') AS comments;



ROLLBACK;

```

\*\*Expected behaviour:\*\* Deleting the project should cascade to its tasks, and deleting those tasks should cascade to their comments.

\*\*Actual output:\*\*

```text

BEGIN

&#x20;stage  | tasks | comments

\--------+-------+----------

&#x20;BEFORE |    12 |        5

(1 row)



DELETE 1

&#x20;stage | tasks | comments

\-------+-------+----------

&#x20;AFTER |     0 |        0

(1 row)



ROLLBACK

```

\*\*Constraints:\*\*

\- `tasks\_project\_id\_fkey` – `ON DELETE CASCADE`

\- `comments\_task\_id\_fkey` – `ON DELETE CASCADE`

\*\*Explanation:\*\* Cascade deletion prevents orphaned tasks and comments when a project is deleted.

\*\*Result:\*\* One project, 12 tasks and 5 comments were temporarily deleted. The transaction was rolled back, restoring the records.

\---

\## (e) Restrict deletion of a referenced user

\*\*Objective:\*\* Verify that a user who is referenced by other records cannot be deleted.

\*\*User tested:\*\* Alice Admin

\*\*User ID:\*\* `ac9a0fd8-a197-4e85-96fb-242931860d9d`

Before attempting deletion, the following references to Alice were found:

| Relationship | Count |

|---|---:|

| Projects created | 4 |

| Tasks created | 35 |

| Tasks assigned | 2 |

| Comments authored | 3 |

| Organization memberships | 1 |

\*\*SQL executed:\*\*

```sql

BEGIN;



DELETE FROM users

WHERE id = 'ac9a0fd8-a197-4e85-96fb-242931860d9d';



ROLLBACK;

```

\*\*Expected behaviour:\*\* PostgreSQL should reject the deletion because Alice is referenced by existing records through restrictive foreign keys.

\*\*Actual error (copied from psql):\*\*

```text

ERROR:  update or delete on table "users" violates foreign key constraint "organization\_members\_user\_id\_fkey" on table "organization\_members"

DETAIL:  Key (id)=(ac9a0fd8-a197-4e85-96fb-242931860d9d) is still referenced from table "organization\_members".

```

\*\*Constraint:\*\* `organization\_members\_user\_id\_fkey`

\*\*Blocking table:\*\* `organization\_members`

\*\*Explanation:\*\* The RESTRICT relationship prevents deletion of a user who is still a member of an organization, preserving referential integrity.

\*\*Result:\*\* PostgreSQL rejected the deletion. The failed transaction was explicitly rolled back.

\---

\## Comparison with the ER diagram

The database schema was inspected using `\\d users`, `\\d organizations`, `\\d organization\_members`, `\\d projects`, `\\d tasks`, `\\d comments`, and `\\dt`.

The six application tables in the database match the entities shown in section 1 of `docs/03-database-design.md`.

\### 1. Tables and columns checked

| Table | Columns checked | Primary key |

|---|---|---|

| `users` | id, email, password\_hash, full\_name, is\_active, created\_at, updated\_at | id |

| `organizations` | id, name, created\_at, updated\_at | id |

| `organization\_members` | id, organization\_id, user\_id, role, created\_at, updated\_at | id |

| `projects` | id, organization\_id, name, description, status, created\_by\_id, created\_at, updated\_at | id |

| `tasks` | id, project\_id, title, description, status, priority, due\_date, assignee\_id, created\_by\_id, created\_at, updated\_at | id |

| `comments` | id, task\_id, author\_id, body, created\_at, updated\_at | id |

\### 2. Unique constraints and indexes checked

| Table | Constraint / index | Purpose |

|---|---|---|

| `users` | `users\_email\_key` | Unique email |

| `organization\_members` | `organization\_members\_organization\_id\_user\_id\_key` | Unique organization-user membership |

| `organization\_members` | `organization\_members\_user\_id\_idx` | Index on user\_id |

| `projects` | `projects\_organization\_id\_name\_key` | Unique project name within an organization |

| `projects` | `projects\_organization\_id\_status\_idx` | Index on organization\_id and status |

| `tasks` | `tasks\_project\_id\_status\_idx` | Index on project\_id and status |

| `tasks` | `tasks\_project\_id\_priority\_idx` | Index on project\_id and priority |

| `tasks` | `tasks\_project\_id\_updated\_at\_idx` | Index on project\_id and updated\_at |

| `tasks` | `tasks\_assignee\_id\_idx` | Index on assignee\_id |

| `comments` | `comments\_task\_id\_created\_at\_idx` | Index on task\_id and created\_at |

\### 3. Relationships and delete behaviour checked

| Relationship | Foreign key constraint | Delete behaviour |

|---|---|---|

| Organization members → Organizations | `organization\_members\_organization\_id\_fkey` | CASCADE |

| Organization members → Users | `organization\_members\_user\_id\_fkey` | RESTRICT |

| Projects → Organizations | `projects\_organization\_id\_fkey` | CASCADE |

| Projects → Users (creator) | `projects\_created\_by\_id\_fkey` | RESTRICT |

| Tasks → Projects | `tasks\_project\_id\_fkey` | CASCADE |

| Tasks → Users (creator) | `tasks\_created\_by\_id\_fkey` | RESTRICT |

| Tasks → Users (assignee) | `tasks\_assignee\_id\_fkey` | SET NULL |

| Comments → Tasks | `comments\_task\_id\_fkey` | CASCADE |

| Comments → Users (author) | `comments\_author\_id\_fkey` | RESTRICT |

\### 4. Intentional implementation differences

\- \*\*UUID defaults:\*\* The ER diagram describes UUID primary keys. Prisma's `@default(uuid())` generates UUIDs in the Prisma client, so the database columns do not show a PostgreSQL default. Raw SQL inserts therefore supplied `gen\_random\_uuid()` explicitly.

\- \*\*Updated timestamps:\*\* Prisma's `@updatedAt` is handled by the Prisma client. The inspected `updated\_at` columns are NOT NULL but do not show a database default, so raw SQL inserts supplied `NOW()`.

\- \*\*Column lengths:\*\* String fields are represented using PostgreSQL `VARCHAR` with explicit lengths, such as `users.email VARCHAR(255)`, rather than a generic string type in the ER diagram.

\- \*\*Enum types:\*\* The ER diagram describes enum values conceptually, while PostgreSQL stores them as database enum types.

These differences reflect implementation details between Prisma/PostgreSQL and the conceptual ER diagram. No schema changes were made during this exercise.

\### 5. Final verification

\- All six application tables were present.

\- Primary keys, unique constraints, indexes, foreign keys and delete behaviours were inspected.

\- Duplicate membership and duplicate project name in the same organization were rejected.

\- The same project name was accepted in a different organization.

\- A task referencing a nonexistent project was rejected.

\- Project deletion cascaded to tasks and comments.

\- User deletion was blocked by the membership foreign key.

\- Destructive experiments were rolled back.

\- Seed data was restored by running `npx prisma db seed`.

\- No schema, migration, application code or seed files were modified as part of this exercise.

\*\*Conclusion:\*\* The observed constraints and relationships behaved as expected in the tested scenarios and provide database-level protection for referential integrity and organization-scoped uniqueness.
