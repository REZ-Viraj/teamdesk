# 10 – Design System, Interaction Spec and Visual Prototype

> This is the **visual source of truth**. Open the clickable prototype, click through every screen, then build the real app to match it.
> **Prototype:** [`docs/prototype/index.html`](prototype/index.html) — one self-contained file, mock data only, no backend. Double-click it, or `open docs/prototype/index.html`.
>
> Related documents: wireframes and screen content → [05 – UI/UX design](05-ui-ux-design.md); rules and API → [01 Requirements](01-requirements.md), [04 API contract](04-api-contract.md); where files live → [02 Architecture](02-architecture.md).

## 1. How to use the prototype

| Task | How |
|---|---|
| Log in as an **Admin** | `admin@acme.test` / `Password123` |
| Log in as a **Member** | `mike@acme.test` / `Password123` |
| Switch role without logging out | **Prototype** pill (bottom-left) → *Viewing as* |
| See **loading / empty / error** states | **Prototype** → *Data state* (Normal / Loading / Empty / Error) |
| See an **optimistic update roll back** | Set *Error*, then change a task's status in the table |
| See a **save error** | Put the word `fail` in a task title and click Create |
| Start over | **Prototype** → *Reset mock data* |
| See a brand-new organization | Register a new account (it starts in the *Empty* state) |

The *Prototype* pill and panel are review tools. **Do not build them** in the real app.
The prototype supports light and dark (`prefers-color-scheme`); the **MVP ships light only** — dark is optional issue #54.

## 2. What the prototype adds to / clarifies in earlier docs

| Topic | Decision |
|---|---|
| Registration | Fields: Full name, **Organization name**, Email, Password, **Confirm password**. The API needs `organizationName` ([04](04-api-contract.md#2-post-authregister--public)). `confirm password` is validated **in the browser only** (Zod `refine`) and is **never sent** to the API |
| Sidebar label | **Members** (route stays `/users`; the prototype accepts both) |
| Task dialog "Project" field | Shown **read-only** — a task cannot move between projects in the MVP (the project comes from the URL) |
| Dashboard | Adds a *Welcome* header and a *Projects* summary row (up to 3 cards with progress). The 4 stat cards are the same as [US-D1](01-requirements.md#us-d1-dashboard-overview--must) |
| Project list | **Table** on every width (it gets fewer columns on mobile). No card/table toggle |
| Pagination size | 10 rows per page everywhere |
| Task/Project sorting | Fixed default sort in the MVP UI (`updatedAt` desc for tasks, `createdAt` desc for projects). The API already supports `sortBy`; sort controls are optional |

## 3. Navigation and information architecture

```
Public                          Authenticated (app shell: Sidebar + Header)
─────────                       ───────────────────────────────────────────
/login                          Dashboard   /dashboard
/register                       Projects    /projects
                                  └─ Project details   /projects/[projectId]
                                       └─ Task details /tasks/[taskId]      (opened from the task list or dashboard)
                                Members     /users
```
- Sidebar (3 items): **Dashboard · Projects · Members**. "Projects" stays highlighted on project and task pages.
- Header: hamburger (<1024 px), organization name, user menu (name, role badge → *Log out*).
- Task create/edit, project create/edit, add member, all confirmations: **dialogs** (shadcn `Dialog` / `AlertDialog`). Member details: dialog/side sheet. No extra pages.
- Breadcrumb: a single "‹ Parent" link above the page title (Projects → project → task).

### User flows

```
First visit     Register ─▶ (auto login) ─▶ Dashboard (empty state) ─▶ Create project ─▶ Create task
Returning       Login ─▶ Dashboard ─▶ Projects ─▶ Project ─▶ filter/search ─▶ Task details ─▶ comment
Work a task     Project list ─▶ change status inline (optimistic) ─▶ toast "Status updated"
Admin: team     Members ─▶ Add member ─▶ dialog ─▶ toast ─▶ row appears ─▶ ⋯ ─▶ Make admin / Deactivate (confirm)
Admin: projects Projects ─▶ ⋯ ─▶ Archive (confirm) ─▶ project becomes read-only (banner, no New task)
Expired login   any API 401 ─▶ cache cleared ─▶ /login?redirect=<path> ─▶ back to the page after login
```

## 4. Design system

### 4.1 Principles
1. Neutral surfaces, **one accent colour** (indigo). Colour is reserved for meaning: accent = primary action/selection, red = danger/overdue, status & priority colours.
2. Density like Linear/Jira-lite: 14 px text, 36 px controls, rows ≈ 52 px.
3. Everything is built from shadcn/ui parts + Tailwind utilities. **No custom CSS files** beyond `globals.css` tokens.
4. No gradients, no decorative animation. Only: skeleton shimmer, spinner, 120 ms hover transitions, dialog fade.

### 4.2 Colour tokens (light theme)

| Token (shadcn var) | Hex | Tailwind equivalent | Use |
|---|---|---|---|
| `--background` | `#ffffff` | `white` | Cards, header, sidebar, inputs |
| page background | `#fafafa` | `zinc-50` | App canvas behind cards |
| `--foreground` | `#18181b` | `zinc-900` | Primary text |
| `--muted` | `#f4f4f5` | `zinc-100` | Hover rows, skeleton, avatar bg |
| `--muted-foreground` | `#71717a` | `zinc-500` | Secondary text, placeholders |
| `--border` | `#e4e4e7` | `zinc-200` | Card/table/divider borders |
| `--input` | `#d4d4d8` | `zinc-300` | Input & button borders |
| `--primary` | `#4f46e5` | `indigo-600` | Primary buttons, links, active nav, focus ring |
| primary-soft | `#eef2ff` | `indigo-50` | Active nav item, Admin badge |
| `--destructive` | `#dc2626` | `red-600` | Delete/archive confirm, errors, overdue |
| success | `#16a34a` | `green-600` | Success toast accent |

**Status badges**

| Status | Label | Background → Text | Tailwind |
|---|---|---|---|
| `TODO` | To do | `#f4f4f5` → `#3f3f46` | `bg-zinc-100 text-zinc-700` |
| `IN_PROGRESS` | In progress | `#dbeafe` → `#1d4ed8` | `bg-blue-100 text-blue-700` |
| `IN_REVIEW` | In review | `#fef3c7` → `#92400e` | `bg-amber-100 text-amber-800` |
| `DONE` | Done | `#dcfce7` → `#166534` | `bg-green-100 text-green-800` |

**Priority** (icon + label, text colour only): Low `zinc-500` ↓ · Medium `blue-600` — · High `orange-600` ↑ · Urgent `red-600` ⚠ (lucide `ArrowDown`, `Minus`, `ArrowUp`, `AlertTriangle`).

**Contrast:** all text/background pairs above are ≥ 4.5:1; status is always conveyed by text too.

`globals.css` tokens for shadcn (HSL, put under `:root`):

```css
:root {
  --background: 0 0% 100%;       --foreground: 240 6% 10%;
  --card: 0 0% 100%;             --card-foreground: 240 6% 10%;
  --popover: 0 0% 100%;          --popover-foreground: 240 6% 10%;
  --primary: 243 75% 59%;        --primary-foreground: 0 0% 100%;
  --secondary: 240 5% 96%;       --secondary-foreground: 240 6% 10%;
  --muted: 240 5% 96%;           --muted-foreground: 240 4% 46%;
  --accent: 226 100% 97%;        --accent-foreground: 243 75% 59%;
  --destructive: 0 72% 51%;      --destructive-foreground: 0 0% 100%;
  --border: 240 6% 90%;          --input: 240 5% 84%;
  --ring: 243 75% 59%;           --radius: 0.5rem;
}
body { @apply bg-zinc-50 text-foreground; }
```

### 4.3 Typography
Font: **Inter** via `next/font/google`, fallback `ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`.

| Role | Size / weight | Tailwind |
|---|---|---|
| Page title (h1) | 24 px / 600, tight tracking | `text-2xl font-semibold tracking-tight` (`text-xl` on mobile) |
| Card / section title | 15 px / 600 | `text-[15px] font-semibold` |
| Dialog title | 17 px / 600 | `text-lg font-semibold` |
| Body, table, inputs | 14 px / 400 | `text-sm` |
| Strong body | 14 px / 500 | `text-sm font-medium` |
| Secondary / meta | 12–13 px, muted | `text-xs text-muted-foreground` |
| Stat number | 28 px / 600 | `text-3xl font-semibold` |
| Badge / label | 12 px / 500 | `text-xs font-medium` |

### 4.4 Spacing, sizing, radius, elevation

| Token | Value | Tailwind |
|---|---|---|
| Spacing scale (4 px base) | 4 · 8 · 12 · 16 · 20 · 24 · 32 · 48 | `1 2 3 4 5 6 8 12` — **use only these** |
| Page padding | 24 px (16 px on mobile) | `p-6 max-sm:p-4` |
| Content max width | 1200 px, centred | `mx-auto max-w-[1200px]` |
| Card padding | 16 px; header strip 14×16 | `p-4` |
| Gap between cards | 16 px | `gap-4` |
| Control height | 36 px default · 30 px small · 32 px icon button | `h-9` · `h-8` · `size-8` |
| Table row | ~52 px (cell `py-2.5 px-4`) | |
| Sidebar width | 240 px | `w-60` |
| Header height | 56 px | `h-14` |
| Radius | 6 px (badges' inner, menu items) · **8 px controls** · 12 px cards/dialogs · full for badges/avatars | `rounded-md` · `rounded-lg` · `rounded-xl` · `rounded-full` |
| Elevation | Cards `shadow-sm` + 1 px border · popovers/dialogs `shadow-lg` | |
| Focus | 2 px ring in primary, 2 px offset | `focus-visible:ring-2 ring-ring ring-offset-2` |
| Avatar | 24 px (tables) / 32 px (comments, member details), initials, `bg-muted border` | |

### 4.5 Components → shadcn/ui mapping

| UI part | shadcn / library | Notes |
|---|---|---|
| Buttons | `Button` (variants: default=primary, outline, ghost, destructive; sizes default/sm/icon) | Show `Loader2` spinner + disabled while pending |
| Inputs | `Input`, `Textarea`, `Label`, `Select`, date `<Input type="date">` | Wrapped by our `FormField` |
| Forms | `Form` (RHF) + `zodResolver` | Errors under the field |
| Dialogs | `Dialog` (create/edit forms), `AlertDialog` (confirmations), `Sheet` (mobile nav, member details) | Radix handles focus trap and `Esc` |
| Menus | `DropdownMenu` (user menu, row actions) | |
| Tables | `Table` primitives inside our generic `DataTable` | |
| Badges | `Badge` + our `StatusBadge`, `PriorityBadge`, `RoleBadge` | One implementation each |
| Cards | `Card` | |
| Loading | `Skeleton` | |
| Toasts | `Sonner` (`toast.success/error`) | Bottom-right, 4 s |
| Avatar | `Avatar` + `AvatarFallback` (initials) | |
| Icons | `lucide-react` | 16 px in buttons/menus, 20 px in empty states |

Components we build ourselves are listed in [05 §6](05-ui-ux-design.md#6-shared-component-inventory) (`DataTable`, `Pagination`, `SearchInput`, `FormField`, `ConfirmDialog`, `EmptyState`, `ErrorState`, badges, `PageHeader`, `AppShell`).

## 5. Responsive behaviour

| Breakpoint | Layout changes |
|---|---|
| **≥ 1024 px** (`lg`) | Sidebar visible (fixed 240 px). Dashboard: stat cards ×4, 2/3 + 1/3 grid, project cards ×3. Task details: two columns (description + comments · details panel 300 px) |
| **640–1023 px** (`sm`–`lg`) | Sidebar becomes a slide-over drawer opened by ☰ (with dark backdrop; closes on link click, backdrop, `Esc`). Stat cards ×2, dashboard and task details single column, project cards ×2 |
| **< 640 px** | Page padding 16 px. Search input full width, filters wrap two per row, **New task** full width. Tables hide *Assignee / Updated* (projects: *Description / Created*; members: *Email / Status / Joined*) and scroll horizontally **inside** the card. Dialogs become bottom sheets (full width, 92 vh max). Organization name hidden in header. Project cards ×1 |

Rules: the **page must never scroll sideways**; touch targets ≥ 32 px (prefer 36); text never smaller than 12 px.

## 6. Screen specifications

For layouts see the wireframes in [05 §5](05-ui-ux-design.md#5-screens); this section defines **behaviour**. "Toast" = success/error notification via Sonner.

### 6.1 Login (`/login`)
| Element | Behaviour |
|---|---|
| Email, Password | Validate on submit (and on blur after first submit). Email must look like an email; password required |
| **Sign in** button | Disabled + spinner "Signing in…" while the request runs. Success → toast "Welcome back, <first name>" → go to `redirect` param or `/dashboard` |
| API `401` | Banner above the form: **"Invalid email or password."** (never say which). Keep the email, clear nothing |
| API `403` | Banner "Account is deactivated." |
| **Register** link | → `/register` |
| Already logged in | Visiting `/login` redirects to `/dashboard` |

### 6.2 Register (`/register`)
| Field | Rule (Zod, mirrors API) |
|---|---|
| Full name | required, 2–100 |
| Organization name | required, 2–100 |
| Email | valid email, ≤ 255 |
| Password | 8–72, ≥ 1 letter and ≥ 1 digit (hint text under field) |
| Confirm password | must equal Password (**client-side only**) |

Submit → spinner "Creating account…" → success toast, redirect to `/dashboard` (user is ADMIN of the new organization; everything empty). API `409` → error under *Email*: "This email is already registered." API `400 details` → map to fields.

### 6.3 App shell
| Control | Behaviour |
|---|---|
| Sidebar link | Navigates; active item highlighted; on mobile the drawer closes |
| ☰ (mobile) | Opens sidebar drawer |
| User menu button | Opens menu (name, email, **Log out**). Click outside/`Esc` closes |
| **Log out** | `POST /auth/logout` → clear TanStack Query cache → toast "Logged out" → `/login` |

### 6.4 Dashboard (`/dashboard`)
| Element | Behaviour |
|---|---|
| Welcome | "Good morning/afternoon/evening, <first name>" + one-line subtitle with organization name |
| **New project** (ADMIN) | Opens *Project dialog* (create). Members see **View projects** link instead |
| Stat cards | Projects · Total tasks · Open tasks · Assigned to me (numbers only, not clickable) |
| Recently updated | 5 rows; click row → `/tasks/[id]`. "All projects" link → `/projects` |
| Tasks by status | 4 bars; width = count ÷ largest count; number at the right |
| Projects row | Up to 3 active projects: name, task-count badge, 2-line description, progress bar "x of y done"; whole card links to the project; "View all" → `/projects` |
| States | **Loading:** 4 skeleton cards + skeleton rows. **Empty:** "No tasks yet" + (ADMIN) *Create project*. **Error:** `ErrorState` with *Try again* |

### 6.5 Projects (`/projects`)
| Element | Behaviour |
|---|---|
| **New project** (ADMIN only) | Opens *Project dialog* |
| Search | Debounced 300 ms; filters by name; resets to page 1; value kept in URL `?q=` |
| Status filter | Active (default) · Archived · All → URL `?status=` ; resets page |
| Row | Name is a link → `/projects/[id]`. Columns: Name, Description (truncated), Status badge, Tasks, Created, ⋯ |
| ⋯ menu (ADMIN) | **Edit** → dialog. **Archive** → confirm dialog. (Archived row shows **Unarchive**, no confirm) |
| Pagination | 10/page, Previous / Next, "Showing 1–10 of 23 projects", "Page 1 of 3". Buttons disabled at ends. Page in URL `?page=` |
| Empty (no projects) | "No projects yet" + *Create project* (ADMIN) or "Ask an admin to create a project." (MEMBER) |
| Empty (filters) | "No projects match" + *Clear filters* |

**Project dialog** — Name (required, 2–80, unique per organization, case-insensitive → "A project with this name already exists."), Description (optional, ≤ 500). Buttons *Cancel* / *Create project* | *Save changes*. Success → toast "Project created/updated", dialog closes, list refreshes.
**Archive confirm** — title "Archive “<name>”?", text "The project becomes read-only…", destructive button *Archive project*. Success → toast "Project archived".

### 6.6 Project details (`/projects/[projectId]`)
| Element | Behaviour |
|---|---|
| ‹ Projects | Back to list |
| Header | Name + Active/Archived badge, description, "Created by … on …". ADMIN: **Edit**, **Archive/Unarchive** |
| Archived banner | "This project is archived and read-only." — hides *New task*, edit/delete, status selects become static badges |
| Search (title) | Debounced 300 ms → `?q=` |
| Status / Priority / Assignee filters | Single-select with "All…" first option; assignee also has "Unassigned". Each change updates URL and resets `page` |
| **Clear** | Appears when any filter is active; removes all filters |
| **New task** | Opens *Task dialog* (create) |
| Title cell | Link → `/tasks/[id]` |
| **Status select** (inline) | Enabled for ADMIN / creator / assignee. Change = **optimistic** update + toast "Status updated"; on API error revert + toast "Couldn’t update status. Reverted." |
| Due date | `Mar 20, 2026`; overdue (past & not Done) = red text + "· Overdue"; none = "—" |
| ⋯ menu | **Edit** (ADMIN or creator) → Task dialog. **Delete** (ADMIN or creator) → confirm |
| Pagination | As in 6.5 (10/page). While a new page/filter loads, **keep old rows dimmed** (no flash of skeleton) |
| Empty (no tasks) | "No tasks yet" + *New task* |
| Empty (filters) | "No tasks match your filters" + *Clear filters* |
| Loading / Error | 6 skeleton rows / `ErrorState` inside the card (toolbar stays visible) |
| Unknown / other-org id | "Project not found" empty state with *Go to dashboard* (HTTP 404) |

### 6.7 Task dialog (create & edit)
Dialog (bottom sheet on mobile). Title shows "New task" or "Edit task" + the project name as subtitle.

| Field | Control | Rule |
|---|---|---|
| Title * | text input | required, 2–120, trimmed. Error: "Title must be 2–120 characters." |
| Description | textarea | optional, ≤ 2000 |
| Project | disabled input | read-only |
| Assignee | select | "Unassigned" + active members (`GET /users?isActive=true&limit=50`) |
| Status | select | default To do |
| Priority | select | default Medium |
| Due date | `<input type="date">` | optional, `YYYY-MM-DD` |

Buttons: **Cancel** (closes without saving; if the form is dirty, no confirm in the MVP) · **Create task** / **Save changes** (spinner "Saving…", all inputs disabled). On API `400 details` → errors under matching fields; `422` → under *Assignee*; other errors → toast "Couldn’t save task" and the dialog **stays open** with the user's input. Success → toast "Task created/updated", dialog closes, lists refresh. First invalid field gets focus.

### 6.8 Task details (`/tasks/[taskId]`)
| Element | Behaviour |
|---|---|
| ‹ <Project name> | Back to the project |
| **Edit** (ADMIN/creator) | Opens Task dialog (edit) |
| **Delete** (ADMIN/creator) | Confirm: "Delete this task? “<title>” and its comments will be permanently deleted." → toast "Task deleted" → project page |
| Description card | Pre-wrapped text; "No description" when empty |
| Details panel | Status (inline select, same rules as 6.6), Priority, Assignee, Due date (overdue styling), Project (link), Created by + date, Updated (relative, absolute in tooltip) |
| Comments | Oldest first, avatar + name + relative time (absolute in tooltip) + text. Trash icon for author/ADMIN → confirm "Delete this comment?" |
| Add comment | Textarea + live counter "n / 1000". **Comment** button disabled when blank/trimmed empty or > 1000. On submit the comment appears immediately (optimistic), counter resets, toast "Comment added". On error: remove it, keep the text, toast "Couldn’t post comment" |
| Archived project | Banner; edit/delete/status/comment form hidden |
| Loading / Empty comments / Error | Skeleton rows / "No comments yet. Start the conversation." / `ErrorState` in the comments card |
| Unknown id | "Task not found" empty state (404) |

### 6.9 Members (`/users`)
| Element | Behaviour |
|---|---|
| Search | Name or email, debounced, resets page |
| Name cell | Click → **Member details** dialog/sheet: avatar, name, email, role, status, joined, open tasks |
| **Add member** (ADMIN) | Dialog: Full name (2–100), Email (valid, unique → "This person is already a member."), Role (Member/Admin), Temporary password (8+, letter+digit). Success → toast "Member added" |
| ⋯ menu (ADMIN, **not on own row**) | **Make admin / Make member** → toast "Role updated". **Deactivate** → confirm "They will no longer be able to log in. Their tasks and comments are kept." → toast. **Reactivate** (no confirm) |
| Status | Active (green badge) / Deactivated (outline) |
| Pagination, loading, empty, error | As in 6.5 |

## 7. Cross-cutting interaction rules

### 7.1 Forms and validation
- Libraries: React Hook Form + Zod. One Zod schema per form in the feature's `schemas.ts`, **mirroring the API rules** (lengths, enums).
- Validate on **submit** first; after the first failed submit validate on change. Don't show errors for untouched fields.
- Error text is under the field, red, 12 px, `role="alert"`; the input gets a red border and `aria-invalid`.
- Required fields are marked `*` in the label. Optional fields say "Optional" in the hint if not obvious.
- Trim strings; send `null` (not `""`) to clear optional values.
- Submit buttons are disabled and show a spinner while pending (prevents double submits); the form keeps the user's values on error.

### 7.2 Loading, empty and error states

| State | Pattern |
|---|---|
| First load | **Skeletons** shaped like the final content (rows, cards). Never a full-page spinner |
| Refetch (filter/page change) | Keep previous data visible, **dimmed** (`opacity-55`), no skeleton |
| Mutation pending | Button spinner + disabled; list rows stay interactive |
| Empty | Icon (in a muted circle) + title + one sentence + (if allowed) primary action |
| Filtered empty | "No … match your filters" + *Clear filters* |
| Error | Icon in red-tinted circle, "Something went wrong", message, **Try again** (refetch) |
| 404 resource | "<Thing> not found" empty state + link back |
| 403 | Toast "You don't have permission to do that." (UI normally hides forbidden actions) |
| 401 | Clear cache, redirect to `/login?redirect=…` |

### 7.3 Notifications (toasts)
Bottom-right, auto-dismiss after 4 s, dismiss button, stack up to 3. Success = green accent bar, error = red, info = indigo. Copy list: [05 §8](05-ui-ux-design.md#8-toast-copy-consistency).

### 7.4 Confirmations (always for destructive actions)
`AlertDialog` with: specific title naming the thing, one-sentence consequence, **Cancel** (left) and a **destructive** button with a specific verb (*Delete task*, *Archive project*, *Deactivate*). Pending state on the confirm button. `Esc`/backdrop = cancel. Unarchive and Reactivate need no confirmation (reversible, non-destructive).

### 7.5 Search, filters and pagination
- **URL is the state:** `?q=…&status=…&priority=…&assignee=…&page=n`. Use `useSearchParams` + `router.replace` (no history entry per keystroke); reading the URL initialises the controls (refresh/share/back all work).
- Search debounce 300 ms; any filter/search change sets `page=1`.
- Page size 10 (`limit=10`). Show "Showing a–b of N <things>", "Page x of y", Previous/Next disabled at the ends. If the URL page is past the end, the API returns empty `data` → show the filtered-empty state (or clamp the page).
- Case-insensitive "contains" search on titles/names/emails.
- Changing project status filter or task filters never loses the typed search text.

### 7.6 Permission-aware UI
Hide controls the user cannot use (don't show disabled buttons), except the **status select**, which renders as a static badge when not allowed. Derive from one helper (`canEditTask`, `canChangeStatus`, `canDeleteTask`, `canDeleteComment` in `features/*/permissions.ts`) that mirrors [01 §4](01-requirements.md#4-roles-and-permissions). The API remains the enforcer.

### 7.7 Accessibility quick list
Visible focus ring; all icon buttons have `aria-label`; dialogs trap focus and restore it on close; inputs have labels; contrast ≥ 4.5:1; status/priority/overdue always include text. Full checklist: [05 §10](05-ui-ux-design.md#10-accessibility-checklist).

## 8. UI implementation guidelines (for the interns)

1. **Open the prototype next to your editor.** For every screen you build, compare spacing, text, states and behaviour side by side.
2. **Start from the tokens:** paste the `globals.css` block (§4.2), install Inter, then add shadcn components: `button input textarea label select dialog alert-dialog sheet dropdown-menu table badge card skeleton sonner avatar form`.
3. **Build shared components first** (Day 6): `AppShell`, `PageHeader`, `DataTable`, `Pagination`, `SearchInput`, `FormField`, `ConfirmDialog`, `EmptyState`, `ErrorState`, `StatusBadge`, `PriorityBadge`, `RoleBadge`, `UserAvatar`. Feature code composes these; it must not restyle them.
4. **No magic values:** use only the spacing/colour/size tokens in §4. If you need something new, ask — don't add a one-off.
5. **Status and priority** metadata (label, colour classes, icon) live in **one** `features/tasks/constants.ts` map, used by badges, selects and filters.
6. **Dates:** keep API dates as strings; format with one helper (`formatDate`, `formatRelative`, `isOverdue`) in `lib/format.ts`. Compare due dates as `YYYY-MM-DD` strings to avoid time-zone bugs.
7. **Don't copy the prototype's code.** It is plain JS written for speed of review. Reproduce the *look and behaviour* with React, Tailwind and shadcn.
8. **Responsive first check:** after every screen, open DevTools at 375 px and 1280 px.
9. **Definition of done for a screen:** matches prototype · all four states · permission-aware · keyboard usable · no console errors · no horizontal scroll at 375 px.

## 9. Sample mock data (one block per screen)

All blocks follow the [API contract](04-api-contract.md#3-shared-schemas) shapes, so the same data can be used for Storybook-style tests or MSW mocks. The prototype's full dataset (5 users, 4 projects, 31 tasks, 8 comments) is generated in the `seed()` function of `prototype/index.html`.

**Login / Register / App shell — `GET /auth/me`**
```json
{ "id": "u1", "email": "admin@acme.test", "fullName": "Alice Admin",
  "organization": { "id": "o1", "name": "Acme Corp" }, "role": "ADMIN" }
```

**Dashboard — `GET /dashboard`**
```json
{ "totals": { "projects": 3, "tasks": 28, "openTasks": 22, "assignedToMe": 1 },
  "tasksByStatus": { "TODO": 12, "IN_PROGRESS": 6, "IN_REVIEW": 4, "DONE": 6 },
  "recentTasks": [
    { "id": "t9", "title": "Pricing page layout", "description": null, "status": "IN_REVIEW", "priority": "HIGH",
      "dueDate": "2026-12-10", "project": { "id": "p1", "name": "Website Redesign" },
      "assignee": { "id": "u2", "fullName": "Mike Member" }, "createdBy": { "id": "u1", "fullName": "Alice Admin" },
      "createdAt": "2026-12-05T10:00:00.000Z", "updatedAt": "2026-12-08T13:05:00.000Z" } ] }
```

**Projects — `GET /projects?status=ACTIVE&page=1&limit=10`**
```json
{ "data": [
    { "id": "p1", "name": "Website Redesign", "description": "New marketing site for the Q2 launch.",
      "status": "ACTIVE", "taskCount": 13, "createdBy": { "id": "u1", "fullName": "Alice Admin" },
      "createdAt": "2026-10-24T09:00:00.000Z", "updatedAt": "2026-12-08T13:05:00.000Z" },
    { "id": "p2", "name": "Mobile App", "description": "Customer-facing iOS and Android app.",
      "status": "ACTIVE", "taskCount": 9, "createdBy": { "id": "u1", "fullName": "Alice Admin" },
      "createdAt": "2026-10-31T09:00:00.000Z", "updatedAt": "2026-12-08T12:00:00.000Z" } ],
  "meta": { "page": 1, "limit": 10, "total": 3, "totalPages": 1 } }
```

**Project details task list — `GET /projects/p1/tasks?status=TODO&page=1&limit=10`**
```json
{ "data": [
    { "id": "t2", "title": "Fix navigation on mobile", "description": "Menu does not close after tapping a link.",
      "status": "TODO", "priority": "MEDIUM", "dueDate": "2026-12-06",
      "project": { "id": "p1", "name": "Website Redesign" }, "assignee": null,
      "createdBy": { "id": "u2", "fullName": "Mike Member" },
      "createdAt": "2026-12-06T09:00:00.000Z", "updatedAt": "2026-12-07T11:00:00.000Z" } ],
  "meta": { "page": 1, "limit": 10, "total": 5, "totalPages": 1 } }
```

**Task dialog payload — `POST /projects/p1/tasks`** (and `PATCH /tasks/:id` with any subset)
```json
{ "title": "Design homepage hero", "description": "Use the new brand colours.",
  "status": "TODO", "priority": "HIGH", "dueDate": "2026-12-14", "assigneeId": "u2" }
```

**Task details — `GET /tasks/t1` and `GET /tasks/t1/comments?page=1&limit=20`**
```json
{ "id": "t1", "title": "Design homepage hero", "description": "Keep the hero under 600px tall.",
  "status": "IN_PROGRESS", "priority": "HIGH", "dueDate": "2026-12-14",
  "project": { "id": "p1", "name": "Website Redesign" },
  "assignee": { "id": "u2", "fullName": "Mike Member" }, "createdBy": { "id": "u1", "fullName": "Alice Admin" },
  "createdAt": "2026-12-07T14:04:00.000Z", "updatedAt": "2026-12-08T12:00:00.000Z" }
```
```json
{ "data": [
    { "id": "c1", "taskId": "t1", "body": "Please use the new brand colours.", "author": { "id": "u1", "fullName": "Alice Admin" },
      "createdAt": "2026-12-06T10:00:00.000Z", "updatedAt": "2026-12-06T10:00:00.000Z" },
    { "id": "c2", "taskId": "t1", "body": "Will do. First draft tomorrow.", "author": { "id": "u2", "fullName": "Mike Member" },
      "createdAt": "2026-12-07T09:30:00.000Z", "updatedAt": "2026-12-07T09:30:00.000Z" } ],
  "meta": { "page": 1, "limit": 20, "total": 2, "totalPages": 1 } }
```

**Members — `GET /users?page=1&limit=10`**
```json
{ "data": [
    { "id": "u1", "email": "admin@acme.test", "fullName": "Alice Admin", "role": "ADMIN", "isActive": true, "joinedAt": "2026-10-09T09:00:00.000Z" },
    { "id": "u2", "email": "mike@acme.test", "fullName": "Mike Member", "role": "MEMBER", "isActive": true, "joinedAt": "2026-10-14T09:00:00.000Z" },
    { "id": "u5", "email": "priya@acme.test", "fullName": "Priya Nair", "role": "MEMBER", "isActive": false, "joinedAt": "2026-11-18T09:00:00.000Z" } ],
  "meta": { "page": 1, "limit": 10, "total": 5, "totalPages": 1 } }
```

**Error example (every form's `400`)** — see [04 §1.3](04-api-contract.md#13-error-response-all-errors).

## 10. Acceptance checklist for the design (mentor)
- [ ] Every one of the 8 requested screens exists in the prototype (login, register, dashboard, projects, project details, task create/edit, task details, members).
- [ ] Each button in §6 does what the table says in the prototype.
- [ ] Loading, empty, error, success shown for every data screen (Prototype → Data state).
- [ ] Confirmation exists for delete task, delete comment, archive project, deactivate member.
- [ ] Prototype and real app compared at 1280 px and 375 px before sign-off on Day 7 and Day 10.
