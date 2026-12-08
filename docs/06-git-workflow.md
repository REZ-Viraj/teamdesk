# 06 – Git & GitHub Workflow

> This is how professional teams work. You will be evaluated on following it as much as on the code.

## 1. Repository and branches

One repository, containing `/backend`, `/frontend`, `/docs`, `docker-compose.yml`.

| Branch | Purpose | Who may push |
|---|---|---|
| `main` | Always demo-ready. Updated only at the end of each week (Day 5, Day 10) by the mentor | Nobody directly — PR from `develop` only |
| `develop` | Integration branch. All finished work lands here | Nobody directly — PR only |
| `feature/<issue-no>-<short-name>` | One feature/issue | Its author |
| `fix/<issue-no>-<short-name>` | Bug fix | Its author |

Examples: `feature/14-projects-module`, `fix/46-task-filter-reset-page`.

**Rules**
- **No direct commits to `main` or `develop`.** Enforced by branch protection (§7).
- Branch from the latest `develop`: `git switch develop && git pull && git switch -c feature/14-projects-module`.
- Keep branches short-lived (≤ 1 day) and small (aim for ≤ 400 changed lines excluding lockfiles/generated files).
- One issue ↔ one branch ↔ one PR.

## 2. Issue → PR lifecycle

```
Issue created (mentor) ─▶ assigned ─▶ branch created ─▶ commits ─▶ PR (draft→ready)
   ─▶ peer review by the other intern ─▶ fixes ─▶ mentor approval ─▶ squash-merge into develop ─▶ issue auto-closes
```

1. **Pick** an issue assigned to you (or the next one in your column on the project board). Move it to *In progress*.
2. **Branch** from `develop` using the naming rule above.
3. **Commit** small, logical steps using Conventional Commits (§3).
4. **Push** early and open a **Draft PR** after your first commit — it lets others see progress.
5. **Self-review** your diff on GitHub *before* asking for review (§5).
6. Mark **Ready for review**; request review from your teammate (required reviewer) and the mentor.
7. **Address feedback** with new commits (don't force-push after review has started, unless asked); reply to every comment and resolve threads you've fixed.
8. Mentor approves → **Squash and merge** (the squash message must be a Conventional Commit; PR title is used).
9. Delete the branch. Confirm the issue closed (the PR body contains `Closes #<n>`).
10. Pull `develop` before starting the next issue.

**Every issue must be linked to a PR** (`Closes #12` in the PR description) and **every PR must have a reviewer**.

## 3. Conventional Commits

Format: `<type>(<optional scope>): <imperative, lower-case summary>` (≤ 72 chars)

| Type | Use for |
|---|---|
| `feat` | A new feature or endpoint |
| `fix` | A bug fix |
| `refactor` | Code change that neither fixes a bug nor adds a feature |
| `test` | Adding/changing tests |
| `docs` | Documentation only |
| `chore` | Tooling, config, dependencies, scaffolding |

Scopes (suggested): `backend`, `frontend`, `db`, `auth`, `projects`, `tasks`, `comments`, `users`, `dashboard`, `ui`.

✅ Good
```
feat(tasks): add pagination and filters to task list endpoint
fix(auth): return 401 instead of 500 for unknown email
refactor(frontend): extract StatusBadge from task table
test(tasks): cover assignee-not-in-organization case
docs: describe local setup in backend README
chore(db): add seed script
```
❌ Bad: `update`, `fix stuff`, `wip`, `Added new feature for tasks and also fixed login and changed styles`

Body (optional) explains **why**, not what. Breaking contract change → add `BREAKING CHANGE:` in the body.  
Commit hooks (issue #05) run **commitlint** and reject non-conforming messages.

## 4. Pull request rules

**Title:** a Conventional Commit line — `feat(tasks): add task filters`.
**Description:** use the template (`.github/pull_request_template.md`):

```
## What
## Why / Linked issue      Closes #<n>
## How to test
## Screenshots (UI changes)
## Checklist
```

**Size:** if a PR grows past ~400 lines, split it.
**CI:** none in the MVP. Locally before pushing you **must** run (and they must pass):
- Backend: `npm run lint && npm run build && npm test`
- Frontend: `npm run lint && npm run build` (+ `npm test` once tests exist)

**Merge strategy:** squash merge into `develop`; `develop` → `main` via a normal PR with merge commit (mentor).

## 5. Self-review checklist (author, before requesting review)

- [ ] I re-read my full diff on GitHub.
- [ ] No `console.log`, commented-out code, TODOs without an issue, unused imports/variables.
- [ ] No `any`; no secrets; `.env` not committed.
- [ ] Acceptance criteria of the issue are all ticked (copy them into the PR and tick).
- [ ] API change? → `docs/04-api-contract.md` and `openapi.yaml` updated.
- [ ] Manual test done (steps in PR). For UI: loading/empty/error states checked; screenshots attached.
- [ ] Lint, build and tests pass locally.

## 6. How to review a teammate's PR

You review each other's PRs — this is half of the learning.

**Process:** read the issue first → read the diff → run the branch locally → leave comments → approve or request changes within a few hours.

**Review checklist**
1. **Does it do what the issue/acceptance criteria say?** Run it. Try edge cases (empty, long text, wrong role, other organization).
2. **Architecture:** logic in the right layer ([02](02-architecture.md))? Controller thin? Components small and reusable? No duplicated logic?
3. **Correctness & safety:** tenant scoping, permission checks, validation, error handling, race conditions.
4. **TypeScript:** no `any`, types match the API contract.
5. **Readability:** meaningful names, small functions, no dead code, comments explain *why*.
6. **UX states:** loading / empty / error / success feedback.
7. **Tests** where the issue requires them.
8. **Git hygiene:** conventional commit messages, focused PR, description filled.

**How to write comments**
- Be specific and kind: *"Could we move this check into `TasksService`? Then `CommentsService` can reuse it."*
- Prefix intent: `nit:` (optional polish), `question:`, `suggestion:`, `blocking:`.
- Explain *why*. Don't just say "wrong".
- Praise good things too.

**Approval rule:** at least the peer intern **and** the mentor approve. The mentor's approval is what unlocks merge.

## 7. Branch protection settings (mentor configures — issue #01)

For both `main` and `develop` (Settings → Branches → Add rule):
- ✅ Require a pull request before merging
  - ✅ Require approvals: **1** (mentor; add `CODEOWNERS` with the mentor on `*` and enable *Require review from Code Owners*)
  - ✅ Dismiss stale approvals when new commits are pushed
  - ✅ Require conversation resolution before merging
- ✅ Do not allow bypassing the above settings
- ✅ Restrict force pushes / deletions
- Merge methods: allow **squash** only (for `develop`).

Repository settings: enable Issues, Projects; auto-delete head branches after merge.

## 8. Labels, milestones, project board

- **Milestones:** `Week 1 – Backend and Architecture`, `Week 2 – Frontend and Integration`.
- **Labels:** priority `P0` / `P1` / `P2`; type `frontend`, `backend`, `database`, `architecture`, `testing`, `documentation`, `learning`; others `good-first-issue`, `blocked`, `review-required`; helpers `day-1` … `day-10`, `intern-a`, `intern-b`, `bug`, `api-change`. Full table: [11](11-project-management.md#2-github-labels).
- **Every PR** references its issue (`Closes #n`), has testing instructions, has screenshots for frontend changes, is reviewed by the other intern (add `review-required`) and approved by the mentor before merging. Template: `.github/pull_request_template.md`.
- **Board columns:** Backlog → In progress → In review → Done.
- **Issue template:** see `.github/ISSUE_TEMPLATE/feature.md`. Bugs use `bug.md` with steps to reproduce, expected, actual.
- The mentor creates issues from `/issues` using `issues/create-issues.sh` (see issues README).

## 9. Handling merge conflicts (you will hit them at some point)

```bash
git switch develop && git pull
git switch feature/17-task-list-filters-search-sorting
git merge develop            # or: git rebase develop (only before anyone has reviewed)
# fix conflict markers in files, then
git add <files> && git commit   # (merge) or: git rebase --continue
```
Rules: understand both sides before choosing; re-run lint/build/tests after resolving; never "accept mine" blindly.

## 10. Daily Git routine

1. Morning: `git switch develop && git pull`; pick issue; create branch.
2. During the day: commit every logical step; push at least at lunch and end of day.
3. End of day: PR is at least in Draft; review your teammate's open PR.

## 11. Quick command reference

```bash
git switch -c feature/12-prisma-module   # new branch
git status && git diff                   # what changed?
git add -p                               # stage in chunks (review yourself!)
git commit -m "feat(db): add prisma module"
git push -u origin feature/12-prisma-module
git switch develop && git pull           # update base
git branch -d feature/12-prisma-module   # cleanup after merge
```
