---
id: 47
title: "refactor(backend): quality-checklist pass"
day: 10
priority: P0
type: architecture
labels: [P0, architecture, day-10]
milestone: "Week 2 – Frontend and Integration"
assignee: A
reviewer: B
hours: 2.5
depends_on: [46]
stories: []
branch: feature/47-backend-quality-pass
pr_title: "refactor(backend): quality-checklist pass"
---

## Description
Today the goal is not new features: it is making the backend something you are proud to show. You will review your **own team's** backend code file by file against the written standards, fix what you find, and document what changed. Refactoring means changing the structure of code **without changing its behaviour**, so the existing tests are your safety net.

## Business context
A tidy backend is easier for the next developer to change and safer for users. Leaks between organizations or an exposed password hash are exactly the kind of mistakes that hide in forgotten corners. This pass is the team's last check before the demo and makes sure the code you show is code you can explain.

## Technical requirements
1. Read the backend rules in [07 - Code quality standards, section 4](../docs/07-code-quality-standards.md#4-backend-rules) and the [security checklist](../docs/02-architecture.md#7-security-checklist-reviewers-use-this).
2. Run these searches inside `/backend/src` and fix every hit that is not justified: `console.`, `: any`, `as any`, `TODO`, `FIXME`, commented-out code, `process.env` (must go through `ConfigService`).
3. For each module (`auth`, `users`, `projects`, `tasks`, `comments`, `dashboard`) check:
   - controllers are thin (no business `if`s, no Prisma calls);
   - every organization-owned lookup is tenant-scoped (see [tenant scoping pattern](../docs/02-architecture.md#36-tenant-scoping-pattern-the-rule-that-prevents-data-leaks));
   - no duplicated business logic (permission rules exist in one place);
   - DTOs have validation decorators **and** Swagger decorators;
   - no response contains `passwordHash`.
4. Remove unused dependencies, unused files and unused exports.
5. Make sure `.env` is git-ignored, `.env.example` has placeholders only, and no secret is present anywhere in the git history of your branch (`git log -p -S"JWT_SECRET"` is a quick check).
6. Write a **findings table** in the PR description: `file | problem | rule | fix`. Include at least the three most valuable fixes with a before/after snippet (max 6 lines each).
7. Do not add features and do not change API behaviour. If you discover a real bug, open a `bug` issue and fix it in a separate `fix/` PR.

## References
- [07 - Code quality standards](../docs/07-code-quality-standards.md)
- [02 - Architecture: backend layers](../docs/02-architecture.md#31-layers-and-responsibilities)
- [04 - API contract](../docs/04-api-contract.md) (behaviour must still match it)

## Implementation hints
- Do the work in small commits: one kind of fix per commit (`refactor(tasks): move permission checks into policy`).
- A refactor that makes a test fail either found a bug in the test or a behaviour change in your refactor: find out which before continuing.
- "Unused" code is easy to miss: let the TypeScript compiler and ESLint help (`noUnusedLocals`).
- Time-box the pass: three good, well-explained fixes beat a long list of tiny ones.
- Re-read your own earliest code (Day 3) first: it is usually where the biggest improvements are.

## Acceptance criteria
- [ ] Searching `/backend/src` for `console.` returns no results (use the Nest `Logger` where logging is needed).
- [ ] Searching for `: any` and `as any` returns no results, or each remaining hit has a comment explaining why and the mentor has agreed.
- [ ] No controller method contains business rules or Prisma calls (checked and listed per module in the PR).
- [ ] Every query on organization-owned data is scoped by the caller's organization (checked per service, listed in the PR).
- [ ] The PR contains the findings table with at least 3 concrete fixes.
- [ ] `npm run lint`, `npm run build` and `npm test` all pass and the existing e2e test still passes.
- [ ] Swagger (`/api/docs`) still lists the 23 in-scope endpoints (plus 24-25 only if optional issue #23 was done) and still matches `docs/openapi.yaml`.
- [ ] PR description lists the exact requests (Swagger or curl) a reviewer can run to verify that behaviour did not change, with expected responses.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #47`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Modify files inside `backend/src/` only where a real finding exists (the list comes from your searches and review). Prefer small, separate commits per kind of fix.
- Create new files only when a finding needs them (for example a shared helper under `backend/src/common/` to remove duplicated logic).
- Modify `backend/.env.example` and `backend/.gitignore` only if the secret check finds a problem.
- The findings table goes in the PR description; do not add a report file.
- Start after the high-severity fix PRs from #46 are merged, and tell Intern B which backend files you are touching so that no one else merges conflicting backend changes meanwhile.

Do not touch: anything under `frontend/` (that is #48), `docs/openapi.yaml` and the API behaviour.

## Out of scope
- New endpoints, new fields or any change to request/response shapes.
- Performance tuning beyond obvious N+1 fixes.
- Frontend code (that is #48).
