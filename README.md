# TeamDesk

TeamDesk is a lightweight project and task management application inspired by tools like Jira and Linear. Teams can organize projects, create and assign tasks, track status and priority, and collaborate through comments.

## Prerequisites

- Node.js 20 or later
- npm
- Docker Desktop installed and running
- Git

## Quick start

The following steps use PowerShell. Run them from the repository root unless stated otherwise.
**Before the first setup:** Run `npm install` once from the repository root to install shared development tools and activate the Git hooks.

**1. Configure environment files**

Copy the examples only if the local files do not already exist. Do not overwrite existing `.env` files containing your local credentials.

```powershell
if (!(Test-Path .env)) { Copy-Item .env.example .env }
if (!(Test-Path backend/.env)) { Copy-Item backend/.env.example backend/.env }
if (!(Test-Path frontend/.env)) { Copy-Item frontend/.env.example frontend/.env }
```

Update the local environment values as needed. The backend `DATABASE_URL` must use the same PostgreSQL credentials configured in the root `.env`.

**2. Start PostgreSQL**

```powershell
docker compose up -d
```

**3. Install and start the backend**

In a terminal:

```powershell
cd backend
npm install
npm run start:dev
```

The backend runs at `http://localhost:4000`.

**4. Install and start the frontend**

Open a separate terminal:

```powershell
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:3000`.

The home page redirects to `/dashboard`.

## Project structure

```text
teamdesk/
├── backend/            NestJS and TypeScript API
├── frontend/           Next.js and React application
├── docs/               Project documentation and design references
├── issues/             GitHub issue definitions and project plan
├── docker-compose.yml  PostgreSQL development database
├── .env.example        PostgreSQL environment example
└── README.md           Project overview and setup instructions
```

## Documentation

| Document                                                                      | Description                              |
| ----------------------------------------------------------------------------- | ---------------------------------------- |
| [Project overview](docs/00-overview.md)                                       | Product scope and glossary               |
| [Requirements](docs/01-requirements.md)                                       | User stories and acceptance criteria     |
| [Architecture](docs/02-architecture.md)                                       | Application architecture and conventions |
| [Database design](docs/03-database-design.md)                                 | Database structure and relationships     |
| [API contract](docs/04-api-contract.md)                                       | REST API endpoints and contracts         |
| [UI/UX design](docs/05-ui-ux-design.md)                                       | Screens, components, and design rules    |
| [Git workflow](docs/06-git-workflow.md)                                       | Branching, commits, and pull requests    |
| [Code quality standards](docs/07-code-quality-standards.md)                   | Coding rules and Definition of Done      |
| [Schedule](docs/08-schedule.md)                                               | Development schedule                     |
| [Mentor guide](docs/09-mentor-guide.md)                                       | Mentor guidance and review process       |
| [Design system and prototype](docs/10-design-system-and-prototype.md)         | Design system and interaction reference  |
| [Project management](docs/11-project-management.md)                           | Issues, labels, milestones, and reviews  |
| [Mentor and intern briefing](docs/12-mentor-explainer-and-intern-briefing.md) | Project workflow and team briefing       |
| [Issues guide](issues/README.md)                                              | Planned issues and project tasks         |

Additional references:

- [Documentation viewer](docs/viewer/index.html) — browse the documentation locally.
- [Clickable UI prototype](docs/prototype/index.html) — view the frontend design with mock data.

## Start here

| You are | Read in this order                                                                                                                                                                                            |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Intern  | [Project overview](docs/00-overview.md) → [Git workflow](docs/06-git-workflow.md) → [Schedule](docs/08-schedule.md) → [Project management](docs/11-project-management.md) → [Issues guide](issues/README.md). |
| Mentor  | [Mentor briefing](docs/12-mentor-explainer-and-intern-briefing.md) → [Mentor guide](docs/09-mentor-guide.md) → [Issues guide](issues/README.md).                                                              |

## Database

The project uses PostgreSQL 16 through Docker Compose.

Check the database status with `docker compose ps`. The `teamdesk-db` container should show as healthy.

Useful commands:

```powershell
docker compose ps
docker compose logs db
docker compose down
```

To remove the database volume and all stored database data:

```powershell
docker compose down -v
```

**Warning:** `docker compose down -v` permanently deletes the PostgreSQL data volume.

## Environment files

The repository provides these example files:

- `.env.example` — PostgreSQL container configuration.
- `backend/.env.example` — backend configuration.
- `frontend/.env.example` — frontend configuration.

Keep actual credentials and secrets in local `.env` files. Never commit those files.

## Team

- Anagha Vichare - Intern A
- Nawaz Shaikh - Intern B
