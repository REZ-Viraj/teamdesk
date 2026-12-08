---
id: 49
title: "docs: final README, Swagger sanity and demo script"
day: 10
priority: P0
type: documentation
labels: [P0, documentation, day-10]
milestone: "Week 2 – Frontend and Integration"
assignee: A
reviewer: B
hours: 2
depends_on: [47, 48]
stories: []
branch: feature/49-final-readme-demo-script
pr_title: "docs: final README, Swagger sanity and demo script"
---

## Description
A project is only finished when someone else can run it and understand it. In this issue you make the repository welcoming for a new developer and prepare the final demo. You will test the README the way a stranger would: by following it on a fresh copy of the repository.

## Business context
A project nobody else can run is hard to use, review or hand over. The README and the demo script are the first things a new teammate, a reviewer or the mentor panel will read, so they decide whether the project looks professional and trustworthy.

## Technical requirements
1. Update the root `README.md` with: what TeamDesk is (3-4 lines), prerequisites, a **quick start** (clone, `docker compose up -d`, install, migrate, seed, run backend, run frontend), the list of seed accounts (clearly marked **development only**), the folder map, available npm scripts, links to the `docs/` folder, and a "Known limitations / not built" section (include the optional issues you did not do).
2. Add four screenshots (dashboard, project details with filters, task details with comments, members list) in `docs/screenshots/` and reference them from the README.
3. Verify the quick start on a **fresh clone** in a new folder (or let your teammate do it on their machine). Fix every missing step you find.
4. Check that `backend/README.md`, `frontend/README.md` and both `.env.example` files are accurate (variable names, ports, commands).
5. Open Swagger (`/api/docs`) and check the 23 in-scope endpoints (endpoints 24-25 only if optional issue #23 was done): every endpoint has a summary, request/response examples where useful, error responses documented, and the cookie authentication is explained.
6. Create `docs/demo-script.md` from the [final demo script](../docs/09-mentor-guide.md#final-demo-script): replace the generic steps with your exact click path, the accounts you use, and who speaks when. Rehearse it once with a timer (max 30 minutes).

## References
- [09 - Mentor guide: final demo script](../docs/09-mentor-guide.md#final-demo-script)
- [06 - Git workflow](../docs/06-git-workflow.md)
- [02 - Architecture: environment variables](../docs/02-architecture.md#37-environment-variables--backend-backendenvexample)

## Implementation hints
- Write the README for yourself on Day 1: what would you have wanted to know?
- Show commands in code blocks you can copy and paste.
- Take screenshots with realistic seed data and without browser clutter.

## Acceptance criteria
- [ ] A person who has never seen the project can get it running by following only the README (the tester's name and date are written in the PR).
- [ ] The README contains all sections listed above, and every link in it works.
- [ ] No secret appears in README, `.env.example` or screenshots; seed credentials are labelled as development only.
- [ ] Four screenshots exist and are referenced in the README.
- [ ] Swagger shows the 23 in-scope endpoints (and 24-25 only if #23 was done) with summaries and documented error responses.
- [ ] `docs/demo-script.md` exists with a timed run order for both interns and the rehearsal time is noted in the PR.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #49`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Modify `README.md` (root): quick start, seed accounts, folder map, scripts, limitations.
- Modify `backend/README.md`, `frontend/README.md` and both `.env.example` files only to fix mistakes you find.
- Create `docs/screenshots/` with four PNG files (dashboard, project details with filters, task details with comments, members list).
- Create `docs/demo-script.md` (based on the mentor-guide script).
- Modify Swagger decorators in backend controllers/DTOs only if a summary or error response is missing (small additions, no behaviour change); coordinate with Intern B if #47 is still open.

Do not touch: the design documents in `docs/` (01 to 10) except to fix a factual error, and application logic.

## Out of scope
- Deployment instructions or CI/CD pipelines.
- Rewriting the design documents in `docs/` (only fix errors you discovered).
