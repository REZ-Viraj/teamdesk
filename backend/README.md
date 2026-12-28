# TeamDesk Backend

The TeamDesk backend is a REST API built with NestJS and TypeScript. It provides the application's API and connects to a PostgreSQL database.

## Prerequisites

- Node.js 20 or later
- npm
- Docker Desktop running
- PostgreSQL running through the root Docker Compose configuration

## Setup

Run these commands from the repository root:

```powershell
cd backend
npm install
npm run start:dev
```

The backend runs at `http://localhost:4000`.

## Available scripts

Run these commands from the `backend` directory.

| Command | Description |
|---|---|
| `npm run build` | Build the backend application |
| `npm run deploy` | Run the NestJS deploy command |
| `npm run format` | Format TypeScript source and test files |
| `npm run start` | Start the application |
| `npm run start:dev` | Start in development mode with watch |
| `npm run start:debug` | Start in debug mode with watch |
| `npm run start:prod` | Start the compiled application |
| `npm run lint` | Run Oxlint on source and test files |
| `npm test` | Run unit tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:cov` | Run tests with coverage |
| `npm run test:debug` | Run tests in debug mode |
| `npm run test:e2e` | Run end-to-end tests |
| `npx prisma db seed` | Insert development seed data |

## Environment variables

Create `backend/.env` using `backend/.env.example` and configure these values:

| Variable | Required | Description |
|---|---|---|
| `NODE_ENV` | No | Application environment. Defaults to `development`. |
| `PORT` | No | Backend port. Defaults to `4000`. |
| `DATABASE_URL` | Yes | PostgreSQL connection URL. |
| `JWT_SECRET` | Yes | Secret used for JWT signing. Must contain at least 32 characters. |
| `JWT_EXPIRES_IN` | Yes | JWT expiration duration, such as `1d` or `12h`. |
| `FRONTEND_URL` | Yes | Frontend origin allowed by the backend. |
| `COOKIE_NAME` | Yes | Name of the session cookie. |

Keep actual credentials and secrets in your local `.env` file. Never commit that file.

## Seed Data

TeamDesk provides a Prisma seed script to populate the database with development data.

Run the seed command from the `backend` directory:

```powershell
npx prisma db seed
```

The seed script creates:

- 5 users
- 2 organizations
- 5 organization memberships
- 5 projects
- 38 tasks
- 15 comments

The script uses bcrypt to hash user passwords and can be safely executed multiple times without creating duplicate records.

### Development Test Credentials

All seed users use the following development password:

`Password123`

| Email | Name | Role | Organization |
|---|---|---|---|
| `admin@acme.test` | Alice Admin | ADMIN | Acme Corp |
| `mike@acme.test` | Mike Member | MEMBER | Acme Corp |
| `sara@acme.test` | Sara Singh | MEMBER | Acme Corp |
| `dev@acme.test` | Dev Patel | MEMBER | Acme Corp |
| `bob@globex.test` | Bob Boss | ADMIN | Globex Inc |

**Important:** These credentials are for local development and testing only. Never use them in production.

### Reset the Development Database

To reset the development database, apply all migrations, and run the seed script:

```powershell
npx prisma migrate reset
```

**Warning:** This command deletes existing database data. Use it only in a development environment.

Seeding is disabled when `NODE_ENV` is set to `production`.

## API documentation

When the backend is running, open Swagger:

`http://localhost:4000/api/docs`

## Health check

Check whether the backend is responding:

`http://localhost:4000/api/v1/health`

A successful response is:

```json
{
  "status": "ok"
}

## Testing

### Unit tests

Run all backend unit tests:

    npm test -- --runInBand

Run individual suites:

    npm test -- --runInBand src/modules/auth/auth.service.spec.ts
    npm test -- --runInBand src/common/guards/roles.guard.spec.ts

AuthService tests cover registration, login and current-user retrieval.
RolesGuard tests cover role-based access permissions.

### End-to-end tests

E2E tests use a separate PostgreSQL database named `teamdesk_test`.

1. Create `.env.test` from `.env.test.example` if it does not already exist.
2. Update its database credentials and JWT secret.
3. Apply migrations using `npx prisma migrate deploy` after loading `.env.test`.
4. Run:

    npm run test:e2e

The E2E suite tests registration, authentication, project creation, task creation, task retrieval and unauthorized access.

A database safety check prevents E2E tests from running against a database other than `teamdesk_test`.

Never run `prisma migrate reset` against your development or production database.
