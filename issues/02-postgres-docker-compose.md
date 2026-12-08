---
id: 2
title: "chore(devops): PostgreSQL with Docker Compose"
day: 1
priority: P0
type: database
labels: [P0, database, day-1, good-first-issue]
milestone: "Week 1 – Backend and Architecture"
assignee: B
reviewer: A
hours: 2
depends_on: [1]
stories: []
branch: feature/2-postgres-docker-compose
pr_title: "chore(devops): PostgreSQL with Docker Compose"
---

## Description
TeamDesk stores its data in PostgreSQL. Instead of installing Postgres on every laptop, we run it in a **Docker container** described by a `docker-compose.yml` file, so every developer gets the same database with one command. The apps themselves (NestJS, Next.js) run directly on your machine and connect to this container. See the spec in [02 Architecture, section 5](../docs/02-architecture.md#5-docker-compose-specification-docker-composeyml-issue-02).

## Business context
Every backend issue from Day 2 onwards needs a running database. One identical Postgres container for everyone removes "works on my machine" problems, saves hours of installation, and means a broken local database can be wiped and rebuilt in seconds.

## Technical requirements
1. Create `/docker-compose.yml` at the repository root with a service named `db`:
   - image `postgres:16-alpine`, container name `teamdesk-db`, port mapping `5432:5432`;
   - environment variables `POSTGRES_USER`, `POSTGRES_PASSWORD` and `POSTGRES_DB` read from a root `.env` file (database name `teamdesk`);
   - a **named volume** so data survives container restarts;
   - a `healthcheck` that uses `pg_isready` so Docker can tell when the database is really ready.
2. Create a root `.env.example` with `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`. The values must match the `DATABASE_URL` example in [02 section 3.7](../docs/02-architecture.md#37-environment-variables--backend-backendenvexample) (`postgresql://teamdesk:teamdesk@localhost:5432/teamdesk?schema=public`). Add a comment in the file saying these are **local development values only**.
3. Make sure `.env` is git-ignored and only `.env.example` is committed.
4. Verify you can connect from inside the container (`psql`) **and** from your host machine (psql or a GUI such as TablePlus, DBeaver or pgAdmin).
5. Add a short "Database (Docker)" section to the root `README.md` documenting: `docker compose up -d`, `docker compose ps`, `docker compose logs db`, `docker compose down` (keeps data) and `docker compose down -v` (**deletes** data). Issue #06 will polish the README later.
6. *(Optional)* add a `pgadmin` service on port `5050`. Skip it if you are short on time.

## References
- [02 Architecture, section 5: Docker Compose specification](../docs/02-architecture.md#5-docker-compose-specification-docker-composeyml-issue-02)
- [02 Architecture, section 3.7: backend environment variables](../docs/02-architecture.md#37-environment-variables--backend-backendenvexample)
- [03 Database design, section 2: naming conventions](../docs/03-database-design.md#2-naming-and-general-conventions)

## Implementation hints
- **Docker Compose** reads a YAML file and starts the containers it describes. A **volume** is storage managed by Docker that lives outside the container, so deleting the container does not delete your data.
- If port 5432 is already used (you may have a local Postgres), either stop that one or map to another host port such as `5433:5432`; then remember to use 5433 in your connection strings.
- The healthcheck is what makes `docker compose ps` say `healthy`. Later you can wait for it before starting the backend.
- YAML is sensitive to indentation: use spaces, never tabs.
- Never commit a real password, even for a local database. The habit matters more than this particular file.

## Acceptance criteria
- [ ] After `cp .env.example .env` and `docker compose up -d`, `docker compose ps` shows `teamdesk-db` with status **healthy** (give it up to ~30 seconds).
- [ ] `docker exec -it teamdesk-db psql -U teamdesk -d teamdesk -c "\conninfo"` prints a successful connection.
- [ ] From the host, a connection to `localhost:5432` (user, password and database `teamdesk`) works in psql or a GUI client; a screenshot is attached to the PR.
- [ ] Persistence check: create a table (for example `CREATE TABLE smoke_test (id int);`), run `docker compose down`, then `docker compose up -d`; the table is still there. Then run `docker compose down -v`, start again, and the table is gone. Describe what you saw in the PR.
- [ ] `docker-compose.yml` uses a named volume (not a bind mount to a local folder) and the healthcheck uses `pg_isready`.
- [ ] `.env` does not appear in `git status`; `.env.example` is committed and contains only local-dev placeholder values.
- [ ] The README section lists the five Docker commands above, including a clear warning next to `down -v`.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #2`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `docker-compose.yml` at the repository root (service `db`).
- Create `.env.example` at the repository root (`POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`).
- Modify `README.md` at the repository root: add the "Database (Docker)" section (append only, after #1 is merged).
- Modify `.gitignore` only if `.env` is not ignored yet (created in #1).

Do not touch: `backend/` and `frontend/` (#3, #4), `backend/.env.example` (#3), the final README structure (#6).

## Out of scope
- Dockerfiles for the backend or frontend: the apps run on the host in this project.
- Creating tables or running Prisma migrations (issues #07 and #08).
- Production deployment, secrets managers or TLS.
