---
id: 25
title: "docs(backend): Swagger audit against openapi.yaml"
day: 5
priority: P1
type: documentation
labels: [P1, documentation, day-5, good-first-issue]
milestone: "Week 1 – Backend and Architecture"
assignee: B
reviewer: A
hours: 1.5
depends_on: [22, 24]
stories: []
branch: feature/25-swagger-audit-openapi
pr_title: "docs(backend): Swagger audit against openapi.yaml"
---

## Description
The frontend developers (you, next week) will build against the API contract, not against the backend source code. So the Swagger page your NestJS app serves must say **exactly** what the contract says; if it does not, someone will build the wrong thing. In this issue you compare what the running API documents with the contract file, endpoint by endpoint, and fix the differences. It covers the 23 endpoints that are in scope (contract endpoints 1 to 23); endpoints 24 and 25 belong to the optional issue #23. See [the contract](../docs/04-api-contract.md) and [openapi.yaml](../docs/openapi.yaml).

## Business context
The frontend is built against the API contract, not against the backend source. If Swagger says something different from the contract, someone builds the wrong screen. This audit makes the running API trustworthy before Week 2 starts.

## Technical requirements
1. Start the backend and open `http://localhost:4000/api/docs` (Swagger UI). Download the generated JSON from `http://localhost:4000/api/docs-json`.
2. Compare it with `docs/openapi.yaml` and with `docs/04-api-contract.md` for **the 23 endpoints in scope** (contract endpoints 1 to 23). List endpoints 24 and 25 as `optional, only if #23 was done`, and audit them only if #23 was merged. For each endpoint check:
   - path and HTTP method
   - path/query parameters: names, types, defaults, allowed values, limits
   - request body fields: required or optional, types, min/max lengths, enums, nullable
   - response codes (success and every error code listed in the contract) and response schemas
   - authentication (public endpoints are not marked as needing a cookie; the others are)
3. Make sure `@ApiCookieAuth` (or the equivalent global setup) is present so Swagger knows the cookie `teamdesk_token` is used.
4. Make sure the shared error response (`statusCode, error, message, details?, path, timestamp`) and the pagination wrapper (`data`, `meta`) are documented as reusable schemas, not described differently on each endpoint.
5. Fix every difference. **Default:** change the Swagger decorators/DTO annotations to match the contract. If you believe the **contract** is wrong, do not edit it quietly: open an issue labelled `api-change`, get the mentor's approval, then update `docs/04-api-contract.md` **and** `docs/openapi.yaml` together in the same PR (see the contract change process).
6. Put the audit result in the PR description as a table with one row per endpoint (see Acceptance criteria).

## References
- [API contract: all endpoints](../docs/04-api-contract.md#4-endpoints)
- [API contract: conventions, errors, pagination](../docs/04-api-contract.md#1-conventions)
- [API contract: contract change process](../docs/04-api-contract.md#5-contract-change-process)
- [OpenAPI file](../docs/openapi.yaml)
- [Requirements: non-functional "Docs" row](../docs/01-requirements.md#5-non-functional-requirements)
- [Code quality: backend rule 3 (DTOs with Swagger)](../docs/07-code-quality-standards.md#4-backend-rules)

## Implementation hints
- **Work systematically.** Keep Swagger UI on one side and `openapi.yaml` on the other and go through the endpoint table from 1 to 23. Tick as you go.
- **Handy tools (optional):** `curl -s localhost:4000/api/docs-json | jq '.paths | keys'` lists all documented paths. Pasting both YAML/JSON files into the online Swagger Editor is another quick way to see them side by side.
- **Frequent gaps:** missing `@ApiProperty` on DTO fields (field absent in Swagger), enum values shown as plain strings, optional fields shown as required, `204` documented as `200`, query DTO fields without `@ApiPropertyOptional`, missing `@ApiBearerAuth`/cookie auth on controllers, and error responses that are not documented at all.
- **Nullable fields** (`description`, `dueDate`, `assigneeId`) need `nullable: true` in the Swagger annotation, otherwise the frontend team will think `null` is not allowed.
- Be strict about numbers: "contract endpoint 13" is the task list; do not confuse it with issue #13. Use the contract's numbering in your table.
- Anything surprising you find is a **learning moment**: write it in the PR (what the difference was and why it mattered).

## Acceptance criteria
- [ ] The PR description contains a checklist table with **23 rows** (contract endpoints 1 to 23, plus two final rows for endpoints 24 and 25 marked `optional, only if #23 was done`) and columns: `# | Method + path | Params | Request body | Response codes | Schemas | Auth | Result (OK / fixed / contract change)`.
- [ ] Every in-scope row is ticked **OK** or **fixed**; no row is left unexplained.
- [ ] Every path in `/api/docs-json` that is not in the contract (and vice versa) is listed with a decision. Note: Nest includes the global prefix `/api/v1` in the paths while `openapi.yaml` puts it in `servers`; that single difference is expected and does not count as a bug. Missing paths for endpoints 24 and 25 are expected when #23 was not done.
- [ ] All query parameters of contract endpoints 7, 13, 19 and 22 are visible in Swagger UI with their types, defaults and enums (for example `sortBy`, `order`, `status`, `isActive`).
- [ ] Request body schemas show the contract's limits (for instance task `title` 2 to 120, comment `body` 1 to 1000, project `name` 2 to 80, password 8 to 72).
- [ ] Every endpoint documents each error code the contract lists for it (`400`, `401`, `403`, `404`, `409`, `422` as applicable), using the shared error schema.
- [ ] Endpoints that return no body (contract endpoints 4 `POST /auth/logout`, 18 `DELETE /tasks/:id`, 21 `DELETE /comments/:id`) document `204` with no schema.
- [ ] Contract endpoints 1, 2 and 3 are shown as public (no lock icon); all others show cookie authentication.
- [ ] Login and register document the `Set-Cookie` header in the response.
- [ ] Contract endpoints that need ADMIN (8, 10, 11, 12, and 24, 25 only if #23 was done) mention it in their summary or description and show `403`.
- [ ] Trying three endpoints from Swagger UI after logging in through it (for example `GET /projects`, `POST /projects/{id}/tasks`, `GET /users`) works with the cookie and the responses match the documented schemas.
- [ ] If the contract was changed: the `api-change` issue is linked, the mentor approved it, and `docs/04-api-contract.md` and `docs/openapi.yaml` changed **together** with the code in this PR.
- [ ] `docs/openapi.yaml` and the contract are still consistent with each other (no one-sided edit).
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #25`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
Modify (decorator and DTO annotation fixes only, grouped in small commits per module):
- `backend/src/modules/*/dto/*.dto.ts`: `@ApiProperty` / `@ApiPropertyOptional`, limits, enums, `nullable`
- `backend/src/modules/*/*.controller.ts`: `@ApiOkResponse`, error responses, `@ApiCookieAuth`, summaries
- `backend/src/main.ts`: Swagger setup (cookie auth, shared error and pagination schemas) only if needed
- `docs/04-api-contract.md` and `docs/openapi.yaml`: only through the `api-change` process, always together in the same PR

Create: nothing is required; the audit table goes into the PR description.

Do not touch: business logic in services, guards and strategies, and any `frontend/` file. Others are working on the frontend at the same time, so keep this PR small and merge it quickly.

## Out of scope
- Adding new endpoints or behaviour, including endpoints 24 and 25 (optional #23).
- Rewriting the contract style or generating TypeScript types from OpenAPI.
- Changing application logic, except where a Swagger decorator needs a small DTO annotation fix.
- Contract changes without the `api-change` process and mentor approval.
