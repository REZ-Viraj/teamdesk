# 05 – UI / UX Design

> Wireframes are intentionally low-fidelity (ASCII). You choose exact spacing/colours using Tailwind + shadcn/ui defaults, but **layout, content, states and behaviour must match this document**. Reviewers check the screens against it.

## 1. Design principles

1. **Clarity over decoration** — a work tool: dense but readable, neutral colours, colour only to encode meaning (status, priority, danger).
2. **Every screen has four states:** loading (skeleton), empty, error (with retry), and populated. Implementing only the populated state is a failed acceptance criterion.
3. **Immediate feedback** — each mutation shows a toast (success or error); buttons show a pending state and are disabled while submitting.
4. **Destructive actions confirm** — delete task, archive project, deactivate user.
5. **Don't show what the user can't do** — hide/disable controls according to role/ownership (the API still enforces it).
6. **Accessible by default** — labelled inputs, focus rings, keyboard-closable dialogs (shadcn/Radix gives most of this), colour is never the only signal.

## 2. Sitemap and routes

```
/login                         (public)
/register                      (public)
/dashboard                     Dashboard
/projects                      Projects list
/projects/[projectId]          Project details + task list
/tasks/[taskId]                Task details + comments
/users                         Organization members
/  → redirects to /dashboard
```
Unknown route → `not-found.tsx` ("Page not found" + link to dashboard).

Sidebar navigation: **Dashboard · Projects · Members** (the *Members* page lives at route `/users`; it is visible to everyone, the *Add member* controls are ADMIN-only).

> **Visual reference:** the clickable prototype and design system are in [10 – Design system and prototype](10-design-system-and-prototype.md). Where this document and the prototype differ in detail (e.g. Confirm-password field on Register, read-only Project field in the task dialog), **doc 10 wins**.

## 3. Design tokens

### 3.1 Status badges
| Status | Label | Tailwind (suggested) |
|---|---|---|
| TODO | To do | `bg-slate-100 text-slate-700` |
| IN_PROGRESS | In progress | `bg-blue-100 text-blue-700` |
| IN_REVIEW | In review | `bg-amber-100 text-amber-800` |
| DONE | Done | `bg-green-100 text-green-700` |

### 3.2 Priority badges
| Priority | Label | Tailwind (suggested) | Icon (lucide) |
|---|---|---|---|
| LOW | Low | `text-slate-600` | `ArrowDown` |
| MEDIUM | Medium | `text-blue-600` | `Minus` |
| HIGH | High | `text-orange-600` | `ArrowUp` |
| URGENT | Urgent | `text-red-600` | `AlertTriangle` |

Badges always contain **text** (not colour alone). Create **one** `StatusBadge` and **one** `PriorityBadge` component and reuse them everywhere (table, detail, dashboard, selects).

### 3.3 Other
- Overdue due date: `text-red-600` + "Overdue" text/tooltip, shown only when `dueDate < today` and status ≠ DONE.
- Dates: `Mar 14, 2026` for due dates; relative time ("2 hours ago") for updated/comments with the absolute time in a `title` tooltip.
- Radius/spacing: shadcn defaults. Font: system font stack or Inter.
- Light theme required; dark theme optional (US-X6).

## 4. App shell (all authenticated pages)

```
┌───────────────────────────────────────────────────────────────────────────┐
│ ☰  TeamDesk                                  Acme Corp     (AA) Alice ▾  │  ← Header
├───────────────┬───────────────────────────────────────────────────────────┤
│ ▣ Dashboard   │  Page title                              [ Primary action ]│
│ ▤ Projects    │  ─────────────────────────────────────────────────────────│
│ ◉ Members     │                                                           │
│               │   page content                                            │
│               │                                                           │
│               │                                                           │
└───────────────┴───────────────────────────────────────────────────────────┘
```
- **Header:** hamburger (mobile only), app name, organization name, user menu (avatar initials, name, role badge, **Logout**).
- **Sidebar:** fixed 240 px on ≥ 1024 px; below that it becomes a slide-over drawer opened by ☰. Active route highlighted.
- **Content:** max width ~1200 px, padding 24 px. `PageHeader` component = title + optional description + right-aligned actions.

## 5. Screens

### 5.1 Login (`/login`)
```
              ┌──────────────────────────────┐
              │          TeamDesk            │
              │  Sign in to your account     │
              │                              │
              │  Email                       │
              │  [__________________________]│
              │  Password                    │
              │  [__________________________]│
              │  [        Sign in          ] │
              │                              │
              │  No account? Register        │
              └──────────────────────────────┘
```
- Zod: email valid, password required. Server `401` → inline form error "Invalid email or password" (not a toast).
- Submit disabled + spinner while pending. Enter key submits. After success → `redirect` query param or `/dashboard`.

### 5.2 Register (`/register`)
Fields: Full name, Organization name, Email, Password, Confirm password (client-side check only, not sent to the API) (hint: "At least 8 characters, with a letter and a number"). `409` → error on the email field "This email is already registered". Link back to login.

### 5.3 Dashboard (`/dashboard`)
```
 Dashboard
 ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐
 │ Projects  │ │ Tasks     │ │ Open tasks│ │ Assigned  │
 │     3     │ │    35     │ │    24     │ │ to me  6  │
 └───────────┘ └───────────┘ └───────────┘ └───────────┘

 Tasks by status                       Recently updated
 ┌───────────────────────────────┐    ┌──────────────────────────────────────┐
 │ To do         ██████████  10  │    │ Design homepage hero                 │
 │ In progress   ████████     8  │    │ Website Redesign · [In progress] · 2h │
 │ In review     ██████       6  │    │──────────────────────────────────────│
 │ Done          ███████████ 11  │    │ Fix login redirect ...               │
 └───────────────────────────────┘    └──────────────────────────────────────┘
```
- Stat cards are numbers only. "Tasks by status" is a simple horizontal bar list (CSS widths or a tiny chart); a chart library is **not** required.
- Each recent task row links to `/tasks/[id]`.
- States: 4 skeleton cards + skeleton rows; empty org → "No tasks yet — create a project to get started" with link to Projects; error → `ErrorState` with *Try again*.

### 5.4 Projects list (`/projects`)
```
 Projects                                                   [ + New project ]  (ADMIN)
 [🔍 Search projects…        ]  Status: ( Active ▾ )

 ┌──────────────────────┬──────────┬────────┬──────────────┬───────────────┐
 │ Name                 │ Status   │ Tasks  │ Created      │               │
 ├──────────────────────┼──────────┼────────┼──────────────┼───────────────┤
 │ Website Redesign     │ Active   │ 14     │ Mar 01, 2026 │ ⋯ (Edit/Arch.)│
 │ Mobile App           │ Active   │ 9      │ Mar 03, 2026 │ ⋯             │
 └──────────────────────┴──────────┴────────┴──────────────┴───────────────┘
                                         ‹ Prev   Page 1 of 1   Next ›
```
- Clicking a row (name link) opens `/projects/[id]`.
- Row action menu (`⋯`, ADMIN only): **Edit**, **Archive** / **Unarchive** (confirm dialog).
- *New project* / *Edit project* use a **dialog** with fields: Name, Description (textarea, 500 counter).
- Empty: "No projects yet." + (ADMIN) *Create project* button; (MEMBER) "Ask an admin to create a project."

### 5.5 Project details (`/projects/[projectId]`)
```
 ← Projects
 Website Redesign   [Active]                         [ Edit ] [ Archive ]  (ADMIN)
 New marketing site for Q2 launch · Created by Alice · Mar 01, 2026

 ┌ Tasks ──────────────────────────────────────────────────────────────────────┐
 │ [🔍 Search title…   ] Status [All ▾] Priority [All ▾]  Assignee [All ▾] [Clear] [ + New task ] │
 │                                                                             │
 │ Title                  Status       Priority  Assignee   Due        Updated │
 │ Design homepage hero   [In prog ▾]  ↑ High    Mike M.    Mar 20     2h ago  │
 │ Fix nav on mobile      [To do ▾]    – Medium  —          Mar 12 !   1d ago  │
 │ …                                                                           │
 │                                      ‹ Prev  Page 1 of 2 (14 tasks)  Next › │
 └─────────────────────────────────────────────────────────────────────────────┘
```
- Status cell is an **inline select** (US-T6) — only enabled when the user may change it; otherwise a read-only badge.
- Clicking the title opens `/tasks/[id]`. Row menu `⋯`: Edit (dialog), Delete (confirm) — shown according to permissions.
- Archived project: a banner "This project is archived and read-only"; *New task*, edit and status controls hidden/disabled.
- Filter changes update the URL, reset `page=1`; search is debounced; the table keeps the previous rows dimmed while fetching (`keepPreviousData`) — no flicker.
- Empty (no tasks at all): "No tasks yet" + *New task*. Empty (filters active): "No tasks match your filters" + *Clear filters*.
- Loading: 5–10 skeleton rows. Error: `ErrorState` inside the card with retry.

### 5.6 Create / edit task dialog
```
 ┌ New task ────────────────────────────────┐
 │ Title *        [_______________________] │
 │ Description    [                       ] │
 │                [                       ] │
 │ Status [To do ▾]      Priority [Medium ▾]│
 │ Assignee [Unassigned ▾]  Due date [📅 __]│
 │                                          │
 │                      [Cancel] [Create]   │
 └──────────────────────────────────────────┘
```
- Same component for create & edit (`TaskFormDialog` with `mode`). Edit pre-fills; only changed fields are sent (or full object — PATCH accepts both).
- Validation messages under fields; `400 details` from the API mapped to the matching field; `422` shows under Assignee.
- Assignee select lists active members (from `useUsers`, `limit=50`, `isActive=true`) with an "Unassigned" option.
- A MEMBER editing a task they didn't create sees the dialog **disabled** — better: the Edit action is simply hidden.

### 5.7 Task details (`/tasks/[taskId]`)
```
 ← Website Redesign
 Design homepage hero                                     [ Edit ]  [ Delete ]
 ┌───────────────────────────────────────────┐  ┌─────────────────────────────┐
 │ Description                               │  │ Status     [In progress ▾]  │
 │ Use the new brand colours and …           │  │ Priority   ↑ High           │
 │                                           │  │ Assignee   Mike Member      │
 │                                           │  │ Due date   Mar 20, 2026     │
 │                                           │  │ Created by Alice · Mar 01   │
 │                                           │  │ Updated    2 hours ago      │
 └───────────────────────────────────────────┘  └─────────────────────────────┘

 Comments (3)
 ┌────────────────────────────────────────────────────────────────────────────┐
 │ (AA) Alice Admin · 3 days ago                                         [🗑] │
 │ Please use the updated logo.                                               │
 │ (MM) Mike Member · 2 days ago                                              │
 │ Will do.                                                                   │
 └────────────────────────────────────────────────────────────────────────────┘
 [ Write a comment…                                                  ]
 [                                                         [ Comment ] ]
```
- Two-column ≥ 1024 px; single column below (description and comments first, details panel after them).
- Missing description → muted "No description".
- Comment input: textarea, counter `x/1000`, button disabled when blank. Delete icon only for author/ADMIN with confirm.
- `404` → `not-found` view "Task not found". Archived project → comment box and edit controls hidden with a note.

### 5.8 Members (`/users`)
```
 Members                                                  [ + Add member ]  (ADMIN)
 [🔍 Search name or email…]

 Name           Email              Role      Status    Joined
 Alice Admin    alice@acme.test    [Admin]   Active    Mar 01, 2026
 Mike Member    mike@acme.test     [Member]  Active    Mar 02, 2026   ⋯ (ADMIN: change role / deactivate)
```
- Clicking a name opens a **side sheet / dialog** with basic details (name, email, role, joined, open task count) — fetched with `GET /users/:id`.
- *Add member* dialog: Full name, Email, Role (select), Temporary password.
- Admin cannot act on their own row (menu hidden) — matches the API rule.

## 6. Shared component inventory

| Component | Location | Used by | Key props / behaviour |
|---|---|---|---|
| `AppShell`, `Sidebar`, `Header`, `UserMenu` | `components/layout` | all app pages | responsive drawer |
| `PageHeader` | `components/layout` | all pages | `title`, `description?`, `actions?`, `backHref?` |
| `DataTable<T>` | `components/shared` | projects, tasks, users | `columns`, `data`, `isLoading`, `isFetching` (dims rows), `emptyState`, `onRowClick?` — generic, typed, no `any` |
| `Pagination` | `components/shared` | tables, comments | `page`, `totalPages`, `total`, `onPageChange` |
| `SearchInput` | `components/shared` | lists | debounced `onChange` (uses `useDebounce`) |
| `FilterSelect` | `components/shared` | task filters | options + "All" |
| `StatusBadge`, `PriorityBadge`, `RoleBadge` | `components/shared` | everywhere | centralised colours/labels |
| `StatusSelect` | `features/tasks/components` | table, detail | inline select, calls `useChangeTaskStatus` |
| `FormField` | `components/shared` | all forms | label + control + error text, wires `aria-invalid`/`aria-describedby` for React Hook Form |
| `ConfirmDialog` | `components/shared` | delete/archive/deactivate | `title`, `description`, `confirmLabel`, `destructive`, `isPending` |
| `Skeleton`s | `components/ui` + feature-specific | loading | `TableSkeleton`, `CardSkeleton` |
| `EmptyState` | `components/shared` | all lists | `icon`, `title`, `description`, `action?` |
| `ErrorState` | `components/shared` | all queries | `message`, `onRetry` |
| `Toaster` | root layout | all mutations | shadcn `sonner` or `toast` |

## 7. Forms

- Always React Hook Form + `zodResolver`. Zod schema lives in the feature's `schemas.ts` and **mirrors** the API rules from [04](04-api-contract.md) (min/max lengths, enums).
- Show errors on blur/submit, not on every keystroke before the user typed.
- Disable the submit button while `isPending`; keep the dialog open on error; close and toast on success.
- Trim strings before sending; send `null` (not `""`) to clear optional fields.
- Date input: `<input type="date">` is acceptable; value is `YYYY-MM-DD` — matches the API.

## 8. Toast copy (consistency)

| Event | Message |
|---|---|
| Created | `Task created` / `Project created` |
| Updated | `Task updated` |
| Deleted | `Task deleted` |
| Archived | `Project archived` |
| Optimistic rollback | `Couldn't update status. Reverted.` |
| Generic error | API `message`, fallback `Something went wrong. Please try again.` |
| Forbidden | `You don't have permission to do that.` |

## 9. Responsive behaviour

| Width | Behaviour |
|---|---|
| ≥ 1024 px | Sidebar visible; task detail two columns |
| 640–1023 px | Sidebar becomes drawer; tables scroll horizontally *inside their container* (the page itself must not scroll sideways) |
| < 640 px | Filters stack vertically; dialogs full width; table columns *Updated* and *Assignee* may be hidden |

## 10. Accessibility checklist

- [ ] Every input has a visible `<label>` (or `aria-label` for icon-only controls).
- [ ] All interactive elements reachable by keyboard; dialogs trap focus and close on `Esc`.
- [ ] Visible focus ring (don't remove outlines).
- [ ] Icon-only buttons have `aria-label` ("Delete comment").
- [ ] Contrast ≥ 4.5:1 for text.
- [ ] Status/priority/overdue conveyed by text as well as colour.
- [ ] Toasts use `role="status"` (shadcn does this).
