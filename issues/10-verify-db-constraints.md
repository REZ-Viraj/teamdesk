---
id: 10
title: "docs(db): verify constraints and relationships against the ER diagram"
day: 2
priority: P1
type: learning
labels: [P1, learning, day-2, good-first-issue]
milestone: "Week 1 – Backend and Architecture"
assignee: B
reviewer: A
hours: 2
depends_on: [8]
stories: []
branch: feature/10-verify-db-constraints
pr_title: "docs(db): verify constraints and relationships against the ER diagram"
---

## Description
Constraints (unique keys, foreign keys, delete rules) are the database's own safety belts: even if the application has a bug, the database refuses bad data. In this exercise you **try to break the database on purpose** with SQL and write down exactly what it says. You will also check whether the tables Prisma created really match the ER diagram (**entity-relationship diagram**, a picture of tables and how they connect) in [03 Database design, section 1](../docs/03-database-design.md#1-er-diagram).

## Business context
The database is the last line of defence: even when application code has a bug, constraints refuse bad data. Seeing the real error messages once means you will recognise them when they show up in API logs and know which rule caused them.

## Technical requirements
Work in `psql` or a GUI against your local database (after `npx prisma migrate reset`, so the seed data exists). Create the file `docs/db-constraint-experiments.md` with one section per experiment:

1. **(a) Duplicate membership:** insert a second row in `organization_members` for an existing `(organization_id, user_id)` pair.
2. **(b) Duplicate project name:** insert a project with the same `name` as an existing one in the **same** organization. Then insert the same name in the **other** organization and note that it works.
3. **(c) Missing parent:** insert a task with a `project_id` that does not exist.
4. **(d) Cascade delete:** count the tasks and comments of a project, delete the project, count again.
5. **(e) Restrict:** try to delete a user who created a task (for example Alice).
6. For every experiment record: the SQL you ran, what you **expected**, the **exact error text** copied from psql (or the before/after counts for (d)), the **name of the constraint** involved, and one sentence explaining why the behaviour is good for the application.
7. **Compare the schema with the ER diagram:** list the tables, columns, keys and relationships you checked (use `\d <table>`), and list any **intentional deviations** with the reason (for example how default values or enum type names differ from the diagram). If you find a real mistake in the schema, report it to the mentor instead of silently fixing it in this PR.

## References
- [03 Database design, section 1: ER diagram](../docs/03-database-design.md#1-er-diagram)
- [03 Database design, sections 3-5: tables, relationships, delete behaviour](../docs/03-database-design.md#3-tables)
- [03 Database design, section 7: design decisions](../docs/03-database-design.md#7-design-decisions-and-why)

## Implementation hints
- Wrap every destructive experiment in a transaction so nothing is lost: `BEGIN; DELETE ...; SELECT ...; ROLLBACK;`. After `ROLLBACK` the database looks as if nothing happened. If a statement fails inside a transaction, Postgres marks it aborted: run `ROLLBACK;` and start again.
- Raw `INSERT` statements need more columns than you might expect. Prisma generates `id` (uuid) and `updated_at` **in the client library**, not as database defaults, so in plain SQL you must supply them (for example `gen_random_uuid()` and `now()`). Compare this with the column defaults in doc 03: it is a good candidate for your "deviations" list.
- To get valid IDs, `SELECT id, name FROM projects;` first, then paste the values.
- Use `\d tasks` to see each foreign key and its `ON DELETE` rule next to the column.
- In (e), the first blocking table may not be the one you expect (users are referenced by several tables). Record what Postgres actually reports.
- Reading error messages carefully is the skill being trained here; do not shorten them.

## Acceptance criteria
- [ ] The PR adds exactly one new file, `docs/db-constraint-experiments.md`, with sections for experiments (a) to (e) and a final "Comparison with the ER diagram" section.
- [ ] Experiment (a) shows a unique-violation error naming the unique index on `(organization_id, user_id)`; (b) shows a unique-violation for `(organization_id, name)` **and** the successful insert of the same name in the other organization.
- [ ] Experiment (c) shows a foreign-key violation error naming the `project_id` constraint on `tasks`.
- [ ] Experiment (d) shows counts before and after: the project row, its tasks and their comments are all gone after the delete (cascade), with the counts written down.
- [ ] Experiment (e) shows a foreign-key error saying the delete is blocked by existing rows (RESTRICT), including which table and constraint blocked it.
- [ ] Every error message in the document is **copied verbatim** from the terminal (not paraphrased), and every experiment has the SQL, the expectation and a one-sentence explanation.
- [ ] The comparison section lists at least 5 checked items and every deviation from the diagram with its reason, or states "no deviations" explicitly.
- [ ] After the experiments the seed data is restored (re-run `npx prisma db seed` or `migrate reset`), and the PR contains no code or schema changes.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #10`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `docs/db-constraint-experiments.md`: one section per experiment (a) to (e).
- Inside the same file, add the final section "Comparison with the ER diagram".
- Modify nothing else: the PR contains this one new file only.
- Keep scratch SQL and psql logs outside the repository.

Do not touch: `backend/prisma/schema.prisma`, `backend/prisma/migrations/`, `backend/prisma/seed.ts` (#7, #8, #9), anything in `backend/src/`.

## Out of scope
- Changing `schema.prisma` or creating migrations (if you think the schema is wrong, raise it with the mentor).
- Writing application code or Prisma Client scripts.
- SQL practice queries (issue #11).
