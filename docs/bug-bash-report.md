# TeamDesk – Bug Bash Report

## Test Results

### 1. Register with existing email
- [x] Tested
- Tester: Admin
- Result: OK
- Evidence: UI displayed `This email is already registered.`

### 2. Login with wrong password / deactivated user
- [x] Tested
- Tester: Admin
- Result: OK
- Evidence: Wrong password displayed `Invalid email or password`. Deactivated Mike displayed `Account is deactivated`.

### 3. Cross-organization project access
- [x] Tested
- Tester: Admin
- Result: OK
- Evidence: Opened a Globex project URL while logged in as Acme admin. UI displayed `Project not found`.

### 4. Member cannot create projects
- [x] Tested
- Tester: Member (Mike)
- Result: OK
- Evidence: New Project button hidden. Swagger POST `/api/v1/projects` returned HTTP 403: `Only administrators can perform this action`.

### 5. Member cannot edit another user's task
- [x] Tested
- Tester: Member (Mike)
- Result: OK
- Evidence: Edit button hidden. Swagger PATCH `/api/v1/tasks/36e76cef-fca1-4e35-b413-3cf2b1c4ea7d` returned HTTP 403: `You can only edit tasks you created`.

### 6. Member task status permissions
- [x] Tested
- Tester: Member (Mike)
- Result: OK
- Evidence: Assigned task status update succeeded; unrelated task status update was blocked.

### 7. Archived project restrictions
- [x] Tested
- Tester: Admin
- Result: OK
- Evidence: New Task action hidden. Swagger POST `/api/v1/projects/55f4fdbd-a42d-4699-9e87-488abdcd11de/tasks` returned HTTP 409: `Project is archived`. Editing and comment API checks were not separately captured.

### 8. Filters, search, pagination, refresh and browser Back
- [x] Tested
- Tester: Admin
- Result: OK
- Evidence: Page 2 persisted after refresh. Status filter reset to page 1. Browser Back retained the filter. Search results updated while typing.

### 9. Filter resets page and search is debounced
- [x] Tested
- Tester: Admin
- Result: OK
- Evidence: Changing the status filter reset pagination to page 1. Search updated automatically without pressing Enter.

### 10. Page 99 list shows empty state, not crash
- [x] Tested
- Tester: Admin
- Result: OK
- Evidence: Empty state displayed. Pagination showed Page 99 of 2.

### 11. Very long task title/description does not break layout
- [x] Tested
- Tester: Admin
- Result: OK
- Evidence: Long title and description displayed without overlap.

### 12. Assign task to user then deactivate user
- [x] Tested
- Tester: Admin
- Result: OK
- Evidence: Existing tasks retained Mike as assignee; inactive Mike unavailable in New Task dropdown.

### 13. Optimistic status change rolls back when API rejects
- [ ] Tested
- Tester: Admin
- Result: Not verified
- Evidence: Offline test did not confirm rollback. Needs further investigation.

### 14. Double-click Submit does not create duplicates
- [x] Tested
- Tester: Admin
- Result: OK
- Evidence: Double-click test created only one task.

### 15. Token expiry redirects to login
- [x] Tested
- Tester: Admin
- Result: OK
- Evidence: Deleted `teamdesk_token` cookie in DevTools; next action redirected to login.

### 16. 375px viewport responsiveness
- [x] Tested
- Tester: Admin
- Result: OK
- Evidence: No horizontal scrolling; New Task dialog usable and Create Task button visible.

### 17. Browser console free of errors/warnings
- [ ] Partially verified
- Tester: Admin
- Result: Warnings not separately verified
- Evidence: No red console errors observed during the demo path.

## Summary

- Total checklist items: 17
- Confirmed OK: 14
- Needs investigation: 1 (Test 13)
- Partially verified: 1 (Test 17)
- Additional coverage note: Test 7 editing and comment API checks were not separately captured.
- No bug issue number has been assigned for Test 13 yet.
