<!-- PR title = the "Expected PR title" in the issue (Conventional Commits). Branch = feature/<issue-number>-short-description -->

## Linked issue
Closes #<issue-number>

## What changed
<!-- One or two sentences. What does this PR add or change, and why? -->

## How to test (testing instructions)
<!-- Step by step, so the reviewer can reproduce it. Name the seed account / role you used (e.g. admin@acme.test). -->
1.
2.
3. Expected result:

## Screenshots (required for frontend changes)
<!-- Loading / empty / error / success states where relevant. Desktop and 375 px width. Backend-only PR: paste the Swagger or curl request and response instead. -->

## Acceptance criteria
<!-- Copy them from the issue and tick them. -->
- [ ]

## Author checklist
- [ ] I reviewed my own diff on GitHub
- [ ] No `console.log`, commented-out code, unused code or `any`; no secrets committed
- [ ] `lint` and `build` pass locally (tests too, if the issue asks)
- [ ] Docs / API contract / OpenAPI updated if behaviour changed
- [ ] Commits and PR title follow Conventional Commits
- [ ] Only the files listed in the issue ("Expected files / modules") were changed
- [ ] Reviewer requested (the other intern), label `review-required` added, mentor added

## Reviewer checklist (the other intern)
- [ ] I ran the branch and followed the testing instructions
- [ ] Every acceptance criterion is met
- [ ] Scope: nothing unrelated in the diff; PR is small enough to review
- [ ] Architecture: logic in the right layer; no duplicated logic
- [ ] Security: organization scoping, permission checks in the backend, input validated
- [ ] UX (frontend): loading, empty and error states; works at 375 px
- [ ] Readability: clear names, no dead code
- [ ] All my comments are resolved

## Mentor approval
- [ ] Approved by the mentor, merge with **squash** into `develop`
