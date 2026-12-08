---
id: 5
title: "chore: ESLint, Prettier and commit hooks"
day: 1
priority: P1
type: architecture
labels: [P1, architecture, day-1]
milestone: "Week 1 – Backend and Architecture"
assignee: A
reviewer: B
hours: 1.5
depends_on: [3, 4]
stories: []
branch: feature/5-eslint-prettier-hooks
pr_title: "chore: ESLint, Prettier and commit hooks"
---

## Description
Rules written in a document get forgotten; rules enforced by tools do not. This issue makes the computer reject the most common mistakes (`console.log`, `any`, badly formatted code, messy commit messages) **before** they reach a pull request. It implements the tooling listed in [07 Code quality, section 9](../docs/07-code-quality-standards.md#9-tooling-that-enforces-the-rules) and the commit format from [06 section 3](../docs/06-git-workflow.md#3-conventional-commits).

## Business context
Reviewers should spend their time on logic, not on spacing, stray `console.log` calls or vague commit messages. Automatic checks keep the code and the Git history consistent for both interns and make the project easier for the mentor to review.

## Technical requirements
1. **ESLint in both apps** (`/backend` and `/frontend`): set `no-console` and `@typescript-eslint/no-explicit-any` to **error**. Keep the framework defaults that already come with Nest and Next.
2. **Prettier**: one shared configuration at the repository root (for example `.prettierrc` and `.prettierignore`) used by both apps. Add `eslint-config-prettier` (or equivalent) so ESLint and Prettier do not fight over formatting.
3. **npm scripts** in both apps: `lint`, `format` and `build` (add the missing ones).
4. **Root tooling**: create a root `package.json` (private, only dev tooling) with `husky`, `lint-staged` and `commitlint` (`@commitlint/cli` + `@commitlint/config-conventional`).
5. **pre-commit hook:** `lint-staged` formats and lints only the files that are staged, for both apps.
6. **commit-msg hook:** `commitlint` checks the message. Allowed types are exactly those in doc 06 section 3: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`. Header maximum 72 characters.
7. Make the hooks install automatically after `npm install` at the root (a `prepare` script), so nobody has to remember it. Add one line about this to the root `README.md` ("run `npm install` in the repo root once").

## References
- [07 Code quality, section 9: tooling](../docs/07-code-quality-standards.md#9-tooling-that-enforces-the-rules)
- [07 Code quality, section 2 (TypeScript) and section 4 rule 9 (logging)](../docs/07-code-quality-standards.md#2-typescript-both-apps)
- [06 Git workflow, section 3: Conventional Commits](../docs/06-git-workflow.md#3-conventional-commits)

## Implementation hints
- **Linting** means a program reads your code and reports suspicious patterns; **formatting** (Prettier) only changes layout such as quotes and indentation. They have different jobs.
- **Husky** runs scripts at Git moments (hooks). **lint-staged** runs a command only on staged files, which keeps commits fast. **commitlint** checks the commit message against a rule set.
- Recent ESLint versions use a flat config file (`eslint.config.mjs`) instead of `.eslintrc`; the generated files of Nest and Next may differ, so check which one each app has before editing.
- In a repo with two apps and the hooks at the root, the tricky part is telling lint-staged which app's ESLint to run for which files. Look at lint-staged's glob patterns and think about running the command inside each folder.
- To prove a hook works, try to break the rule on purpose. A check that never failed is a check you cannot trust.

## Acceptance criteria
- [ ] In both apps, a temporary file containing `console.log('x')` makes `npm run lint` fail with the `no-console` rule; a temporary `const a: any = 1;` fails with `no-explicit-any`. (Delete the temporary files afterwards.)
- [ ] `npm run lint`, `npm run format` and `npm run build` exist and pass in both `/backend` and `/frontend` on a clean checkout.
- [ ] Committing a staged file that contains `console.log` is **blocked** by the pre-commit hook (paste the terminal output in the PR).
- [ ] Committing with the message `update stuff` is **rejected** by commitlint; committing with `chore: add commit hooks` **succeeds**. Paste both terminal outputs in the PR.
- [ ] A type outside the allowed list (for example `feature: add x` or `wip: x`) is rejected.
- [ ] A fresh clone followed by one `npm install` at the repo root activates the hooks (verify by cloning into a new folder).
- [ ] Prettier formatting is applied to staged files on commit (a badly indented file is reformatted automatically).
- [ ] No unrelated files are mass-reformatted in this PR except what Prettier changes in the files created on Day 1 (mention it in the PR so reviewers are not surprised).
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #5`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `package.json` at the repository root (private, dev tooling only) and its lockfile.
- Create `.prettierrc` and `.prettierignore` at the repository root.
- Create `commitlint.config.js` (or `.mjs`) and the hook files `.husky/pre-commit` and `.husky/commit-msg`; put the lint-staged configuration in the root `package.json` or a new `lint-staged.config.js`.
- Modify `backend/eslint.config.mjs` and `frontend/eslint.config.mjs` (rules only), after #3 and #4 are merged.
- Modify `backend/package.json` and `frontend/package.json` (add the missing `lint`, `format`, `build` scripts only), after #3 and #4 are merged.
- Modify `README.md` at the repository root: add the one-line "run `npm install` in the repo root once" note. #6 also edits this file, so whoever merges second rebases and keeps both changes.

Do not touch: source code in `backend/src/` and `frontend/src/` (except what Prettier reformats), `docker-compose.yml` (#2), the README structure (#6).

## Out of scope
- Adding tests or a test runner (Day 9).
- CI workflows on GitHub: hooks run on your laptop only.
- Adding extra lint rules beyond those listed; the mentor will tighten rules later if needed.
- Bypassing hooks with `--no-verify` (do not use it, except to demonstrate that it exists).
