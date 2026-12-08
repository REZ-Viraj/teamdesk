# 09 – Mentor Guide

For the mentor only (but interns may read it after the project).

## Before Day 1 — mentor prep checklist
- [ ] Create the GitHub repository (private), add both interns + yourself.
- [ ] Copy this folder in (`docs/`, `issues/`, `.github/`, `scripts/`).
- [ ] Install the GitHub CLI (`gh auth login`) and run `bash issues/create-issues.sh --dry-run`, then without the flag (creates labels, milestones, issues; on a repo that already has the issues use `--update`). Check that issue numbers match the `#NN` references in the docs (create them in order on a fresh repo; the script does).
- [ ] Set up branch protection (doc 06 §7) once `develop` exists. (Issue #01 walks the interns through it with you.)
- [ ] Create a GitHub Project board (Backlog / In progress / In review / Done) and add all issues.
- [ ] Confirm laptops have: Node 20+, Docker Desktop, Git, VS Code, psql or a GUI (TablePlus/pgAdmin).
- [ ] Put `CODEOWNERS` placeholder → your GitHub handle.

## Principles for running the project
1. **Interns type; you steer.** Demo concepts live in the morning, then let them struggle for ~15 min before helping (ask guiding questions first).
2. **Review fast.** PR waiting time is the biggest schedule risk — review within 1–2 hours.
3. **The docs are the spec.** When interns ask "what should happen?", point to the document; if it's missing, fix the document (and tell them).
4. **Protect the scope.** The answer to "can we also add …?" is "add it to the optional list".
5. **Use mistakes as lessons**, especially: tenant-scoping bugs, `any`, logic in controllers, forgetting empty/error states.

## PR review rubric (score each 0–2; < 12/16 → changes requested)
| # | Criterion | 0 | 1 | 2 |
|---|---|---|---|---|
| 1 | Meets acceptance criteria | misses several | minor gaps | all met, demoed |
| 2 | Architecture / layering | logic in wrong layer | mostly right | clean, matches doc 02 |
| 3 | Correctness & edge cases | breaks on common edge | some edge gaps | edge cases handled |
| 4 | Security (scoping, authz, secrets) | leak/hole | minor | solid |
| 5 | TypeScript quality | `any`/casts | few smells | strict, expressive |
| 6 | Readability & naming | confusing | okay | clear, small units |
| 7 | UX states / errors (FE) or validation/errors (BE) | missing | partial | complete |
| 8 | Git hygiene & PR description | messy | acceptable | exemplary |

## Per-day mentor notes (what to look for, common pitfalls)

**Day 1** — Pitfalls: committing `.env`; pushing straight to `develop`; huge first PRs. Make them rehearse a PR with a deliberately tiny change. Verify that branch protection actually blocks a direct push.

**Day 2** — Pitfalls: mixing camelCase column names in DB (forgetting `@map`); forgetting `onDelete`; unique on `(organizationId, name)` missing; seed not idempotent; seeding plain-text passwords. Ask: *"Why is `role` on the membership?"* and *"What happens if I delete a project?"*

**Day 3** — Pitfalls: Prisma calls in controllers; returning `passwordHash`; skipping Swagger decorators; validation pipe not global (invalid payloads pass). Ask them to explain the request lifecycle (middleware → guard → pipe → controller → service → filter).

**Day 4** — #16 and #17 both touch the tasks service/controller, so both are owned by A and done in sequence (no planned conflict; see the collision table in [11](11-project-management.md#53-avoiding-edit-collisions-two-interns-same-files)). If a real conflict happens elsewhere, use it to teach resolving it. Pitfalls: forgetting org scoping (test with Globex), pagination `skip` math, filter on enums with bad value returning 500 instead of 400, N+1 in `taskCount`.

**Day 5** — Pitfalls: JWT secret hard-coded; login reveals whether email exists; role trusted from the token without DB check; `@Public()` forgotten on register/login/health; cookie not sent due to CORS/credentials. Make them write down the 401/403/404 decision table.

**Day 6** — Pitfalls: `fetch` scattered; `'use client'` on everything; context for server data; forms without Zod. Show how a stack of `useState`s becomes a React Hook Form.

**Day 7** — Pitfalls: filters in `useState` (lost on refresh); not resetting `page` when filters change; no debounce; role checks only in UI. Insist on all 4 states per screen.

**Day 8** — Pitfalls: invalidating everything; query keys not including filters; optimistic update without rollback; `setQueryData` shape mismatch. Teach the DevTools.

**Day 9** — Pitfalls: tests that mock everything and assert nothing; brittle snapshot tests. Teach "arrange–act–assert" and "test behaviour, not implementation".

**Day 10** — Pitfalls: refactoring without re-testing; leftover `console.log`; docs out of date. Run the DoD checklist (doc 07 §7) on `develop` together.

## Day 9 bug-bash checklist
Interns exercise the app as **admin** (`admin@acme.test`), **member** (`mike@acme.test`) and **other org** (`bob@globex.test`). Each failing item becomes a `bug` issue and a `fix/` PR.

- [ ] Register with an existing email → clear error on the field.
- [ ] Login with wrong password → generic message; deactivated user → blocked.
- [ ] Open `/projects/<uuid-from-Globex>` as Acme user → 404 page, not data.
- [ ] Member cannot see *New project*; direct API call returns 403.
- [ ] Member edits a task created by someone else → no Edit action; API returns 403.
- [ ] Member changes status of an assigned task → works; of an unrelated task → blocked.
- [ ] Archived project: cannot create/edit tasks, cannot comment (UI + API).
- [ ] Task filters + search + page survive refresh and browser Back.
- [ ] Changing a filter resets to page 1; search is debounced.
- [ ] Page 99 of a list shows empty state, not a crash.
- [ ] Very long task title / description does not break layout.
- [ ] Assign a task to a user, then deactivate that user → what happens? (should still display; cannot assign new tasks to them)
- [ ] Optimistic status change rolls back when the API rejects.
- [ ] Double-click on Submit does not create duplicates.
- [ ] Token expiry (delete cookie in DevTools) → redirected to login on next action.
- [ ] 375 px viewport: no horizontal page scroll, dialogs usable.
- [ ] Browser console is free of errors/warnings during the demo path.

## Final demo script
(30 minutes, both interns present; one drives the UI, the other the API/Swagger and code.)

1. **Context (2 min)** — what is TeamDesk, who is it for.
2. **Architecture (4 min)** — show module diagram/folder structure; explain one request end-to-end (e.g. "change task status": UI hook → API client → controller → service → Prisma → DB → cache invalidation).
3. **Live walk-through (10 min)** — register an org; admin creates a project; creates tasks (filters, search, pagination); member logs in (another browser profile) and is restricted; status change (optimistic); comments; dashboard numbers update.
4. **Database (3 min)** — ER diagram; show indexes and one `EXPLAIN`; show migrations folder.
5. **Quality (4 min)** — a PR with review comments; test run; Swagger docs.
6. **What I'd do next / what I learned (3 min)** — each intern: one thing they struggled with, one thing they're proud of.
7. **Q&A (4 min)**.

**Grading hints:** working end-to-end demo 30%, code quality & architecture 30%, Git/PR/review discipline 20%, understanding in Q&A 20%.

## Scope cut order if behind
Cut in this order (top first); record each cut in the PR/issue so it is visible:
1. All **P2** issues (#11, #23, #39, #41, #51–#56) are never planned, so nothing to cut.
2. P1 polish: #45 error boundary/overdue, #36 members page, #5 commit hooks, #6 READMEs, #10 constraints exercise.
3. P1 testing: #44 e2e test (keep #43 unit tests), #43 reduced to 3 scenarios.
4. #42 dashboard page and #19 dashboard endpoint (keep counts only).
5. #50 retrospective shortened to 15 minutes.
6. Keep #40 optimistic status: it is the core TanStack Query lesson (P0).
**Never cut:** auth + roles, tenant scoping, validation, pagination/filtering, Git workflow & reviews.

## Pairing and balance
- Ownership alternates so that **both interns** touch PostgreSQL, NestJS, Next.js, TanStack Query, REST and Git/PRs (skill matrix: [11 §4.2](11-project-management.md#42-skill-coverage-planned-p0p1-work)). Nobody is "the backend person".
- Rotate who **drives** during pair debugging; the observer asks questions.
- Reviews are **cross**: A reviews B and B reviews A; the mentor is the final approver.

## Retrospective prompts (Day 10)
- What was the hardest concept? Which doc/session helped most?
- Which review comment taught you the most?
- What would you change in how we split work?
- What would you build next and why?
