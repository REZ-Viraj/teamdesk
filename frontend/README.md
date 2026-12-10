# TeamDesk Frontend

The TeamDesk frontend is a web application built with Next.js, React, and TypeScript. It provides the user interface for managing projects and tasks.

## Prerequisites

- Node.js 20 or later
- npm
- TeamDesk backend running at `http://localhost:4000`

## Setup

Run these commands from the repository root:

```powershell
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:3000`.

The home page (`/`) redirects users to `/dashboard`.

## Available scripts

Run these commands from the `frontend` directory.

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build the production application |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

## Environment variables

Create `frontend/.env` using `frontend/.env.example`.

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes | Base URL of the TeamDesk backend API. |
| `NEXT_PUBLIC_APP_NAME` | Yes | Application name displayed by the frontend. |

**Note:** Next.js exposes variables prefixed with `NEXT_PUBLIC_` to the browser. Do not store secrets in these variables.

## Backend connection

The default local API URL is:

`http://localhost:4000/api/v1`

Make sure the backend is running before using features that require API access.