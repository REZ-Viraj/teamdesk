---
id: 11
title: "docs(db): SQL practice queries"
day: 3
priority: P2
type: learning
labels: [P2, learning, day-3]
milestone: "Week 2 – Frontend and Integration"
assignee: B
reviewer: A
hours: 2
depends_on: [9]
stories: []
branch: feature/11-sql-practice-queries
pr_title: "docs(db): SQL practice queries"
---

## Description
Prisma writes SQL for you, but you can only judge (and debug) what it writes if you can read and write SQL yourself. This issue is a guided workout with the seeded database: eight questions in [03 Database design, section 9](../docs/03-database-design.md#9-sql-practice-issue-11), each answered with a SQL query. You will also express the first three with **Prisma Client** (the TypeScript API for the same database) and compare how an **index** changes a query plan with `EXPLAIN ANALYZE`.
This issue is **P2 and optional**: start it only when the P0 and P1 work is done and the mentor agrees.

## Business context
Being comfortable with SQL helps you understand what Prisma generates and answer questions such as "why is this list slow?". This is a learning exercise that does not change the app, so it is the first thing to drop if time is short.

## Technical requirements
1. Create `backend/prisma/queries/practice.sql` containing the **8 queries** from doc 03 section 9. Above each query put a comment with the question (copied from the doc), the tables it uses and the main SQL concept it shows (join, `GROUP BY`, `HAVING`, `LEFT JOIN ... IS NULL`, `NULLS LAST`, ...).
2. Run the file against the seeded database (`psql -f` or your GUI). Paste a short **result snippet** (first rows) for each query into the PR description.
3. Queries 1, 2 and 3 must **also** be written with Prisma Client. Choose one:
   - a throwaway script that you do **not** commit, or
   - `backend/prisma/queries/practice.ts` with exported functions that **return** their results (no `console.log`; use the Nest `Logger` or return values and call them from a scratch file you do not commit).
   In the PR, say which rows or counts match between SQL and Prisma.
4. **Query 8 (`EXPLAIN ANALYZE`):** in a **throw-away database** (for example create `teamdesk_scratch` in the container, never your real dev database), run the query once with the `(project_id, status)` index and once after dropping it. The seed has too few rows for the planner to care, so first insert many rows with `generate_series` into the scratch database. Write **two sentences** in the PR describing the difference (plan type and timing).
5. Keep queries readable: one clause per line, explicit `JOIN ... ON`, table aliases with meaningful names, no `SELECT *` in the final versions.

## References
- [03 Database design, section 9: the eight queries](../docs/03-database-design.md#9-sql-practice-issue-11)
- [03 Database design, section 3.5: tasks and their indexes](../docs/03-database-design.md#35-tasks)
- [03 Database design, section 8: what the seed contains](../docs/03-database-design.md#8-seed-data-specification-issue-09)

## Implementation hints
- Read a query in this order, not top to bottom: `FROM` / `JOIN` (which rows?), `WHERE` (filter rows), `GROUP BY` (make groups), `HAVING` (filter groups), `SELECT` (pick columns), `ORDER BY`.
- An `INNER JOIN` drops rows without a match; a `LEFT JOIN` keeps every row of the left table. Query 6 and the "users with zero tasks" part of query 7 depend on that difference.
- Table names are plural and snake_case (`organization_members`, `tasks`), and column names too (`created_by_id`). Prisma enums are stored as PostgreSQL enums; compare with `'DONE'`.
- `EXPLAIN ANALYZE` actually runs the query and shows the real timing. Look for `Seq Scan` (reads the whole table) versus `Index Scan` / `Bitmap Index Scan`. Very small tables may use a sequential scan even with an index; that is why you add many rows.
- Prisma equivalents: `findMany` with `where`, `groupBy` for counts, `orderBy` with `{ sort: 'asc', nulls: 'last' }`. Check the Prisma docs for the exact option names.

## Acceptance criteria
- [ ] `backend/prisma/queries/practice.sql` contains all 8 queries, each preceded by a comment with the question and concept, and the whole file runs from top to bottom against the seeded database without any error.
- [ ] Query 1 returns exactly the 4 Acme members with their roles (Alice is `ADMIN`).
- [ ] Query 2 returns one row per status that exists in "Website Redesign"; the counts add up to the total number of tasks in that project (check with a separate `count(*)`).
- [ ] Query 3 returns only tasks assigned to `mike@acme.test` whose status is not `DONE`, ordered by due date with tasks that have **no** due date at the end (`NULLS LAST`).
- [ ] Query 4 returns only tasks with `due_date < current_date` and status not `DONE`, with the project name and the assignee name; unassigned overdue tasks are still listed (assignee name empty).
- [ ] Query 5 lists only tasks with more than one comment (`HAVING`), query 6 uses `LEFT JOIN ... WHERE t.id IS NULL`, query 7 shows one row per user with "created" and "assigned" counts (users with zero still appear).
- [ ] If your seed returns no row for query 6, the PR explains why and shows the query still works (for example by running it after temporarily adding an empty project inside a rolled-back transaction).
- [ ] Prisma Client versions of queries 1, 2, 3 return the same rows or counts as the SQL; any committed TypeScript has no `any` and no `console.log`.
- [ ] The PR contains result snippets for all 8 queries and the two-sentence `EXPLAIN ANALYZE` comparison for query 8 (with and without index, on a scratch database).
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #11`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `backend/prisma/queries/practice.sql` with the 8 commented queries.
- Optionally create `backend/prisma/queries/practice.ts` (the Prisma Client versions of queries 1 to 3, returning values, no logging).
- Keep the scratch database (`teamdesk_scratch`) and its `generate_series` data out of the repository.
- Modify nothing else: the PR only adds files under `backend/prisma/queries/`.

Do not touch: `backend/prisma/schema.prisma`, `backend/prisma/migrations/` (#7, #8), `backend/prisma/seed.ts` (#9), anything in `backend/src/`.

## Out of scope
- Changing the schema, adding indexes to the real migrations or editing the seed.
- Using these queries in the application code (they are exercises).
- Performance tuning beyond the one `EXPLAIN ANALYZE` comparison.
