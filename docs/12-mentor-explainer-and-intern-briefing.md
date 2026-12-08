# 12 – Mentor Explainer and Intern Briefing

*Written for: you, the mentor. Part A explains how the whole project works and what you do before Day 1. Part B is the text you hand to the interns (copy it into an email or chat). Part C is what you do each day.*

---

# Part A – How the project works (read this first, 10 minutes)

## A1. The idea in one paragraph

Two interns build **TeamDesk**, a small Jira-like tool, in 10 working days. You have already written the *spec*, not the code: documents (`docs/`), a clickable UI prototype, and **56 GitHub issues**. Each issue is a small task of 2–5 hours with acceptance criteria. The interns pick issues one at a time, build them on a branch, open a pull request (PR), the **other intern reviews it**, **you approve it**, and it is merged. They learn by doing the real team workflow, not by watching.

## A2. The pieces and where they live

| Piece | What it is | Where |
|---|---|---|
| **Docs** | The spec: what to build and why | `docs/00` … `docs/12` (open `docs/viewer/index.html` for a nice reader) |
| **Prototype** | The finished UI with fake data: "build it to look like this" | `docs/prototype/index.html` (login: `admin@acme.test` / `Password123`) |
| **Issues** | The work, in order, one task each. GitHub issue number = issue file number | GitHub → Issues (source files in `issues/`) |
| **Labels** | `P0` must / `P1` should / `P2` optional; type (`backend`, `frontend`, …); `day-N`; `intern-a` / `intern-b` | GitHub |
| **Milestones** | "Week 1 – Backend and Architecture", "Week 2 – Frontend and Integration" | GitHub |
| **PR template** | Forces: linked issue, testing instructions, screenshots, checklists | `.github/pull_request_template.md` |

Intern **A** and Intern **B** are just names in the plan. The label `intern-a` / `intern-b` on each issue tells each person which issues are theirs. Decide today who is A and who is B.

## A3. What the interns learn, and who does what

Both interns work on **everything** (PostgreSQL, NestJS, Next.js, TanStack Query, REST, Git/PRs). Ownership alternates, and the other intern always reviews. Details and the skill matrix: [11 – Project Management](11-project-management.md#4-assignment-mapping).

| Day | Theme | You teach in the morning | They build (A / B) |
|---|---|---|---|
| 1 | Setup and Git | Git workflow, repo, PRs | Repo + Postgres + scaffolds, lint, READMEs |
| 2 | PostgreSQL | Tables, keys, constraints, Prisma | Schema, migration, seed |
| 3 | NestJS | Modules, DTOs, filters, Swagger | Projects and users API, error handling |
| 4 | CRUD, pagination | Prisma queries, filters | Tasks, comments, dashboard API |
| 5 | Auth | JWT, cookies, guards, roles | Register/login, guards, permissions |
| 6 | Next.js | App Router, API client, forms | Client, shell, shared components, login pages |
| 7 | UI + API | Hooks → components → pages | Projects, task table with URL filters |
| 8 | TanStack Query | Keys, invalidation, optimistic updates | Task dialog, details, comments, optimistic status |
| 9 | Testing, debugging | Jest, bug triage | Tests, members, dashboard, bug bash |
| 10 | Review, demo | Definition of Done | Quality pass, README, demo, retrospective |

Per-day topics and demos: [08 – Schedule](08-schedule.md). Exact issue list per day and intern: [11 §6](11-project-management.md#6-day-by-day-implementation-schedule).

## A4. The workflow every issue follows

```
 pick issue ─▶ branch ─▶ code ─▶ draft PR ─▶ ready + label ─▶ other intern ─▶ fixes ─▶ you approve ─▶ squash merge
 (yours,      feature/    small    early,      review-required   reviews, runs         (CODEOWNERS      into develop,
  unblocked)  <n>-name    commits  Closes #n                      the branch            asks you)        issue closes
```

1. **Pick** the next issue with your label (`intern-a` or `intern-b`) for today's `day-N`. Check "Blocked by": if that issue is not merged yet, don't start; tell the mentor.
2. **Assign yourself** on the issue (right sidebar) and drag it to *In progress*.
3. **Branch** from fresh `develop`: `git switch develop && git pull && git switch -c feature/<issue-number>-short-name`. The exact name is written in each issue.
4. **Build** in small commits using Conventional Commits (`feat:`, `fix:`, `docs:` …). Only touch the files named in the issue's *Expected files / modules*.
5. **Open a draft PR** after your first commit. Fill the template: `Closes #n`, how to test, screenshots (frontend).
6. **Mark ready**, add label `review-required`, request the other intern as reviewer.
7. **Review**: the other intern runs the branch, ticks the reviewer checklist, comments with `nit:` / `question:` / `blocking:`.
8. **Fix** comments, re-request review. When the intern has approved, **you** review and approve (the rubric is in [09](09-mentor-guide.md)).
9. **Squash merge** into `develop`. The branch is deleted, the issue closes, drag it to *Done*.
10. **Review your teammate's open PR before you leave.** A PR waiting more than 2 hours is a team problem.

Rules that never bend: no direct pushes to `main` or `develop` (GitHub blocks them); no issue, no work; no secrets in Git; P2 issues only with your permission.

## A5. What you do before Day 1 (checklist, about 1–2 hours)

GitHub already has the labels, milestones and all 56 issues. What is missing is the code home:

- [ ] **Decide A and B** and tell me their GitHub usernames if you want me to assign the issues to them (`gh issue edit --add-assignee`). Until then the `intern-a` / `intern-b` labels carry the ownership.
- [ ] **First push.** The repo has no commits and no `develop` branch yet. Commit this folder to `main`, create `develop` from it, push both. **Do this before Day 1**, otherwise the doc links inside the issue bodies (they point at `develop`) show a 404. *Tell me when you want me to do this commit and push.*
- [ ] **Add both interns as collaborators** (Settings → Collaborators) and check they accepted.
- [ ] **Do not set branch protection yet.** Issue #1 does it live on Day 1 with Intern A watching; that is part of the lesson.
- [ ] **Create the project board** (Backlog / In progress / In review / Done) and add all issues: this is also part of #1, but you can pre-create the empty board.
- [ ] **Laptops:** Node 20+, Docker Desktop, Git, VS Code, and `psql` or TablePlus/pgAdmin. Ask the interns to confirm with a screenshot of `node -v && docker -v && git --version`.
- [ ] **Open the prototype and the viewer once yourself**, so you can demo them.
- [ ] **Send Part B** (below) the evening before Day 1.

---

# Part B – The briefing to give the interns

*Copy everything below this line into an email or chat. It is written to the interns.*

---

## Welcome to TeamDesk

For the next 10 working days you will build a real, small product, **TeamDesk** (a mini Jira): organizations, projects, tasks, comments, roles. You work as a two-person team with a mentor, the same way a professional team works: **issues → branches → pull requests → reviews → merge**.

**You do not get a finished app and you do not get the code.** You get the plan: documents, a clickable prototype and a backlog of small issues. Writing the code, reviewing each other and explaining your decisions is the job. By Day 10 you will have touched **PostgreSQL, NestJS, Next.js, React Query, REST APIs and Git/PRs**, both of you.

### Before Day 1: set up and read (about 1.5 hours)

**1. Check your laptop** (reply to me with a screenshot):
```bash
node -v      # 20 or newer
docker -v    # Docker Desktop must be running
git --version
```
Also install VS Code and one database viewer (TablePlus or pgAdmin) if you have none. Accept the GitHub invitation to the repository and run `git config --global user.name` / `user.email` if you haven't.

**2. Read, in this order** (open `docs/viewer/index.html` after cloning, or read on GitHub):

| # | Read | Time | Why |
|---|---|---|---|
| 1 | [docs/00-overview.md](00-overview.md) | 10 min | What we build, what is in/out of scope |
| 2 | [docs/06-git-workflow.md](06-git-workflow.md) sections 1–6 | 20 min | **The most important file.** Branches, commits, PRs, reviews |
| 3 | [docs/08-schedule.md](08-schedule.md) | 10 min | What each day looks like |
| 4 | [docs/prototype/index.html](prototype/index.html) | 15 min | Click through every screen. Log in as `admin@acme.test` / `Password123`, then switch to `mike@acme.test` and see what a member cannot do |
| 5 | [docs/11-project-management.md](11-project-management.md) §4, §6, §8, §9 | 15 min | Who owns which issue, the day plan, review checklist, Definition of Done |

Skim only, don't memorize: [01 Requirements](01-requirements.md), [02 Architecture](02-architecture.md), [03 Database](03-database-design.md), [04 API contract](04-api-contract.md), [05 UI/UX](05-ui-ux-design.md), [07 Code quality](07-code-quality-standards.md). **These are your reference books: you open them whenever an issue links to a section.** You do not need to read them cover to cover.

### What you do on Day 1, step by step

1. 09:30 stand-up with the mentor, then the morning session.
2. Open GitHub → **Issues**, filter by label **`day-1`** and **your** label (`intern-a` or `intern-b`).
3. Open your first issue and read it **top to bottom before touching the keyboard**: *Description* (what), *Business context* (why), *Technical requirements* (what exactly), *Implementation hints* (pointers, **not** the answer), *Acceptance criteria* (when you are done), *Expected files* (where to work).
4. Follow the workflow below. Day 1 is deliberately about practising the workflow, not about code.

### The workflow for every issue

1. **Pick** an issue with your label for today's `day-N`. If it says *Blocked by #n* and #n isn't merged, don't start: tell the mentor and take another issue.
2. **Assign yourself**, move it to *In progress*.
3. `git switch develop && git pull` then `git switch -c feature/<issue-number>-short-name` (exact name is in the issue).
4. Build in **small commits**: `feat(projects): add archive endpoint`. Only change the files the issue lists.
5. After your first commit, **push and open a Draft PR** with the template: `Closes #<issue>`, **how to test it**, **screenshots** for anything visual.
6. When the acceptance criteria are all ticked and `lint` and `build` pass: **mark the PR ready**, add label **`review-required`**, request the other intern as reviewer.
7. **Review your teammate's PR the same day**: run their branch, follow their testing steps, use the checklist in the PR template. Be kind and specific: `nit:`, `question:`, `suggestion:`, `blocking:`.
8. Fix review comments. The mentor then approves and **squash-merges**.
9. Pull `develop` again before your next branch.

### Rules

- **Never push to `main` or `develop`.** GitHub will refuse; that is on purpose.
- **One issue, one branch, one PR.** Keep PRs small (under about 400 changed lines).
- **Stay in your lane on files**: the issue's *Expected files / modules* tells you who edits what, and when. If you need to change a file that another open issue owns, **ask first**.
- **Docs are the spec.** If you ask "what should happen here?", look it up in the docs. If the docs are silent or wrong, ask the mentor and we fix the doc.
- **No `any`, no `console.log`, no secrets in Git** (`.env` is ignored; commit `.env.example` instead).
- **Don't start P2 (optional) issues** unless the mentor says so.
- **Blocked for more than 20 minutes?** Write down what you tried, ask your teammate, then ask the mentor. Add the `blocked` label with a comment saying what you need.

### How to use AI tools

You may use an AI assistant to **explain** things and to **review** your own code. You must be able to explain every line you commit, and the mentor will ask. Do not paste an issue and commit what comes back.

### How you are assessed

Working demo end to end 30 %, code quality and architecture 30 %, Git/PR/review discipline 20 %, understanding in Q&A 20 %. Reviewing each other well counts as much as writing code.

---

# Part C – Your daily routine as mentor (about 3 hours of your day, plus reviews)

| Time | What you do |
|---|---|
| Before 09:30 | Look at the board: any `blocked` label? Any PR waiting for review? Open the day's issue list in [11 §6](11-project-management.md#6-day-by-day-implementation-schedule) |
| 09:30 | Stand-up, 5 minutes: *yesterday / today / blockers*. Ask each intern which issue they start with |
| 09:35–11:00 | **Morning session**: teach the day's concept with live demo (topics per day in [08](08-schedule.md); pitfalls per day in [09](09-mentor-guide.md)) |
| Build time | Let them struggle for about 15 minutes before helping; ask guiding questions first. **Review PRs within 1–2 hours** (the biggest schedule risk) using the rubric in [09](09-mentor-guide.md) (score < 12/16 → changes requested) |
| 16:30 | Check that each intern has reviewed the other's PR |
| 17:00 | **Checkpoint**, 15 minutes: merged PRs, the day's demo, tomorrow's plan |

**Warning signs and your reaction**

| You see | Do this |
|---|---|
| A PR open for 2+ hours with no review | Ask the reviewer why; review it yourself if the reviewer is stuck |
| One intern always writes, the other only watches | Rotate who drives during pair debugging; check who authors issues that day |
| An issue taking more than 1.5× its estimate | Stop, ask what is blocking, split or simplify it |
| Day ends with P0 issues unmerged | Cut P1 issues first (order in [09 – Scope cut order](09-mentor-guide.md#scope-cut-order-if-behind)); never cut P0 |
| An intern commits something they cannot explain | Ask them to walk you through it; this is the main learning check |

**Milestones to protect**
- **End of Day 5 (Week-1 demo):** a working API in Swagger with login, roles, tasks, comments. You merge `develop` → `main`.
- **End of Day 8:** the app works end to end in the browser, including optimistic status change.
- **Day 10:** final demo (script in [09](09-mentor-guide.md#final-demo-script)), merge `develop` → `main`, tag `v1.0.0`.

## What to do right now (in order)

1. Decide A and B.
2. Ask me to make the first commit and push (`main` + `develop`).
3. Invite the interns to the repository.
4. Send Part B to them the evening before Day 1.
5. On Day 1 morning, run issue #1 together with Intern A (branch protection live).
