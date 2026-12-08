---
id: 9
title: "chore(db): idempotent seed script"
day: 2
priority: P0
type: database
labels: [P0, database, day-2]
milestone: "Week 1 – Backend and Architecture"
assignee: A
reviewer: B
hours: 3
depends_on: [8]
stories: []
branch: feature/9-idempotent-seed-script
pr_title: "chore(db): idempotent seed script"
---

## Description
A **seed script** fills an empty database with realistic sample data so you (and the mentor's demo) never start from a blank screen. **Idempotent** means you can run it twice and end up in the same state, with no duplicates and no crash. The seed also gives us a second organization (Globex) to test that one company can never see another company's data. The exact content is specified in [03 section 8](../docs/03-database-design.md#8-seed-data-specification-issue-09).

## Business context
Developers and demo viewers need realistic data, because an empty app shows nothing to build or test against. A repeatable seed also makes the bug bash and the final demo predictable and gives us a second company (Globex) to prove that data is isolated between organizations.

## Technical requirements
1. Create `backend/prisma/seed.ts` and register it as the Prisma seed command in `backend/package.json` (use the configuration your installed Prisma version expects; see the Prisma docs "Seeding"). Add whatever dev dependency is needed to run TypeScript (for example `ts-node`) and `bcrypt` for hashing.
2. Create the data from the spec table:
   - **Acme Corp** with users `admin@acme.test` (ADMIN, "Alice Admin"), `mike@acme.test` (MEMBER, "Mike Member"), `sara@acme.test` (MEMBER, "Sara Singh"), `dev@acme.test` (MEMBER, "Dev Patel");
   - **Globex Inc** with `bob@globex.test` (ADMIN, "Bob Boss");
   - projects: Acme "Website Redesign", "Mobile App", "Internal Tools" (ACTIVE) and "Legacy Migration" (ARCHIVED); Globex "Globex Launch" (ACTIVE);
   - about 35 tasks in Acme (spread over the projects, **all 4 statuses and all 4 priorities**, some unassigned, due dates in the past, today and the future, some with no due date) and **at least 12 in "Website Redesign"**; 3 tasks in Globex;
   - about 15 comments on varied tasks written by different authors.
3. Every user's password is `Password123`, stored as a **bcrypt hash** (at least 10 rounds), never in plain text.
4. Make it **idempotent**: either delete data in foreign-key-safe order (comments, tasks, projects, memberships, organizations, users) inside a transaction before inserting, or use `upsert`.
5. **Refuse to run** when `NODE_ENV=production`: exit with a non-zero code and a clear message, without touching the database.
6. Always disconnect the Prisma client at the end (also on error). Report progress with the Nest `Logger` class or no output at all; `console.log` is forbidden by our lint rules.
7. Add a "Seed data" note to `backend/README.md`: how to run it (`npx prisma db seed`, `npx prisma migrate reset`), the list of accounts, and a clear statement that these credentials are **for local development only**.
8. Use due dates relative to today (computed in the script) so there is always at least one overdue task, one due today and one in the future, no matter when the seed runs.

## References
- [03 Database design, section 8: seed data specification](../docs/03-database-design.md#8-seed-data-specification-issue-09)
- [03 Database design, section 5: delete behaviour (affects clearing order)](../docs/03-database-design.md#5-delete-behaviour-referential-actions)
- [07 Code quality, section 6: security and secrets](../docs/07-code-quality-standards.md#6-security--secrets)

## Implementation hints
- Foreign keys decide the deletion order: you cannot delete a project while tasks still point to it. Write the order on paper first (children before parents).
- Idempotent with "delete everything first" is simplest for a training project; `upsert` needs unique keys for every row and is harder for tasks and comments. Pick one and explain the choice in the PR.
- Hashing 5 passwords with the same input is fine, but compute the hash **once** and reuse it.
- Keep helper functions small (for example one function per entity type) so `seed.ts` reads top to bottom like the spec table.
- Other issues rely on these exact emails (Swagger tests, the bug bash, the demo). Do not rename them. A project with no tasks is not required here, but remember issue #11 has a query for exactly that case.
- Prisma 7 moved some configuration out of `package.json`; if `prisma.seed` is ignored, check the docs for your installed version.

## Acceptance criteria
- [ ] `npx prisma migrate reset` finishes without errors and ends by running the seed.
- [ ] Running `npx prisma db seed` **twice in a row** gives the same row counts (check with SQL `count(*)` on each table, before and after the second run). No unique-constraint errors.
- [ ] Counts: 5 users, 2 organizations, 5 memberships, 5 projects; Acme has 30-40 tasks, Globex exactly 3; comments are between 12 and 18 and come from at least 3 different authors.
- [ ] `Website Redesign` has at least 12 tasks (so `limit=10` gives 2 pages); `Legacy Migration` is `ARCHIVED` and contains at least 3 tasks.
- [ ] A query grouping tasks by `status` and by `priority` shows all 4 values for each.
- [ ] At least one task is overdue and not `DONE`, at least one is due today, at least one is due in the future, at least one has no due date, and at least 3 are unassigned.
- [ ] `alice` has role `ADMIN`, `mike`, `sara`, `dev` have `MEMBER`, `bob` is `ADMIN` in Globex only; Globex users have no membership in Acme and vice versa.
- [ ] Stored password values start with `$2` (bcrypt) and `bcrypt.compare('Password123', hash)` returns true for every user (check once in a Node REPL).
- [ ] `NODE_ENV=production npx prisma db seed` exits with a non-zero code and a clear message, and the row counts are unchanged.
- [ ] `backend/README.md` explains the seed and marks the credentials as dev-only.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #9`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `backend/prisma/seed.ts` (one helper function per entity type).
- Modify `backend/package.json`: add the Prisma seed command and the dev dependencies for running TypeScript and `bcrypt`. #7 edits this file first, so start after #8 is merged.
- Modify `backend/README.md`: append a "Seed data" section (the file is created in #6, append only).
- Optionally modify `backend/.env.example` only if the seed needs a new variable (it should not).

Do not touch: `backend/prisma/schema.prisma` and `backend/prisma/migrations/` (#7, #8), anything in `backend/src/` (#12 onward).

## Out of scope
- Random data generators or large datasets: the data is small, hand-written and predictable on purpose.
- Seeding in any environment other than local development.
- A login endpoint (issue #20): the hashes only need to be correct now.
