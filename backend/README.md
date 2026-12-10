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
```
