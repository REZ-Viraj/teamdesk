---
id: 23
title: "feat(users): admin add member and role change (API and UI)"
day: 10
priority: P2
type: backend
labels: [P2, backend, day-10]
milestone: "Week 2 – Frontend and Integration"
assignee: B
reviewer: A
hours: 5
depends_on: [21, 22, 36]
stories: [US-U3, US-U4]
branch: feature/23-admin-creates-members-roles
pr_title: "feat(users): admin add member and role change (API and UI)"
---

## Description
This optional vertical slice lets an ADMIN manage the team end to end, in the API and in the UI. The API part adds contract endpoints 24 (`POST /users`, add a member with a temporary password) and 25 (`PATCH /users/:id`, change role or deactivate/reactivate) to the `users` module from #15, with rules that protect the organization (you cannot lock yourself out, and an organization always keeps an admin). The UI part adds the **Add member** dialog and a row menu to the Members page built in #36. Start only with mentor permission, after the P0/P1 work is done. See [the API contract: users](../docs/04-api-contract.md#47-users).

## Business context
Without this, an organization can only contain the people who were registered or seeded: admins cannot bring in teammates, fix a wrong role or switch off access when someone leaves. It is optional because the core task flow works without it.

## Technical requirements
1. Add to the existing `UsersModule`: `CreateUserDto` (same rules as register: `fullName` 2 to 100, `email` valid, lowercased and trimmed, `password` 8 to 72 with a letter and a digit, plus `role` which is **required**, `ADMIN` or `MEMBER`) and `UpdateUserDto` (optional `role`, optional `isActive` boolean).
2. **Contract endpoint 24, `POST /users` (ADMIN)**, returns `201` + `UserDto`:
   - No user with that email exists: create the user (bcrypt-hashed password) **and** the membership in this organization, in one transaction.
   - The user exists but is **not** in this organization: create only the membership. The supplied password is **ignored** (never overwrite someone's password).
   - The user is already a member of this organization: `409`, message `"User is already a member of this organization"`.
3. **Contract endpoint 25, `PATCH /users/:id` (ADMIN)**, returns `200` + `UserDto`:
   - Target must be a member of the caller's organization, otherwise `404` `"User not found"`.
   - Changing your **own** role or `isActive` returns `409` `"You cannot change your own role or status"`.
   - A change that would leave the organization with **no active admin** returns `409` `"The organization must keep at least one active admin"`. Do the check and the update inside one transaction.
   - `role` is stored on the membership, `isActive` on the user; update both in one transaction if both are sent. An empty body `{}` returns `200` with no change.
4. Use `@Roles('ADMIN')` from #22 on both endpoints (#22 is a dependency, so it is already merged).
5. Responses are `UserDto` (`id, email, fullName, role, isActive, joinedAt`), reusing the mapper from #15. Never return `passwordHash`.
6. Swagger decorators including `403` and `409` responses.
7. **UI, Add member dialog** (ADMIN only, on the Members page from #36): a "+ Add member" button opens a dialog with Full name, Email, Role (Member/Admin) and Temporary password. Use a Zod schema that mirrors contract endpoint 24, show field errors, disable the button with a spinner while pending, and show the toast "Member added" on success.
8. **UI, row menu** (ADMIN only, hidden on the admin's own row): **Make admin / Make member**, **Deactivate** (asks for confirmation with `ConfirmDialog`: "They will no longer be able to log in. Their tasks and comments are kept."), **Reactivate** (no confirmation). Each action shows a success toast; API `409` messages are shown as a toast or on the matching field.
9. After each mutation refresh the members list (invalidate the users queries). Members (non-admins) see neither the button nor the menu.

## References
- **Visual reference:** open the [clickable prototype](../docs/prototype/index.html) and read the [design system and interaction spec, section 6.9 Members](../docs/10-design-system-and-prototype.md#69-members-users) (match spacing, states and behaviour).
- [API contract: users, contract endpoints 24 and 25](../docs/04-api-contract.md#47-users)
- [API contract: tenant isolation and status codes](../docs/04-api-contract.md#16-tenant-isolation)
- [Requirements: US-U3 and US-U4](../docs/01-requirements.md)
- [Database design: users and organization_members](../docs/03-database-design.md#33-organization_members-junction-table-users--organizations)
- [Architecture: security checklist](../docs/02-architecture.md#7-security-checklist-reviewers-use-this)

## Implementation hints
- **Same email, other organization:** `User` is global; `OrganizationMember` ties a user to one organization with a role. Look up the user by email first, then decide between "create both" and "create only the membership".
- **Ignoring the password** for an existing user is a safety rule: otherwise an admin of organization A could take over an account that belongs to organization B. Say this in your PR.
- **`isActive` lives on the user**, not on the membership, so deactivating someone affects every organization they belong to. Fine for the MVP (one organization per user in the UI); mention it as a known limitation in the PR.
- **The "last admin" rule:** count active admins *after* applying the change, inside the transaction, and roll back (throw) if the count would be zero. Think about why checking before you open the transaction is weaker.
- The JWT guard from #21 already rejects deactivated users; you do not need extra code to "log them out". Test it to prove it.
- Reuse the password rule from the register DTO (#20) instead of copying the regex. A shared constant or decorator is fine; do not invent a base class for two uses.
- Keep the controller thin: all rules above belong in `UsersService`.
- **UI:** reuse `DataTable`, `RoleBadge`, `ConfirmDialog`, `FormField` and the toast helper from #28 and #29, and the current user from #31 to hide the menu on the admin's own row.

## Acceptance criteria
- [ ] As Alice (ADMIN), `POST /users` with a brand-new email returns `201` with `UserDto`; the new user can then log in with the temporary password (via `POST /auth/login`) and is listed in `GET /users`.
- [ ] The new user's email is stored lowercase and trimmed; the response has no `passwordHash`.
- [ ] `POST /users` for `bob@globex.test` (exists in another organization) returns `201`, a membership is created in Acme, and Bob's **old** password still works while the password sent in the request does **not** (check by logging in).
- [ ] `POST /users` for `mike@acme.test` (already a member) returns `409` with `"User is already a member of this organization"`.
- [ ] `POST /users` with a missing `role`, `role: "OWNER"`, a weak password or an invalid email returns `400` with `details`.
- [ ] As Mike (MEMBER), `POST /users` and `PATCH /users/:id` return `403`.
- [ ] `PATCH /users/<Mike>` with `{ "role": "ADMIN" }` returns `200` with `role: "ADMIN"`, and Mike gets access to admin endpoints on his next request without re-login.
- [ ] `PATCH /users/<Mike>` with `{ "isActive": false }` returns `200` with `isActive: false`.
- [ ] After deactivation, Mike's existing cookie returns `401` on the next request, and a new login attempt returns `403` `"Account is deactivated"`.
- [ ] `PATCH /users/<Mike>` with `{ "isActive": true }` lets Mike log in again.
- [ ] Alice patching **her own id** with `{ "role": "MEMBER" }` or `{ "isActive": false }` returns `409` `"You cannot change your own role or status"` and nothing changes.
- [ ] With Alice as the only admin, no request can end up with zero active admins; the check exists in the service and the PR explains why it matters even though self-change is blocked (two admins demoting each other at the same time).
- [ ] `PATCH` with an Acme user id as Bob, or with a random valid UUID, returns `404` `"User not found"`; a malformed id returns `400`; `{ "role": "BOSS" }` returns `400`.
- [ ] Sending a body with an unknown field (`{ "email": "x@y.z" }`) returns `400`.
- [ ] If the membership insert fails, no orphan user remains (explain the transaction in the PR).
- [ ] UI: as Alice, "+ Add member" creates a member (dialog closes, toast "Member added", new row appears after the refresh); a duplicate email shows the API `409` message and keeps the dialog open.
- [ ] UI: the row menu changes a role (badge updates), deactivates after a confirmation (row shows "Inactive") and reactivates without one; Alice's own row has no menu.
- [ ] UI: as Mike (MEMBER) the "+ Add member" button and all row menus are not rendered.
- [ ] Screenshots of every new or changed screen (desktop and 375 px, including loading/empty/error states where relevant) are attached to the PR.
- [ ] PR description lists the exact requests (Swagger or curl) a reviewer can run to verify, with expected responses.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #23`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
Backend, create (extend the users module from #15):
- `backend/src/modules/users/dto/create-user.dto.ts` and `dto/update-user.dto.ts`

Backend, modify (append only; #15 is already merged):
- `backend/src/modules/users/users.controller.ts` and `users.service.ts`: add `POST /users` and `PATCH /users/:id` (with `@Roles('ADMIN')` from #22)

Frontend, create (after #36 is merged; do not edit #36's `api.ts` or `hooks.ts`):
- `frontend/src/features/users/admin-api.ts` (`createUser`, `updateUser`) and `use-member-mutations.ts` (`useCreateUser`, `useUpdateUser`)
- `frontend/src/features/users/add-member-schema.ts` (Zod schema)
- `frontend/src/features/users/components/AddMemberDialog.tsx` and `MemberRowMenu.tsx`

Frontend, modify (small edit, after #36 is merged): the members page and table from #36 under `frontend/src/app/(app)/users/` and `frontend/src/features/users/components/`, only to render the "+ Add member" button and an actions column.

Do not touch: `jwt.strategy.ts` and auth files (#20, #21), tasks and comments modules, the list and details code from #15 and #36 beyond the edits above.

## Out of scope
- Invitation emails and password reset (not in the MVP).
- Removing a member from an organization, or deleting a user (users are only deactivated).
- Changing a user's name or email.
- The members list, search and details view (already built in #36), and the assignee picker.
