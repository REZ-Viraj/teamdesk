---
id: 28
title: "feat(frontend): shared table, pagination and state components"
day: 6
priority: P0
type: frontend
labels: [P0, frontend, day-6]
milestone: "Week 2 – Frontend and Integration"
assignee: B
reviewer: A
hours: 3.5
depends_on: [4]
stories: [US-P1, US-T1, US-U1, US-TD2]
branch: feature/28-shared-table-pagination-state
pr_title: "feat(frontend): shared table, pagination and state components"
---

## Description
Projects, tasks, users and comments are all shown as lists, and every list needs the same things: a table, page controls, a search box, a loading skeleton, an empty message, an error message with retry, and coloured badges. If each screen builds its own, we get copy-paste and inconsistent looks. This issue builds those pieces **once** as reusable, typed components in `components/shared`, so later issues (#32 to #37) only assemble them. See the [shared component inventory](../docs/05-ui-ux-design.md#6-shared-component-inventory) and the [design tokens](../docs/05-ui-ux-design.md#3-design-tokens).

## Business context
Projects, tasks, users and comments are all lists, and every list needs the same table, paging, search, loading, empty and error handling. Building these pieces once keeps the screens consistent and saves both interns from copy-paste in #32 to #37.

## Technical requirements
1. `components/shared/DataTable.tsx`: generic `DataTable<T>` (a table that works for any row type).
   - Props: `columns` (config array: `id`, `header`, `cell: (row: T) => ReactNode`, optional `className` for responsive hiding), `data: T[]`, `getRowId: (row: T) => string` (stable keys, never the array index), `isLoading`, `isFetching`, `emptyState?: ReactNode`, `onRowClick?: (row: T) => void`.
   - `isLoading` shows skeleton rows (use `TableSkeleton`); `isFetching` with existing data keeps the rows visible but dimmed (reduced opacity) so there is no flicker; empty data shows `emptyState`.
   - The table sits in a container with horizontal scroll so the page itself never scrolls sideways.
2. `components/shared/Pagination.tsx`: props `page`, `totalPages`, `total`, `onPageChange`. Shows "Prev", "Page X of Y" and "Next" plus the total; Prev disabled on page 1, Next disabled on the last page.
3. `components/shared/SearchInput.tsx` using a new `hooks/useDebounce.ts`: types update the visible text instantly but call `onChange` only after about 300 ms of silence. Has a label or `aria-label`.
4. `EmptyState` (`icon`, `title`, `description?`, `action?`), `ErrorState` (`message`, `onRetry`, with a **Try again** button), `TableSkeleton` and `CardSkeleton` (built on the shadcn `Skeleton`).
5. `StatusBadge`, `PriorityBadge`, `RoleBadge`. Labels, colours and icons come from **one central map each**, following the design tokens: `To do / In progress / In review / Done`; `Low / Medium / High / Urgent` with the arrow/minus/alert icons; `Admin / Member`. Badges always contain text, never colour alone.
6. Shared value types `Role`, `TaskStatus`, `TaskPriority` (string unions matching the API contract) in `frontend/src/lib/domain-types.ts`, used by the badges and later by feature types. Do not redefine them elsewhere.
7. A temporary showcase page `app/dev/components/page.tsx` that renders every component in every state with **fake local data** (no API calls). It must return `notFound()` when `NODE_ENV === 'production'`. It is removed during the cleanup issues (#45 and #48).
8. No `any` anywhere. Use shadcn components already installed in #04.

## References
- **Visual reference:** open the [clickable prototype](../docs/prototype/index.html) and read the [design system and interaction spec](../docs/10-design-system-and-prototype.md) (match spacing, states and behaviour).
- [UI design: shared component inventory](../docs/05-ui-ux-design.md#6-shared-component-inventory)
- [UI design: status and priority badges](../docs/05-ui-ux-design.md#31-status-badges)
- [UI design: design principles (four states)](../docs/05-ui-ux-design.md#1-design-principles)
- [UI design: accessibility checklist](../docs/05-ui-ux-design.md#10-accessibility-checklist) and [responsive behaviour](../docs/05-ui-ux-design.md#9-responsive-behaviour)
- [Architecture: frontend naming conventions](../docs/02-architecture.md#48-naming-conventions-frontend)
- [Code quality: frontend rules](../docs/07-code-quality-standards.md#5-frontend-rules)
- [API contract: pagination meta](../docs/04-api-contract.md#14-pagination-all-list-endpoints)

## Implementation hints
- **Generics in React:** `function DataTable<T>(props: DataTableProps<T>)` lets one component keep the type of its rows. Define `Column<T>` as a type with a `cell` function that receives a `T`; then the compiler checks every column for you. This is the best habit in the whole issue.
- **Dim, do not blank:** TanStack Query (used later) tells you `isLoading` (first load, no data yet) and `isFetching` (any request in flight). Showing a skeleton for `isFetching` would make the table flash on every page change; dimming the old rows avoids that.
- **Debounce in plain words:** wait until the user stops typing before doing work. Keep two values: the text shown in the input, and the delayed value passed to `onChange`. A `useDebounce(value, delay)` hook returning the delayed value is a classic small hook; clean up the timer in the `useEffect` return.
- **Centralised maps:** `const STATUS_CONFIG: Record<TaskStatus, { label: string; className: string }>`: one place for labels and colours. If the design changes, you edit one line.
- **Keyboard access to clickable rows:** a plain `<tr onClick>` cannot be reached with `Tab`. Give clickable rows `tabIndex={0}` and handle `Enter`; the feature screens will also put a real link on the title.
- **Skeletons** should have roughly the same size as the real content so the page does not jump when data arrives.
- Look at how shadcn builds components (they live in your repo, you can read them) and copy the style of props and `className` merging (`cn`).
- This is a large issue: commit often in small steps (one component per commit) and open the PR when everything is in the showcase.

## Acceptance criteria
- [ ] On `/dev/components` (dev server) `DataTable` is shown in four states: loading (skeleton rows, no data), populated, fetching (rows visible but dimmed, no layout jump) and empty (custom empty state shown).
- [ ] The same `DataTable<T>` renders two **different** row types (for example fake tasks and fake users) with full type checking; passing a column that reads a property that does not exist on the row type is a compile error.
- [ ] Clicking a row calls `onRowClick` with that row; pressing `Enter` on a keyboard-focused row does the same. When `onRowClick` is not given, rows are not clickable and show no pointer cursor.
- [ ] Rows use `getRowId` for React keys (no `key={index}`).
- [ ] With a table wider than the viewport, the **table container** scrolls horizontally and the page does not; at 375 px there is no page-level horizontal scrollbar.
- [ ] `Pagination` with `page=1, totalPages=3, total=25` shows "Page 1 of 3" and the total, with Prev disabled; on page 3 Next is disabled; clicking Next/Prev calls `onPageChange` with the new page number. With `totalPages=0` it renders nothing.
- [ ] `SearchInput`: typing "login" quickly calls `onChange` **once** with `"login"` about 300 ms after the last keystroke (show a counter in the showcase); the input text updates immediately.
- [ ] `EmptyState` shows icon, title, optional description and an optional action button; without `action` no button appears.
- [ ] `ErrorState` shows the message and a **Try again** button that calls `onRetry`.
- [ ] `TableSkeleton` and `CardSkeleton` render without any data and respect the number of rows/cards passed in.
- [ ] `StatusBadge` shows the four labels exactly (`To do`, `In progress`, `In review`, `Done`) and `PriorityBadge` shows the four priorities (`Low`, `Medium`, `High`, `Urgent`) with their icons; `RoleBadge` shows `Admin` and `Member`. In each badge the meaning is also readable as text (check with a greyscale screenshot).
- [ ] Each badge's labels and colours come from a single typed map (`Record<TaskStatus, ...>`), so adding a new enum value without a map entry is a compile error.
- [ ] Contrast: badge text is readable against its background (at least 4.5:1); check one with browser devtools.
- [ ] `Role`, `TaskStatus` and `TaskPriority` are defined only in `lib/domain-types.ts`. If #26 has also touched shared types, resolve the overlap by reusing, not duplicating.
- [ ] In a production build (`npm run build && npm start`), `/dev/components` shows the not-found page.
- [ ] No component exceeds roughly 150 lines; no `any`, no `console.log`, no inline `style` except dynamic values.
- [ ] Screenshots of every new or changed screen (desktop and 375 px, including loading/empty/error states where relevant) are attached to the PR.
- [ ] Code follows the [Definition of Done](../docs/07-code-quality-standards.md#7-definition-of-done) (lint + build pass, no `any`, no `console.log`).
- [ ] PR links this issue (`Closes #28`), has the template filled, is reviewed by the other intern and approved by the mentor.

## Expected files / modules
Create:
- `frontend/src/components/shared/DataTable.tsx`, `Pagination.tsx`, `SearchInput.tsx`
- `frontend/src/components/shared/EmptyState.tsx`, `ErrorState.tsx`, `TableSkeleton.tsx`, `CardSkeleton.tsx`
- `frontend/src/components/shared/StatusBadge.tsx`, `PriorityBadge.tsx`, `RoleBadge.tsx`
- `frontend/src/hooks/useDebounce.ts`
- `frontend/src/lib/domain-types.ts` (`Role`, `TaskStatus`, `TaskPriority`)
- `frontend/src/app/dev/components/page.tsx` (temporary showcase, removed in #45 and #48)

Modify:
- Nothing shared. Add shadcn primitives (for example `skeleton`, `table`) as new files under `frontend/src/components/ui/` if they are not installed yet.

Do not touch: `ConfirmDialog`, `FormField` and the toast helper (#29, owned by Intern A), `lib/api-client.ts` and `lib/types.ts` (#26), `components/layout/` (#27).

## Out of scope
- Data fetching, feature hooks and real data (later issues).
- Dialogs, form fields and toast helpers (#29).
- Table sorting by clicking headers, row selection, column resizing.
- `FilterSelect` and `StatusSelect` (added with the task screens).
- Deleting `/dev/components` (happens in #45 and #48).
