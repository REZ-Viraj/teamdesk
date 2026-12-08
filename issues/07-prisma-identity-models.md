---
id: 7
title: "feat(db): Prisma setup with User, Organization, OrganizationMember"
day: 2
priority: P0
type: database
labels: [P0, database, day-2]
milestone: "Week 1 – Backend and Architecture"
assignee: A
reviewer: B
hours: 3
depends_on: [2, 3]
stories: [US-A1]
branch: feature/7-prisma-identity-models
pr_title: "feat(db): Prisma setup with User, Organization, OrganizationMember"
---

## Description
**Prisma** is the tool that connects our NestJS code to PostgreSQL: you describe tables in a `schema.prisma` file, Prisma turns changes into SQL **migrations** (versioned scripts that build the database step by step) and generates a typed client for your code. Today you model the "who" part of TeamDesk: users, organizations, and the **junction table** (a table that links two other tables in a many-to-many relationship) `organization_members`. The data model is in [03 Database design](../docs/03-database-design.md#3-tables).

## Business context
Users, organizations and roles decide who is allowed to see and change what. If this model is wrong, login, permissions and tenant isolation (one company never sees another company's data) are built on sand and become expensive to fix once real data exists.

## Technical requirements
1. In `/backend` install `prisma` (dev dependency) and `@prisma/client`, then initialise Prisma. The datasource reads `DATABASE_URL` from the environment; make sure the value in your untracked `backend/.env` matches `backend/.env.example`.
2. **Model it yourself first.** Using only the tables in [03 sections 3.1-3.3](../docs/03-database-design.md#31-users) and the conventions in [section 2](../docs/03-database-design.md#2-naming-and-general-conventions), write these in `prisma/schema.prisma` *before* looking at the reference in section 6:
   - `enum Role` with `ADMIN` and `MEMBER`;
   - models `User`, `Organization`, `OrganizationMember`.
3. Follow the conventions: `snake_case` table and column names in the database via `@map` / `@@map` (camelCase in Prisma), `uuid` primary keys, `created_at` / `updated_at` on every table (`timestamptz`), column types and lengths from the tables, `role` defaulting to `MEMBER`.
4. On `OrganizationMember`: **unique** `(organizationId, userId)`, an **index** on `userId`, and the delete behaviour from [03 section 3.3](../docs/03-database-design.md#33-organization_members-junction-table-users--organizations): cascade when the organization is deleted, restrict when the user is.
5. Only add relation fields for models that exist now. Project, Task and Comment (and their relation fields on `User`) arrive in issue #08.
6. Create the first migration with the name `init_identity_tables`, commit the `prisma/migrations/` folder, and generate the client.
7. **Compare** your schema with the reference in [03 section 6](../docs/03-database-design.md#6-prisma-schema-reference). In the PR description list every difference you found and say who is right and why.
8. Verify the result in the database with `psql` (`\dt`, `\d users`, `\d organization_members`) and open **Prisma Studio** to see the empty tables.
9. In the PR description, explain **in your own words** (4-5 sentences) why roles live on `organization_members` and not on `users` ([03 section 7, decision 1](../docs/03-database-design.md#7-design-decisions-and-why)).

## References
- [03 Database design, sections 2-5: conventions, tables, relationships, delete behaviour](../docs/03-database-design.md#2-naming-and-general-conventions)
- [03 Database design, section 6: Prisma schema reference (read it AFTER your attempt)](../docs/03-database-design.md#6-prisma-schema-reference)
- [03 Database design, section 10: migrations workflow](../docs/03-database-design.md#10-migrations-workflow)

## Implementation hints
- Prisma command cheat sheet: `npx prisma migrate dev --name <name>` (create + apply + regenerate client), `npx prisma studio` (browse data), `npx prisma format`, `npx prisma validate`.
- `@map("password_hash")` renames a **column**, `@@map("users")` renames a **table**; Prisma names in code stay camelCase.
- Prisma expresses a many-to-many with extra data (here `role`) by an explicit junction model with two relations, one to each side.
- Why index `userId` when `(organizationId, userId)` is already unique? The unique index helps queries that start with `organization_id`, but not queries that start with `user_id`. Think of a phone book sorted by last name: searching by first name is still slow.
- Never edit a migration that is already merged to `develop`: see the rules in [03 section 10](../docs/03-database-design.md#10-migrations-workflow).
- Do not commit `backend/.env` (it holds your database URL).

## Acceptance criteria
- [ ] `backend/prisma/schema.prisma` defines `enum Role { ADMIN, MEMBER }` and the models `User`, `Organization`, `OrganizationMember` with the columns, types, defaults and lengths from doc 03 sections 3.1-3.3.
- [ ] `backend/prisma/migrations/<timestamp>_init_identity_tables/migration.sql` is committed; `npx prisma migrate status` reports the database schema is up to date.
- [ ] In `psql`, `\dt` lists `users`, `organizations`, `organization_members` (plus Prisma's `_prisma_migrations`), and all column names are `snake_case` (for example `password_hash`, `organization_id`).
- [ ] `\d organization_members` shows a **unique index on `(organization_id, user_id)`**, an **index on `user_id`**, a foreign key to `organizations` with `ON DELETE CASCADE` and a foreign key to `users` with `ON DELETE RESTRICT`.
- [ ] `users.email` has a unique index; `users.is_active` defaults to `true`; `organization_members.role` is an enum with exactly `ADMIN` and `MEMBER` and defaults to `MEMBER`.
- [ ] All three tables have `id` as `uuid` and `created_at` / `updated_at` as `timestamptz`.
- [ ] `npx prisma validate` passes and `npx prisma format` leaves the file unchanged.
- [ ] The PR description contains the list of differences from the reference schema, the junction-table explanation, and a screenshot of `\d organization_members` or Prisma Studio.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #7`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `backend/prisma/schema.prisma` (datasource, generator, `Role` enum, `User`, `Organization`, `OrganizationMember`).
- Create the migration folder `backend/prisma/migrations/<timestamp>_init_identity_tables/` (with `migration.sql`) and `backend/prisma/migrations/migration_lock.toml`.
- Create `backend/prisma.config.ts` only if your installed Prisma version needs it.
- Modify `backend/package.json`: add `prisma` (dev) and `@prisma/client`. #9 edits the same file later (after #8), so this one goes first.
- Modify `backend/.env.example` only if the `DATABASE_URL` line is missing or wrong (file created in #3).

Do not touch: `Project`, `Task`, `Comment` models (#8), `backend/prisma/seed.ts` (#9), `backend/src/prisma/` (#12).

## Out of scope
- `Project`, `Task`, `Comment` and their enums (issue #08).
- Seed data (issue #09), `PrismaService` / `PrismaModule` in NestJS (issue #12) and any endpoint using the database.
- Editing the migration SQL by hand. If the schema is wrong, fix `schema.prisma` and create a new migration (before merge you may reset your local database and recreate the migration).
