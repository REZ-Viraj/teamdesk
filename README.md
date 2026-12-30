# TeamDesk

TeamDesk is a lightweight project and task management application inspired by tools like Jira and Linear. It helps teams organize projects, create and assign tasks, track status and priority, and collaborate through comments. It supports organization-based access and role-based permissions.

## Tech Stack

| Layer             | Technologies                             |
| ----------------- | ---------------------------------------- |
| Frontend          | Next.js, React, TypeScript, Tailwind CSS |
| Backend           | NestJS, TypeScript                       |
| Database          | PostgreSQL 16                            |
| ORM               | Prisma                                   |
| API Documentation | Swagger                                  |
| Authentication    | JWT, HTTP-only cookies                   |

## Prerequisites

Make sure you have the following installed:

- Node.js 20 or later
- npm
- Git
- Docker Desktop (running)

## Quick Start

Follow these steps to run TeamDesk locally.

### 1. Clone the repository

```powershell
git clone https://github.com/REZ-Viraj/teamdesk.git
cd teamdesk
```

### 2. Install root development dependencies

```powershell
npm install
```

This installs shared development tools and activates Git hooks.

### 3. Configure environment variables

Create local environment files from the provided examples:

```powershell
Copy-Item .env.example .env
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

Update the placeholder values in these files.

Important:

- Use the same PostgreSQL username, password, and database name in the root `.env` and backend `DATABASE_URL`.
- Ensure `DATABASE_URL` points to `localhost:5432`.
- Configure a JWT secret containing at least 32 characters.
- Keep actual credentials and secrets out of Git.

### 4. Start PostgreSQL

From the repository root:

```powershell
docker compose up -d
```

Check the database container:

```powershell
docker compose ps
```

Wait until PostgreSQL is healthy before proceeding.

### 5. Install backend dependencies and initialize the database

Open a terminal:

```powershell
cd backend
npm install
npx prisma migrate deploy
npx prisma db seed
```

The migration command applies the existing database migrations. The seed command inserts the default development data.

**Warning:** The seed script deletes and recreates existing records in its seeded tables. Use it only with a development database.

### 6. Start the backend

In the same backend terminal:

```powershell
npm run start:dev
```

Backend URL: `http://localhost:4000`

Swagger API documentation: `http://localhost:4000/api/docs`

Health check: `http://localhost:4000/api/v1/health`

### 7. Install frontend dependencies and start the frontend

Open a second terminal from the repository root:

```powershell
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:3000`

The application homepage redirects to `/dashboard`.

## Development Test Accounts

The seed script creates development users across two organizations.

**Password for all seed accounts:** `Password123`

| Email           | Name        | Role   | Organization |
| --------------- | ----------- | ------ | ------------ |
| admin@acme.test | Alice Admin | ADMIN  | Acme Corp    |
| mike@acme.test  | Mike Member | MEMBER | Acme Corp    |
| sara@acme.test  | Sara Singh  | MEMBER | Acme Corp    |
| dev@acme.test   | Dev Patel   | MEMBER | Acme Corp    |
| bob@globex.test | Bob Boss    | ADMIN  | Globex Inc   |

These credentials are intended exclusively for local development and testing. Never use them in production.

## Project Structure

```text
teamdesk/
├── .github/                 # GitHub templates and workflows
├── .husky/                  # Git hooks
├── backend/
│   ├── prisma/
│   │   ├── migrations/      # Database migrations
│   │   ├── schema.prisma    # Database schema
│   │   └── seed.ts          # Development seed data
│   ├── src/
│   │   ├── common/          # Shared backend functionality
│   │   ├── config/          # Application configuration
│   │   └── modules/         # Backend feature modules
│   └── test/                # End-to-end tests
├── docs/                    # Project documentation
│   └── screenshots/         # Application screenshots
├── frontend/
│   └── src/                 # Next.js application source
├── issues/                  # Project issue documentation
├── scripts/                 # Repository scripts
├── docker-compose.yml       # PostgreSQL configuration
├── .env.example             # Docker environment template
└── README.md
```

## Available Commands

### Backend

Run these commands from the `backend/` directory.

| Command                   | Description                       |
| ------------------------- | --------------------------------- |
| `npm run start:dev`       | Start backend in development mode |
| `npm run start`           | Start backend                     |
| `npm run start:debug`     | Start backend in debug mode       |
| `npm run start:prod`      | Start compiled backend            |
| `npm run build`           | Build backend                     |
| `npm run lint`            | Run ESLint                        |
| `npm run format`          | Format TypeScript source files    |
| `npm test -- --runInBand` | Run unit tests                    |
| `npm run test:watch`      | Run tests in watch mode           |
| `npm run test:cov`        | Run tests with coverage           |
| `npm run test:e2e`        | Run end-to-end tests              |

### Frontend

Run these commands from the `frontend/` directory.

| Command          | Description                  |
| ---------------- | ---------------------------- |
| `npm run dev`    | Start development server     |
| `npm run build`  | Build production application |
| `npm run start`  | Start production server      |
| `npm run lint`   | Run ESLint                   |
| `npm run format` | Format frontend source files |

## Environment Configuration

The repository provides four environment templates:

| File                        | Purpose                               |
| --------------------------- | ------------------------------------- |
| `.env.example`              | PostgreSQL Docker Compose settings    |
| `backend/.env.example`      | Backend configuration                 |
| `frontend/.env.example`     | Frontend configuration                |
| `backend/.env.test.example` | Backend end-to-end test configuration |

For backend end-to-end testing, create `backend/.env.test` using `backend/.env.test.example`.

The E2E configuration uses a separate database named `teamdesk_test`. Do not point it to your regular development database.

## API Documentation

TeamDesk provides interactive API documentation through Swagger.

Once the backend is running, visit:

`http://localhost:4000/api/docs`

The API uses the `/api/v1` prefix.

## Database Management

PostgreSQL runs through Docker Compose.

Useful commands:

```powershell
# Start PostgreSQL
docker compose up -d

# Check container status
docker compose ps

# View database logs
docker compose logs db

# Stop containers
docker compose down
```

To reset the development database and reapply migrations:

```powershell
cd backend
npx prisma migrate reset
```

**Warning:** This deletes existing database data and reruns the seed script. Never execute it against a production database.

## Testing

## Backend unit tests

```powershell
cd backend
npm test -- --runInBand
```

### Backend end-to-end tests

1. Create `backend/.env.test` using `backend/.env.test.example`.
2. Update the database credentials and JWT secret.
3. Start PostgreSQL:

   ```powershell
   docker compose up -d
   ```

4. Create the separate test database if it does not already exist:

   ```powershell
   docker compose exec db psql -U your_postgres_user -d postgres -c "CREATE DATABASE teamdesk_test;"
   ```

5. From the `backend/` directory, apply migrations using the test environment:

   ```powershell
   node --env-file=.env.test ./node_modules/prisma/build/index.js migrate deploy
   ```

6. Run the E2E tests:

   ```powershell
   npm run test:e2e
   ```

The E2E suite uses the separate `teamdesk_test` database. Its safety check prevents tests from running against an unintended database.

**Warning:** Never point the E2E configuration at your regular development or production database.

## Screenshots

Application screenshots are available below.

| Dashboard                                             | Project Details                                          |
| ----------------------------------------------------- | -------------------------------------------------------- |
| ![TeamDesk Dashboard](docs/screenshots/dashboard.png) | ![Project Details](docs/screenshots/project-details.png) |

| Task Details                                       | Members                                  |
| -------------------------------------------------- | ---------------------------------------- |
| ![Task Details](docs/screenshots/task-details.png) | ![Members](docs/screenshots/members.png) |

## Documentation

Additional project documentation is available in the [`docs/`](docs/) directory.

Topics include:

- Project overview and requirements
- Architecture and database design
- API conventions
- Development workflow
- Testing and quality guidelines
- Mentor and intern guides
- Final demonstration preparation

For the presentation sequence, see [`docs/demo-script.md`](docs/demo-script.md).

## Known Limitations

- The project is intended for local development and demonstration; production deployment and infrastructure hardening are outside the current setup instructions.
- Development seed accounts and credentials must not be used in production.
- Features not included in the completed project scope should not be assumed to be available.

## Contributors

- **Anagha Vichare** – Intern A
- **Nawaz Shaikh** – Intern B

---
