---
id: 1
title: "chore: repository setup, branch protection and labels"
day: 1
priority: P0
type: architecture
labels: [P0, architecture, day-1]
milestone: "Week 1 – Backend and Architecture"
assignee: Mentor+A
reviewer: B
hours: 2
depends_on: []
stories: []
branch: feature/1-repo-setup
pr_title: "chore: repository setup, branch protection and labels"
---

## Description
Before anyone writes code, the team needs a shared home: a GitHub repository with rules that make it hard to break things. The **mentor** sets the repository up while Intern A watches and asks questions; then the interns **practise the full workflow** (branch, commit, pull request, review, merge) on a tiny change. Everything later in the project uses what you set up today, see [06 Git workflow](../docs/06-git-workflow.md).

## Business context
Without protected branches and shared rules, one wrong push can break `main` for everyone and nobody can tell who approved what. The mentor gets a repository that enforces review automatically, and the interns practise the real branch, PR, review and merge cycle once on a harmless change, so every later PR feels routine.

## Technical requirements
**Part 1 - Mentor leads (Intern A follows along and takes notes)**
1. Create a private GitHub repository and add both interns and the mentor.
2. Push the initial structure: `/backend`, `/frontend`, `/docs`, `/issues` and the provided `.github/` folder. Git does not track empty folders, so put a `.gitkeep` file in the empty ones. Add a root `.gitignore` that ignores at least `node_modules`, `dist`, `.next` and `.env` files.
3. Create the `develop` branch from `main`. All feature work will be merged into `develop`.
4. Configure **branch protection** for both `main` and `develop` exactly as listed in [06 section 7](../docs/06-git-workflow.md#7-branch-protection-settings-mentor-configures--issue-01). Allow only **squash** merging into `develop`, and enable "auto-delete head branches".
5. Check that the **labels** and **milestones** from [06 section 8](../docs/06-git-workflow.md#8-labels-milestones-project-board) exist (the mentor's script `issues/create-issues.sh` has created them together with all the issues; show Intern A how it works) and create a project board with the columns Backlog, In progress, In review, Done.
6. Open `.github/CODEOWNERS` and replace the placeholder with the mentor's real GitHub handle (CODEOWNERS says who must approve changes, here the mentor approves everything).
7. Check that the pull request template and the issue templates (`feature.md`, `bug.md`) that are already in `.github/` show up on GitHub.

**Part 2 - Interns practise**
8. Create a root `README.md` with a `## Team` section (a short bullet list is enough).
9. Intern A: clone the repo, `git switch develop`, create branch `feature/01-repo-setup`, add your name and role to the Team section, commit with a Conventional Commit message and push.
10. Open a **Draft PR** into `develop`, fill in the template, mark it ready, and ask Intern B and the mentor for review. Intern B leaves at least one comment using a prefix such as `nit:` or `question:` ([06 section 6](../docs/06-git-workflow.md#6-how-to-review-a-teammates-pr)).
11. Mentor approves and squash-merges. Then Intern B repeats steps 9-11 with their own name (small follow-up PR, reviewed by Intern A).
12. Try to push directly to `develop` and to `main` from your terminal. Both must be rejected; keep the screenshot of the error message.

## References
- [06 Git workflow, sections 1-4: branches, lifecycle, commits, PR rules](../docs/06-git-workflow.md#1-repository-and-branches)
- [06 Git workflow, section 7: branch protection](../docs/06-git-workflow.md#7-branch-protection-settings-mentor-configures--issue-01)
- [06 Git workflow, section 8: labels, milestones, board](../docs/06-git-workflow.md#8-labels-milestones-project-board)
- [09 Mentor guide, Before Day 1](../docs/09-mentor-guide.md)

## Implementation hints
- A **branch protection rule** is a GitHub setting that makes the server refuse certain pushes. It is the safety net that lets a team move fast without breaking `main`.
- If a rejected push surprises you, read the message: GitHub tells you which rule blocked it. That message is your screenshot.
- Keep this PR tiny on purpose. The goal is to rehearse the workflow, not to produce code.
- Squash merge means all commits of your branch become one commit on `develop`, so the PR title matters: write it as a Conventional Commit.
- Pull `develop` before creating every new branch: `git switch develop && git pull`.

## Acceptance criteria
- [ ] The repository on GitHub contains `/backend`, `/frontend`, `/docs`, `/issues` and `.github/`, and has both `main` and `develop` branches.
- [ ] `git push origin develop` and `git push origin main` (direct commit) are **rejected** by GitHub; a screenshot of each error is attached to the PR.
- [ ] Branch protection on both branches requires a pull request, 1 approval from a code owner, conversation resolution, dismisses stale approvals, and blocks force pushes and deletions; `develop` allows squash merge only.
- [ ] Opening a new PR pre-fills the description with the template sections (What, Why / Linked issue, How to test, ...); opening a new issue offers the feature and bug templates.
- [ ] The labels from doc 06 section 8 exist (`P0`, `P1`, `P2`, the 7 type labels, `good-first-issue`, `blocked`, `review-required`, `day-1` to `day-10`, `intern-a`, `intern-b`, `bug`, `api-change`), both milestones ("Week 1 – Backend and Architecture", "Week 2 – Frontend and Integration") exist, and a project board with the columns Backlog, In progress, In review, Done contains all issues.
- [ ] `.github/CODEOWNERS` contains the mentor's real handle (no placeholder) and the mentor is automatically requested as reviewer on a new PR.
- [ ] `README.md` has a `## Team` section listing both interns, each added through their own reviewed PR (two merged PRs, two different authors).
- [ ] Every commit message in these PRs follows Conventional Commits (for example `docs: add intern a to team section`) and the final squash-merge title does too.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #1`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `.gitignore` at the repository root (`node_modules`, `dist`, `.next`, `.env` files).
- Create `README.md` at the repository root with a `## Team` section (Intern A edits it in the first practice PR, then Intern B in the follow-up PR).
- Create `backend/.gitkeep`, `frontend/.gitkeep`, `docs/.gitkeep` and `issues/.gitkeep` where a folder would otherwise be empty.
- Modify `.github/CODEOWNERS` (replace the placeholder with the mentor's handle).
- GitHub settings (no files): branch protection, labels, milestones, project board.

Do not touch: `docker-compose.yml` (#2), `backend/` and `frontend/` source code (#3, #4), tooling config (#5).

## Out of scope
- Installing ESLint, Prettier, husky or commitlint (that is issue #05).
- Writing the real README content such as setup steps (issue #06); today it only needs the Team section.
- CI pipelines or GitHub Actions: the project has none in the MVP.
- Creating the GitHub issues themselves, the mentor does this with the import script.
