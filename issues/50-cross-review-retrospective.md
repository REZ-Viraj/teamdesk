---
id: 50
title: "chore: cross-review round and retrospective"
day: 10
priority: P1
type: learning
labels: [P1, learning, day-10]
milestone: "Week 2 – Frontend and Integration"
assignee: A+B
reviewer: A and B review each other
hours: 1.5
depends_on: [47, 48]
stories: []
branch: feature/50-cross-review-retrospective
pr_title: "chore: cross-review round and retrospective"
---

## Description
Great engineers learn from reading other people's code and from reflecting on their own work. In this last issue each of you goes back through your teammate's most complex pull requests, leaves constructive learning comments, and the team holds a short retrospective. The mentor then prepares the release: `develop` is merged to `main` and tagged `v1.0.0`.

## Business context
Reviews and retrospectives are how a team keeps improving after the code is written: reading a teammate's pull request teaches things you cannot learn from writing your own. The retrospective gives the interns and the mentor an honest record of progress, and the release tag marks the finished first version of TeamDesk.

## Technical requirements
1. Each intern picks the **3 most complex merged PRs** of the other intern (use the PR list, sort by size/comments).
2. For each PR leave **at least 3 comments** on the merged PR. Use the prefixes from the [review guide](../docs/06-git-workflow.md#6-how-to-review-a-teammates-pr): `nit:`, `question:`, `suggestion:`, and also at least one comment starting with `praise:` for something done well. Explain **why**, not just what.
3. Read the comments you received. For each PR, reply with what you learned or what you would do differently.
4. Create `docs/retrospective.md` (one file, both interns contribute through one PR) answering the [retrospective prompts](../docs/09-mentor-guide.md#retrospective-prompts-day-10): hardest concept, most useful review comment, what to change in how work was split, what to build next. Add a short **skills self-assessment** table (React, Next.js, TypeScript, NestJS, PostgreSQL, Prisma, TanStack Query, Git/PR workflow) with a score from 1 to 5 for "start of project" and "now".
5. Attend a 1:1 feedback conversation with the mentor (10 minutes each) and write down two personal goals for the next month in the retrospective file.
6. Mentor: run the Definition of Done checklist on `develop`, open the `develop` → `main` PR, merge it, and create the tag `v1.0.0`.

## References
- [06 - Git workflow: how to review a teammate's PR](../docs/06-git-workflow.md#6-how-to-review-a-teammates-pr)
- [09 - Mentor guide: retrospective prompts](../docs/09-mentor-guide.md#retrospective-prompts-day-10)
- [07 - Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done)

## Implementation hints
- Good review comment: *"suggestion: this check also exists in `CommentsService`; could both use the same helper? That way a rule change happens in one place."*
- Be honest in the self-assessment: the point is to see growth, not a high number.
- Write the retrospective as a team: agree on the "what to change" section together.

## Acceptance criteria
- [ ] Each intern left at least 9 comments in total (3 PRs x 3 comments) on the other intern's merged PRs, using the prefixes, including at least 3 `praise:` comments.
- [ ] At least one reply per reviewed PR shows what the author learned or would change.
- [ ] `docs/retrospective.md` exists, answers all four prompts, includes the self-assessment table and two goals per intern.
- [ ] The mentor feedback 1:1s took place (noted in the PR by the mentor).
- [ ] `develop` is merged into `main` through a PR and the tag `v1.0.0` exists.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #50`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `docs/retrospective.md` (answers to the prompts, skills table, two goals per intern). Both interns commit to this one file in one PR; write your own sections separately to avoid editing the same lines.
- Both interns open the PR from one shared branch; the mentor approves it and confirms the 1:1 feedback talks in the PR description.
- Modify `README.md` (root) only if the mentor asks you to add a link to the retrospective.
- Review comments are written on the merged PRs in GitHub; no files are involved.
- Mentor only: the `develop` to `main` PR and the `v1.0.0` tag.

Do not touch: source code, `docs/bug-bash-report.md`, or any other file in `docs/`.

## Out of scope
- Re-opening old PRs or changing merged code (open a new issue for any real problem you spot).
- Grading: this is about learning, not scoring.
