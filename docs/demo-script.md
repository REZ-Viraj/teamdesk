# TeamDesk - Final Demo Script

**Duration:** 30 minutes  
**Presenters:** Intern A and Intern B  
**Format:** Both interns present. One drives the UI while the other explains the API, Swagger, architecture, and code.

## Before the Demo

Complete these checks before presenting:

- [ ] PostgreSQL is running.
- [ ] Backend and frontend are running.
- [ ] Development seed data is available.
- [ ] Both presenters can log in using their assigned accounts.
- [ ] Two separate browser profiles are ready for demonstrating different users.
- [ ] Swagger is accessible at `http://localhost:4000/api/docs`.
- [ ] Database ER diagram and migration files are ready.
- [ ] A reviewed pull request and test results are available.
- [ ] Both presenters have rehearsed their sections.

**Development seed credentials:**

All seed accounts use the development-only password `Password123`.

| User        | Email           | Role   | Organization |
| ----------- | --------------- | ------ | ------------ |
| Alice Admin | admin@acme.test | ADMIN  | Acme Corp    |
| Mike Member | mike@acme.test  | MEMBER | Acme Corp    |
| Sara Singh  | sara@acme.test  | MEMBER | Acme Corp    |
| Dev Patel   | dev@acme.test   | MEMBER | Acme Corp    |
| Bob Boss    | bob@globex.test | ADMIN  | Globex Inc   |

These credentials are for local development and testing only.

---

## 1. Project Context - 2 minutes

**Presenter: Intern A**

Explain:

- What TeamDesk is.
- The problem it aims to solve.
- Who the intended users are.
- Its main capabilities: organizations, projects, tasks, assignments, status tracking, filtering, and collaboration through comments.

Suggested introduction:

"TeamDesk is a project and task management application that helps teams organize their work, manage projects, assign tasks, track progress, and collaborate in one place."

## 2. Architecture - 4 minutes

**Presenter: Intern B**

Show the repository structure and explain the technology stack.

- Frontend: Next.js, React, TypeScript.
- Backend: NestJS, TypeScript.
- Database: PostgreSQL.
- ORM: Prisma.
- API documentation: Swagger.

Explain one request end-to-end, such as changing a task's status:

1. User changes the task status in the frontend.
2. Frontend API client sends the request.
3. NestJS controller receives and validates it.
4. Service handles the business logic and authorization.
5. Prisma performs the database operation.
6. The API returns the updated response.
7. Frontend updates the displayed task data.

Explain the responsibilities of the frontend, backend, and database.

## 3. Live Application Walkthrough - 10 minutes

**Presenter: Intern A drives the UI; Intern B explains API behavior.**

Demonstrate the following sequence:

1. Open the application and show the dashboard.
2. Register an organization if registration is available in the final implementation; otherwise, use the seeded Acme Corp organization.
3. Log in as an administrator.
4. Open the projects section.
5. Create or open a project.
6. Demonstrate task creation and assignment.
7. Demonstrate task filtering, searching, and pagination.
8. Open a task and demonstrate its details and comments.
9. Change the task status and show the updated state.
10. Open a second browser profile and log in as a member.
11. Demonstrate the permissions available to the member and any restricted administrative actions.
12. Return to the dashboard and show the updated project/task information.

**Important:** Demonstrate only features that have been verified in the final application. Do not rely on unimplemented or unstable functionality during the presentation.

## 4. Database - 3 minutes

**Presenter: Intern B**

Show:

- Database ER diagram.
- Main database entities and their relationships.
- Important indexes.
- Prisma schema.
- Migration history.

If prepared and verified, demonstrate one SQL `EXPLAIN` query and explain what the query plan tells us.

## 5. Code Quality and Testing - 4 minutes

**Presenter: Intern B**

Demonstrate:

- A reviewed pull request.
- Code review comments and resolutions.
- Backend build and lint results.
- Unit test results.
- End-to-end test results.
- Swagger documentation at `http://localhost:4000/api/docs`.

Explain how the team used Git branches, pull requests, reviews, and issue tracking to organize development.

## 6. Learnings and Future Improvements - 3 minutes

**Presenter: Both interns**

Each intern should explain:

- One technical challenge encountered during development.
- How the challenge was resolved.
- One thing they are proud of.
- One improvement or feature they would implement next.

## 7. Questions and Answers - 4 minutes

**Presenter: Both interns**

Be prepared to answer questions about:

- Application architecture.
- Database design and relationships.
- Authentication and role-based authorization.
- Organization-level data isolation.
- API validation and error handling.
- Frontend/backend communication.
- Git workflow and code reviews.
- Testing strategy.
- Future improvements.

---

## Presentation Checklist

| Section                    |   Duration |
| -------------------------- | ---------: |
| Project context            |      2 min |
| Architecture               |      4 min |
| Live walkthrough           |     10 min |
| Database                   |      3 min |
| Code quality and testing   |      4 min |
| Learnings and improvements |      3 min |
| Q&A                        |      4 min |
| **Total**                  | **30 min** |

## Rehearsal Record

Complete this after a full rehearsal.

| Field                          | Record    |
| ------------------------------ | --------- |
| Rehearsal date                 | [Date]    |
| Intern A                       | [Name]    |
| Intern B                       | [Name]    |
| Actual rehearsal duration      | [Minutes] |
| Issues encountered             | [Details] |
| Improvements before final demo | [Details] |
