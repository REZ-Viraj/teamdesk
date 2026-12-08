---
id: 46
title: "test: bug-bash round and report"
day: 9
priority: P0
type: testing
labels: [P0, testing, day-9]
milestone: "Week 2 – Frontend and Integration"
assignee: A+B
reviewer: A and B review each other
hours: 2
depends_on: [43, 44]
stories: []
branch: feature/46-bug-bash-report
pr_title: "test: bug-bash round and report"
---

## Description
A **bug bash** is a focused session where both interns try hard to break the app, write down everything that goes wrong, and fix the important findings. You run the [Day 9 checklist](../docs/09-mentor-guide.md#day-9-bug-bash-checklist) as three different people (admin, member, other organization), create a `bug` issue for every failing item, and deliver the results in `docs/bug-bash-report.md` in **one PR**. The bug **fixes** are separate small PRs. Work together: one person drives the browser, the other watches the Network tab and takes notes; swap halfway. The Day 9 plan is in [08 - Schedule](../docs/08-schedule.md#day-9--advanced-interactions-testing-and-debugging).

## Business context
Many bugs only appear when someone clicks through the app like a real user, especially around permissions and data between organizations. Finding them now, before the demo, is much cheaper than finding them in front of the mentor or a customer. The written report also proves what was actually checked.

## Technical requirements
1. Start the full stack on fresh seed data (`npx prisma migrate reset`, backend, frontend). Use these dev-only accounts (password `Password123`): admin `admin@acme.test`, member `mike@acme.test`, other organization `bob@globex.test`.
2. Create `docs/bug-bash-report.md` and copy the full "Day 9 bug-bash checklist" into it as a task list. For each item write who tested it (admin, member, other org), the result ("OK" or "Bug #57") and evidence (HTTP status you saw or a screenshot file name).
3. For every failing item, create a new issue using the `bug.md` template (steps to reproduce, expected result, actual result, screenshot, role used). Add the label `bug` and a severity line:
   - **high**: data leaks between organizations, a permission rule can be bypassed, the app crashes or shows a blank page, data is lost, or the main journey cannot be completed;
   - **medium**: wrong behaviour with an obvious workaround;
   - **low**: cosmetic.
4. Fix each **high** bug in its own small PR (aim for fewer than 400 changed lines) on a branch named `fix/<bug-issue-number>-short-description` (for example `fix/57-task-filter-reset-page`). The PR says `Closes #<bug issue number>` and explains the **cause**. The other intern reviews it, and the mentor approves. These fix PRs are separate from the report PR.
5. Where practical, add a test that would have caught the bug (backend: Jest; frontend: a note on how you verified it).
6. Medium and low bugs may stay open. List them in a "Summary" section at the end of the report with a recommendation for what to do next.
7. If you find fewer than 5 problems (good news!), still record which checks you ran and what you observed, so that at least 5 checklist items are documented as "triaged" with evidence.
8. After the fixes are merged, re-run the failed checklist items and mark them "re-tested OK" in the report. Open the report PR last (both interns commit to it; one opens it, the other reviews).

## References
- [09 - Mentor guide: Day 9 bug-bash checklist](../docs/09-mentor-guide.md#day-9-bug-bash-checklist)
- [06 - Git workflow: branches and fix naming](../docs/06-git-workflow.md#1-repository-and-branches)
- [06 - Git workflow: how to review a teammate's PR](../docs/06-git-workflow.md#6-how-to-review-a-teammates-pr)
- [01 - Requirements: business rules (tenant isolation, archived projects)](../docs/01-requirements.md#3-business-rules-summary)
- [04 - API contract: status codes](../docs/04-api-contract.md#12-http-methods-and-status-codes)
- [07 - Code quality: common anti-patterns](../docs/07-code-quality-standards.md#8-common-anti-patterns-and-the-fix)

## Implementation hints
- **Good bug reports** let someone else reproduce the problem in two minutes: exact steps, which user, what you expected, what happened, and a screenshot or the failing request from the Network tab.
- **Reading a failure:** browser DevTools -> Network shows the status code and response body of each request; the backend terminal shows the exception. Together they tell you which layer is wrong (UI, API client, controller, service, database).
- **Reproduce before you fix**, then write the smallest change that removes the cause. Re-run the original steps afterwards.
- Remember the 401 / 403 / 404 rules: not logged in = 401, logged in but not allowed = 403, other organization's data = 404 (so existence is not leaked).
- Think in the "wrong person" direction: try the checklist item as the person who should be blocked.
- Commit the report after each block of items so nothing is lost, and keep it short: one line per item is enough.
- Pairing tip: rotate the driver every 30 minutes; the observer asks "what did you expect to happen?".

## Acceptance criteria
- [ ] `docs/bug-bash-report.md` contains the full checklist with every item ticked and a result note and evidence per item.
- [ ] Every item was exercised with the correct person: admin, member and other-organization user where the item calls for them.
- [ ] At least 5 items are triaged. Each one is either a `bug` issue (with steps, expected, actual, severity) or an "OK" note with evidence such as a screenshot or the HTTP status you saw.
- [ ] Every bug issue uses the `bug.md` template, has the `bug` label and a severity, and (when fixed) is linked to its PR.
- [ ] Every **high**-severity bug is fixed and merged into `develop` on a `fix/<n>-<name>` branch, each with its own PR that says `Closes #<bug issue number>`.
- [ ] Each fix PR was reviewed by the other intern and its description explains the **cause** (why it happened), not only the change.
- [ ] No fix PR contains unrelated changes; no `console.log`, `any` or commented-out code was added while fixing.
- [ ] The report's summary lists: bugs found, bugs fixed, bugs left open (with severity), and one thing each intern learned.
- [ ] After the fixes, the failed checklist items are marked "re-tested OK" in the report.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #46`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
- Create `docs/bug-bash-report.md`: the Day 9 checklist as a task list with a result note and evidence per item, plus a final summary.
- Bug fixes are **separate small PRs** that modify only the files that contain the bug (tell your teammate in chat before you edit a file so you do not both change it).
- Screenshots used as evidence go in `docs/bug-bash-screenshots/` (create the folder; PNG files only, no secrets) and are linked from the report.
- Mentor reviews the report PR last, after all high-severity fix PRs are merged.
- Bug issues are created in the issue tracker with the `bug.md` template; they are not files.

Do not touch: `docs/09-mentor-guide.md` (it is the source of the checklist), and code unrelated to a confirmed bug. Refactors belong to #47 and #48.

## Out of scope
- New features or "while I am here" improvements. If it is not a bug, put it on the optional list.
- Large refactors (they belong to issues #47 and #48 on Day 10).
- Fixing low-severity cosmetic issues unless everything else is done and the mentor agrees.
