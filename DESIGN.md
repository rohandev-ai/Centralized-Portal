# Campus Connect — University Editorial Design System

**Institution:** National Institute of Technology Rourkela  
**Scope:** Shared design language and reusable shell for the five role-based dashboard experiences (`External User`, `Student`, `Club Member`, `Club Admin / EB`, `Super Admin`).  
**Note:** The existing public website (`/`, `/clubs`, `/events`, `/inductions`, `/announcements`, `/login`) retains its dark editorial styling and is scoped separately from `.editorial-shell`.

---

## 1. Visual Direction

**University Editorial** — crisp, calm, authoritative, and academic. Built for sustained daily operational work by students, club executives, and platform administrators without visual fatigue.

- **Light content canvas** anchored by a **deep midnight-navy navigation sidebar**.
- **Thin 1px borders** instead of heavy elevation or decorative containers.
- **Restrained shadows** reserved for floating popovers, dropdown menus, dialogs, and mobile sheets.
- **Editorial serif titles** paired with **clean geometric sans-serif UI text** for unmistakable institutional character.
- **Zero visual clutter:** no neon accents, no heavy gradients, no glows, no glassmorphism, and no oversized marketing cards inside operational dashboards.

---

## 2. Color Tokens

Defined in `src/styles/index.css` under `@theme` with the `--color-ue-*` prefix so they coexist cleanly alongside the public website palette.

| Token | CSS Variable | Hex | Usage |
| --- | --- | --- | --- |
| Sidebar Surface | `--color-ue-sidebar` | `#060D1A` | Desktop sidebar rail, mobile navigation sheet surface |
| Deep Navy | `--color-ue-navy` | `#132542` | Active sidebar item surface, primary editorial emphasis, dark badges |
| Primary Blue | `--color-ue-primary` | `#3B6EA5` | Primary actions, active links, focus rings, interactive highlights |
| Primary Blue Hover | `--color-ue-primary-hover` | `#2E5A8A` | Hover state for primary buttons and links |
| Ice Blue | `--color-ue-ice` | `#9FD0FF` | Active sidebar rail indicator, active icon/label accent on `#060D1A` |
| Main Background | `--color-ue-bg` | `#F5F8FC` | Dashboard main content canvas |
| Card / Surface | `--color-ue-surface` | `#FFFFFF` | Topbar, cards, dialogs, dropdown menus, bottom nav |
| Subtle Surface | `--color-ue-surface-subtle` | `#EEF3F9` | Hover rows, skeleton base, muted control backgrounds |
| Main Text | `--color-ue-text` | `#0F1B2D` | Headings, body copy, primary values |
| Muted Text | `--color-ue-text-muted` | `#52627A` | Descriptions, metadata, table headers, breadcrumb parents |
| Border | `--color-ue-border` | `#DCE3EE` | Card borders, dividers, input borders, topbar bottom border |
| Success | `--color-ue-success` | `#17734A` | Approved, confirmed, active, completed states (tint `#ECF7F1`) |
| Warning | `--color-ue-warning` | `#8A5A00` | Pending review, shortlisted, waitlisted, caution (tint `#FEF6E6`) |
| Danger | `--color-ue-danger` | `#B42318` | Errors, rejected, overdue, destructive actions (tint `#FDF2F1`) |

### Contrast & Accessibility
- `#0F1B2D` on `#FFFFFF` and `#F5F8FC`: exceeds WCAG AAA (> 14:1).
- `#52627A` on `#FFFFFF` and `#F5F8FC`: exceeds WCAG AA (> 5.6:1).
- `#9FD0FF` on `#060D1A` and `#132542`: exceeds WCAG AA (> 8.5:1 on `#060D1A`).
- `#FFFFFF` on `#3B6EA5`: meets WCAG AA (> 5.1:1).
- Status badges always pair **color + readable text** (never color alone).

---

## 3. Typography

| Role | Family | Weight / Size | Usage |
| --- | --- | --- | --- |
| Page Titles / Editorial Emphasis | `Source Serif 4`, Georgia, serif | `600`, `24px–30px`, `-0.02em` | Dashboard `PageHeader` titles, empty/not-found/access-denied headings |
| Section Headings | `Inter`, system fallbacks | `600`, `16px–18px`, `-0.01em` | `PageSectionHeader`, card titles, dialog titles |
| Interface / Body | `Inter`, `Noto Sans Devanagari`, `Noto Sans Odia`, system fallbacks | `400–500`, `14px` | Forms, prose, menus, notifications, list descriptions |
| Navigation & Controls | `Inter` | `500–600`, `13px–14px` | Sidebar items, tabs, buttons, breadcrumbs |
| Eyebrow / Group Labels | `Inter` | `600`, `11px`, `+0.10em`, uppercase | Sidebar section groups, table column headers, eyebrow tags |
| Tabular Data & Codes | `Inter` (`tabular-nums`) / monospace | `500`, `12px–13px` | KPI values, dates, roll numbers, club IDs, route identifiers |

Font stack includes `Noto Sans Devanagari` and `Noto Sans Odia` fallbacks to support regional names cleanly.

---

## 4. Spacing, Radius & Elevation

- **Base scale:** `4px` increments (`4, 8, 12, 16, 20, 24, 32, 40, 48px`).
- **Card radius:** `10px` (`rounded-[10px]`).
- **Controls & buttons:** `8px` (`rounded-lg`) for inputs/buttons, `6px` (`rounded-md`) for compact nav items and badges.
- **Borders:** `1px solid #DCE3EE` on light surfaces; `1px solid rgba(255, 255, 255, 0.08)` on the `#060D1A` sidebar.
- **Shadows:**
  - Cards: `0 1px 2px rgba(15, 27, 45, 0.04)` (near-flat hairline definition).
  - Floating popovers / menus / sheets: `0 8px 24px -4px rgba(15, 27, 45, 0.12), 0 2px 6px rgba(15, 27, 45, 0.06)`.
- **Shell dimensions:**
  - Sidebar expanded (desktop `lg+`): `256px` (`w-64`).
  - Sidebar collapsed (desktop `lg+`): `64px` (`w-16`).
  - Topbar height: `56px` (`h-14`).
  - Mobile bottom navigation height: `64px` (`h-16`) plus safe-area inset.
  - Main content max-width: `1320px`, horizontal padding `16px` (mobile) / `24px` (tablet) / `32px` (desktop).

---

## 5. Iconography

- Library: **`lucide-react`** exclusively.
- Consistent stroke weight: `1.75` for navigation and chrome icons, `1.6` for empty/error state illustrations.
- Sizes:
  - `14px` (`h-3.5 w-3.5`): inline meta, badges, chevron affordances.
  - `16px` (`h-4 w-4`): buttons, sidebar navigation items, topbar triggers.
  - `20px` (`h-5 w-5`): empty/error/not-found/access-denied state icons and mobile bottom nav.

---

## 6. Shared Shell Architecture

One reusable shell (`src/components/dashboard/DashboardShell.tsx`) renders **exactly five** role-scoped dashboard experiences driven by `src/config/navigation.ts`:

1. **External User** (`/external/*`)
2. **Student** (`/student/*`)
3. **Club Member** (`/member/clubs/:clubId/*`) — multi-club workspace switcher
4. **Club Admin / EB** (`/club-admin/:clubId/*`) — isolated per-club switcher + permission-filtered navigation
5. **Super Admin** (`/super-admin/*`) — platform-wide oversight navigation

### Responsive Behavior
| Breakpoint | Width | Navigation Behavior |
| --- | --- | --- |
| Mobile | `< 768px` (tested down to `360px`) | Compact topbar + fixed bottom nav (max 5 items: 4 primary + `More`) + accessible slide-over `Sheet` for full navigation & workspace switching |
| Tablet | `768px – 1023px` | Full-width content + topbar menu trigger opening the `#060D1A` collapsible `Sheet` drawer |
| Desktop | `≥ 1024px` (tested at `1024px`, `1440px`) | Persistent `#060D1A` sidebar collapsible between `256px` and `64px`, with Radix tooltips in collapsed mode and state persisted in `localStorage` |

### Topbar Controls (`56px`)
1. Sidebar collapse / drawer toggle
2. Accessible breadcrumbs (`<nav aria-label="Breadcrumb">`)
3. Search / command palette trigger (`⌘K` / `Ctrl+K`) searching permitted nav items & authorized workspaces
4. Notifications popover (live unread badge, mark read, mark all read)
5. User profile dropdown (account summary, role label, prototype account switcher for review, public site link, sign out)

---

## 7. Reusable Components & States

- **UI Primitives (`src/components/ui/`):** `Button`, `Card`, `Badge`, `Separator`, `Skeleton`, `Tooltip`, `Sheet`, `DropdownMenu`, `Dialog` — following shadcn/ui conventions with Radix UI accessibility primitives and `cva` variants.
- **Layout & Chrome (`src/components/dashboard/`):** `DashboardShell`, `WorkspaceSwitcher`, `CommandSearchDialog`, `PageHeader`, `PageSectionHeader`, `ContentContainer`, `StatCard` / `StatsStrip`.
- **Interface States:** `LoadingState` (`overview`, `cards`, `table` skeletons), `EmptyState`, `ErrorState` (with optional retry), `NotFoundState`, and `AccessDenied` (full-page and inline editorial variants).

---

## 8. Interaction, Motion & Accessibility

- Respect `MotionConfig reducedMotion="user"` and CSS `prefers-reduced-motion: reduce`.
- Restrained transitions (`150ms–200ms`, ease-out) for sidebar width, hover states, and overlays; no gratuitous entrance choreography on operational data.
- Visible `:focus-visible` outlines using `#3B6EA5` (`2px` solid ring with `2px` offset).
- Skip-to-content link at the start of the shell.
- Keyboard support across sidebar tooltips, command search (`⌘K`/`Ctrl+K`), Escape-to-close dialogs/sheets, and arrow-key navigation in dropdown menus.
- Ensure `overflow-x: hidden` at the shell level and `min-w-0` on flex/grid containers to prevent horizontal overflow at `360px`.

---

## 9. Role Separation & Security Boundary

- **Club Member** and **Club Admin / EB** navigation configurations are strictly separated and never merged.
- `WorkspaceSwitcher` displays only authorized club memberships returned by `getAuthorizedClubWorkspaces(...)` for the active scope (`member` vs `club_admin`).
- Club Admin sub-routes enforce `requiredPermission` checks inside `RoleRouteBoundary` — hiding links in the sidebar is never treated as sole access control.
- **Important prototype note:** All permission and route checks in this frontend are UX guards backed by client-side state. Production deployments must enforce authentication, RBAC, and per-club ACL isolation server-side.
