---
id: 8
title: "feat(db): Project, Task and Comment models and migration"
day: 2
priority: P0
type: database
labels: [P0, database, day-2]
milestone: "Week 1 – Backend and Architecture"
assignee: B
reviewer: A
hours: 3
depends_on: [7]
stories: [US-P1, US-T1, US-TD2]
branch: feature/8-project-task-comment-models
pr_title: "feat(db): Project, Task and Comment models and migration"
---

## Description
Issue #07 modelled users and organizations. Now you add the "work" part: **projects** that belong to an organization, **tasks** that belong to a project, and **comments** that belong to a task. This is where **referential actions** (what the database does with child rows when a parent row is deleted) and **indexes** (extra lookup structures that make frequent queries fast) really matter. Everything you need is in [03 Database design](../docs/03-database-design.md#3-tables).

## Business context
Projects, tasks and comments are the core of what customers use TeamDesk for. Correct delete rules protect data from accidental loss, and the right indexes keep task lists fast as they grow, so every later feature depends on this schema being right.

## Technical requirements
1. Start from the latest `develop` **after** issue #07 is merged, so your schema already contains `User`, `Organization` and `OrganizationMember`.
2. Add the enums `ProjectStatus` (`ACTIVE`, `ARCHIVED`), `TaskStatus` (`TODO`, `IN_PROGRESS`, `IN_REVIEW`, `DONE`) and `TaskPriority` (`LOW`, `MEDIUM`, `HIGH`, `URGENT`) with the defaults from [03 sections 3.4-3.5](../docs/03-database-design.md#34-projects).
3. Add models `Project`, `Task`, `Comment` using the tables in sections 3.4-3.6 (types, lengths, nullability, `snake_case` mapping, uuid keys, timestamps). `Task.dueDate` is a calendar date with no time (`@db.Date`).
4. Add the relation fields on `User` and `Organization` that the new models need (creator, assignee, comments author, projects). Use **named relations** where one model links to `User` more than once (`Task` has both a creator and an assignee).
5. Implement the delete behaviour exactly as in [03 section 5](../docs/03-database-design.md#5-delete-behaviour-referential-actions): project to tasks `CASCADE`, task to comments `CASCADE`, assignee `SET NULL`, creator / author `RESTRICT`, organization to projects `CASCADE`.
6. Add **all** constraints and indexes from section 3: `UNIQUE (organization_id, name)` and `INDEX (organization_id, status)` on projects; four indexes on tasks (`project_id`+`status`, `project_id`+`priority`, `project_id`+`updated_at DESC`, `assignee_id`); `INDEX (task_id, created_at)` on comments.
7. Create one migration named `add_projects_tasks_comments` and commit it.
8. Model it yourself from the tables, **then** compare with the reference in [section 6](../docs/03-database-design.md#6-prisma-schema-reference) and list differences in the PR.
9. If Intern A's migration (#07) was merged while you were working: merge `develop` into your branch and check the migration order (see Hints).

## References
- [03 Database design, sections 3.4-3.6: projects, tasks, comments](../docs/03-database-design.md#34-projects)
- [03 Database design, section 5: delete behaviour](../docs/03-database-design.md#5-delete-behaviour-referential-actions)
- [03 Database design, section 7: design decisions (why no `organization_id` on tasks)](../docs/03-database-design.md#7-design-decisions-and-why)
- [06 Git workflow, section 9: merge conflicts](../docs/06-git-workflow.md#9-handling-merge-conflicts-you-will-hit-them-at-some-point)

## Implementation hints
- Migration folders are applied in **timestamp order**. If you created your migration before A's was merged, yours may have an older timestamp than `init_identity_tables`, which would break a fresh database. Safe fix before your PR merges: merge `develop`, delete **your own unmerged** migration folder, run `npx prisma migrate dev --name add_projects_tasks_comments` again. Never edit or delete a migration that is already on `develop`.
- When two relations point from `Task` to `User`, Prisma needs a name for each (`@relation("TaskCreator")`, `@relation("TaskAssignee")`), otherwise it cannot tell them apart.
- `onDelete: Restrict` means "refuse to delete the parent while children exist"; `SetNull` needs the column to be nullable (`String?`).
- Read the indexes as questions the app will ask: "tasks of this project with this status", "tasks assigned to me". An index that serves no question is wasted space.
- Use `psql` `\d tablename` to read what Prisma really created, not what you think it created.

## Acceptance criteria
- [ ] `schema.prisma` has the three new enums and the models `Project`, `Task`, `Comment`; `npx prisma validate` passes and `npx prisma format` changes nothing.
- [ ] Exactly one new migration folder `<timestamp>_add_projects_tasks_comments` is added **after** `init_identity_tables`, and `npx prisma migrate dev` afterwards reports "Already in sync" (no schema drift).
- [ ] `\d projects` shows a unique index on `(organization_id, name)`, an index on `(organization_id, status)`, `status` defaulting to `ACTIVE`, `description` as `varchar(500)` and nullable.
- [ ] `\d tasks` shows `due_date` as type `date`, `description` as `text`, defaults `TODO` / `MEDIUM`, and these four indexes: `(project_id, status)`, `(project_id, priority)`, `(project_id, updated_at DESC)`, `(assignee_id)`.
- [ ] Foreign key actions in `\d tasks` and `\d comments`: `project_id` CASCADE, `assignee_id` SET NULL, `created_by_id` RESTRICT, `comments.task_id` CASCADE, `comments.author_id` RESTRICT.
- [ ] `\d comments` shows an index on `(task_id, created_at)`.
- [ ] `npx prisma migrate reset` (answer yes) rebuilds the database from scratch by applying both migrations without errors.
- [ ] The PR description lists differences from the reference schema (or says none) and notes how migration ordering was handled after merging `develop`.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #8`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Modify `backend/prisma/schema.prisma`: append the three enums and the `Project`, `Task`, `Comment` models, and the relation fields on `User` and `Organization`. Start only after #7 is merged.
- Create the migration folder `backend/prisma/migrations/<timestamp>_add_projects_tasks_comments/` (with `migration.sql`).
- The generated Prisma client is not committed (`npx prisma generate` runs on your machine).
- Do not create any file under `backend/src/`: no module, service or endpoint uses these models yet.

Do not touch: the existing `..._init_identity_tables` migration folder (#7), `backend/prisma/seed.ts` (#9), `backend/package.json`.

## Out of scope
- Seed data (issue #09) and constraint experiments (issue #10).
- Any NestJS module, service or endpoint using these models.
- `organization_id` columns on tasks or comments: the organization is reached through the project (doc 03 section 7, decision 3).
- The optional `pg_trgm` search index.
