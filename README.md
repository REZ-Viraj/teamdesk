
# TeamDesk – Intern Full-Stack Training Project

A 2-week (10 working days) simulated product project for two software-development interns.

TeamDesk is a lightweight project & task manager (a tiny Jira/Linear): organizations, projects, tasks, assignees, status/priority, filters, comments.

**This folder contains the plan, not the application.** The interns build `/backend`, `/frontend` and `docker-compose.yml` themselves by working through the GitHub Issues.

## Start here

| You are… | Read in this order |
|---|---|
| **Intern** | [docs/00-overview.md](docs/00-overview.md) → [docs/06-git-workflow.md](docs/06-git-workflow.md) → [docs/08-schedule.md](docs/08-schedule.md) → the prototype → [docs/11-project-management.md](docs/11-project-management.md) (your issues, review checklist, Definition of Done) → your Day-1 issues in [issues/](issues/README.md). The full briefing is Part B of [docs/12](docs/12-mentor-explainer-and-intern-briefing.md). Keep [01](docs/01-requirements.md), [02](docs/02-architecture.md), [03](docs/03-database-design.md), [04](docs/04-api-contract.md), [05](docs/05-ui-ux-design.md), [07](docs/07-code-quality-standards.md) open as reference. |
| **Mentor** | [docs/12-mentor-explainer-and-intern-briefing.md](docs/12-mentor-explainer-and-intern-briefing.md) (how it works, what to tell the interns, daily routine), then [docs/09-mentor-guide.md](docs/09-mentor-guide.md), then [issues/README.md](issues/README.md) to create the issues on GitHub. |

Prefer reading in the browser? Open **`docs/viewer/index.html`** (self-contained, works offline).

Want to see the finished UI? Open **`docs/prototype/index.html`** — log in as `admin@acme.test` / `Password123`.

## What's in the box

| Path | Purpose |
|---|---|
| `docs/00-overview.md` | Product, scope (MVP / optional / out of scope), glossary |
| `docs/01-requirements.md` | User stories with acceptance criteria, roles & permissions matrix |
| `docs/02-architecture.md` | Modular-monolith architecture, folder structures, layering rules, auth flow, conventions |
| `docs/03-database-design.md` | ER diagram, tables, constraints, indexes, Prisma schema reference, seed spec, SQL practice |
| `docs/04-api-contract.md` + `docs/openapi.yaml` | Every REST endpoint (the contract-first source of truth) |
| `docs/05-ui-ux-design.md` | Sitemap, wireframes, components, states, design tokens |
| `docs/06-git-workflow.md` | Branching, Conventional Commits, PR & review process |
| `docs/07-code-quality-standards.md` | Quality rules and Definition of Done |
| `docs/08-schedule.md` | Day-by-day plan with issues per day |
| `docs/09-mentor-guide.md` | Rubric, pitfalls, bug-bash checklist, demo script, scope-cut order |
| `docs/10-design-system-and-prototype.md` | Design system (colours, type, spacing), interaction spec, responsive rules, sample mock data |
| `docs/prototype/index.html` | **Clickable visual prototype** (mock data, no backend) — the UI reference the interns copy |
| `docs/11-project-management.md` | Generated handbook: labels, milestones, assignment, dependencies, day-by-day plan, review checklist, Definition of Done |
| `docs/12-mentor-explainer-and-intern-briefing.md` | How the project works, the briefing to send the interns, the mentor's daily routine |
| `issues/` | 46 planned (P0/P1) + 10 optional (P2) issue definitions, index, CSV and `create-issues.sh` |
| `.github/` | Issue templates, PR template, CODEOWNERS |
| `scripts/` | `build-viewer.mjs` (HTML viewer) and `build-issues.mjs` (index/CSV/script generator) |

## Repository layout the interns will create

```text
/backend              NestJS + Prisma
/frontend             Next.js (App Router)
/docker-compose.yml   PostgreSQL
/docs                 these documents
```

## Regenerating the generated files

Node 18+ is enough (no dependencies):

```bash
node scripts/build-issues.mjs    # validates issue front matter, rewrites issues/README.md, issues.csv, create-issues.sh
node scripts/build-viewer.mjs    # rebuilds docs/viewer/index.html from the Markdown docs
```

The Markdown files are the **source of truth** — never edit the generated HTML/CSV/script by hand.

## Creating the GitHub issues (mentor)

```bash
gh auth login
cd <the repository root>
bash issues/create-issues.sh --dry-run   # prints what would be created
bash issues/create-issues.sh             # creates labels, milestones and all issues, in order
bash issues/create-issues.sh --update    # repo already has the issues: re-sync labels, titles, bodies, milestones
```

Create issues on a **fresh repository** so GitHub numbers match the `#NN` references in the docs (issue 01 → `#1`).

## Team

- Anagha Vichare - Intern A
- Nawaz Shaikh - Intern B

## Database (Docker)

### Prerequisites

Make sure Docker Desktop is running.

### Configure environment variables

Copy the example environment file:

```powershell
Copy-Item .env.example .env
```

### Start PostgreSQL

```powershell
docker compose up -d
```

### Check database status

```powershell
docker compose ps
```

The `teamdesk-db` container should show as healthy.

### View database logs

```powershell
docker compose logs db
```

### Stop PostgreSQL

Stop the container without deleting database data:

```powershell
docker compose down
```

### Delete database data

To remove the container and its database volume:

```powershell
docker compose down -v
```

**Warning:** `docker compose down -v` permanently deletes the PostgreSQL volume and all data stored in it.
