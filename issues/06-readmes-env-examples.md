---
id: 6
title: "docs: READMEs and .env.example files"
day: 1
priority: P1
type: documentation
labels: [P1, documentation, day-1, good-first-issue]
milestone: "Week 1 – Backend and Architecture"
assignee: B
reviewer: A
hours: 1.5
depends_on: [2, 3, 4]
stories: []
branch: feature/6-readmes-env-examples
pr_title: "docs: READMEs and .env.example files"
---

## Description
A README is the front door of a project: if a new teammate cannot start the app by following it, it is not finished. Today you document what exists after issues #02, #03 and #04: a database container, a backend that serves `/api/v1/health` and a frontend that shows a stub page. The README will grow with the project and gets its final version in issue #49.

## Business context
A new teammate, a reviewer or the mentor must be able to run TeamDesk without asking anyone. When the README or the example env files are wrong, every new person loses time on the same setup problems, and the demo at the end becomes risky.

## Technical requirements
1. **Root `README.md`** (extend the one from issue #01) with these sections:
   - What TeamDesk is (2-3 sentences, see [00 Overview](../docs/00-overview.md#1-what-is-teamdesk));
   - Prerequisites (Node 20+, Docker Desktop, Git, a psql client or GUI);
   - **Quick start in at most 5 commands** (copy env files, start the database, install and run the backend, install and run the frontend);
   - Project structure (short folder map of `/backend`, `/frontend`, `/docs`, `/issues`, `docker-compose.yml`);
   - Links to the documents in `/docs`;
   - Team (keep the section from issue #01).
2. **`backend/README.md`**: what the backend is, npm scripts (`start:dev`, `build`, `lint`, `format`, ...), a table of environment variables (name, example, purpose), and how to open Swagger at `/api/docs`.
3. **`frontend/README.md`**: what the frontend is, npm scripts, a table of environment variables (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_APP_NAME`) with purpose.
4. Review the three `.env.example` files (root, `backend/`, `frontend/`): every variable the app reads must be listed, with **placeholder values only** and a comment where it helps. Real values live in untracked `.env` files.
5. **Peer test:** the other intern clones the repository into a *new* folder and follows only the README, nothing else. Every place where they got stuck must be fixed in the README before merging.

## References
- [00 Overview, sections 1, 6 and 7](../docs/00-overview.md#6-repository-layout)
- [02 Architecture, sections 3.7 and 4.9: environment variables](../docs/02-architecture.md#37-environment-variables--backend-backendenvexample)
- [06 Git workflow, section 5: self-review checklist](../docs/06-git-workflow.md#5-self-review-checklist-author-before-requesting-review)

## Implementation hints
- Write for someone who has **never seen** the project. Avoid "obviously" and "just".
- Keep commands copy-pasteable: one command per line in a fenced code block, with the folder it must be run in stated before it.
- A table of env vars is easiest to keep correct if you generate it from the `.env.example` file line by line.
- A good README sentence says what to do **and** what you should see afterwards ("the container status shows `healthy`").
- Your own machine is the worst place to test a README because it already has everything installed. That is why the peer test uses a fresh clone.

## Acceptance criteria
- [ ] Root README contains all six sections listed above and its relative links to `docs/*.md` open the right files when clicked on GitHub.
- [ ] The quick start has **5 commands or fewer** (not counting "open this URL") and ends with the backend health URL and the frontend URL.
- [ ] `backend/README.md` and `frontend/README.md` each have a scripts list and an environment variable table; the tables list **every** variable that appears in the matching `.env.example` (7 for the backend, 2 for the frontend).
- [ ] All three `.env.example` files contain placeholders only: no real secrets, tokens or personal data; `git ls-files | grep "\.env$"` prints nothing.
- [ ] Peer test passed: on a fresh clone in a new folder, following only the README gives (a) a healthy `teamdesk-db` container, (b) `GET /api/v1/health` returning `{"status":"ok"}`, (c) the frontend home page redirecting to `/dashboard`. The tester writes a PR comment listing what was confusing, and the README was updated accordingly.
- [ ] No outdated statements: the README does not mention features that do not exist yet (for example seed users) except under a clearly labelled "Coming soon" note.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #6`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Modify `README.md` at the repository root (extend the Team section from #1 and the Database section from #2).
- Create `backend/README.md`.
- Create `frontend/README.md`.
- Modify `.env.example`, `backend/.env.example` and `frontend/.env.example` only to fix missing variables or comments (files created in #2, #3, #4, which are merged first).
- Keep the one-line hook note from #5 if it is already in the README.

Do not touch: any source code in `backend/src/` or `frontend/src/`, `docker-compose.yml` (#2), the final README version with screenshots and demo script (#49).

## Out of scope
- Screenshots, architecture diagrams, known limitations and the demo script (issue #49).
- Database setup instructions beyond starting the container (Prisma commands arrive in issue #07).
- API documentation in the README: Swagger is the documentation.
