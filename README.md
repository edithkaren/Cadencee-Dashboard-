# Cadence — Project Management Dashboard

Cadence is a responsive project management dashboard built with React, Redux Toolkit, Tailwind CSS, Express, and WebSockets (`ws`). It combines multi-view project tracking (Grid, Kanban Board, and Table), circular completion metrics, Recharts team workload analytics, 7-day velocity sparklines, a slide-over project details drawer, quick actions, and simulated real-time status updates over WebSockets.

---

## Features

- **Project CRUD & Task Logging**: Create, edit, and delete projects, update statuses inline, and log new open or completed tasks onto any project.
- **Multiple Project Views**: Switch seamlessly between **Grid** cards (with 7-day velocity sparklines), **Board** (status-grouped Kanban columns), and **List** (dense tabular view).
- **Search, Filter, Sort & Export**: Instant search (`/` keyboard shortcut), status tab filtering, sorting (`newest`, `oldest`, `name`, `status`), and client-side CSV export.
- **Dashboard Bento & Circular Progress**: Four SVG circular progress indicators tracking total portfolio completion, active in-progress work, review queue, and at-risk/completed distribution, alongside a 7-day portfolio velocity chart and live activity stream.
- **Team Workload Analytics**: Stacked bar chart built with Recharts showing task distribution per team member broken down by project status; clicking any bar filters the workspace by that member.
- **Slide-Over Project Drawer**: Clicking any card, board item, or table row opens an animated right-hand drawer displaying completion metrics, 7-day velocity sparkline, assigned team members, and project-scoped activity history.
- **Real-Time WebSocket Engine**: Server-authoritative WebSocket server broadcasts creates, edits, task additions, deletions, and simulated status transitions every 8 seconds (with Pause/Resume and Manual Trigger controls).
- **Quick Actions Floating Menu**: Bottom-right floating action button providing fast access to **New Task**, **New Project**, **Sync Data** (`/api/projects`), and **Generate Report** (downloads a formatted Markdown summary).
- **Light & Dark Themes**: Full light/dark mode support powered by Tailwind CSS v4 custom variants.

---

## Technologies Used

### Frontend
- **React 19** (`react`, `react-dom`) & **TypeScript**
- **Redux Toolkit** (`@reduxjs/toolkit`, `react-redux`) for centralized state management
- **Tailwind CSS v4** (`tailwindcss`, `@tailwindcss/vite`) with `Bricolage Grotesque`, `Plus Jakarta Sans`, and `JetBrains Mono`
- **Recharts** (`recharts`) for the stacked Team Workload bar chart
- **Motion** (`motion`) for reduced-motion-aware slide-over drawer transitions
- **Lucide React** (`lucide-react`) for UI iconography

### Backend & Tooling
- **Node.js** & **Express** (`express`) serving REST endpoints and Vite middleware in development
- **WebSocket (`ws`)** for bidirectional real-time project synchronization and status simulation
- **Vite 8** (`vite`, `@vitejs/plugin-react`) for bundling and development middleware
- **tsx** (`tsx`) for executing the TypeScript Express/WebSocket server directly in development

---

## Project Structure

```text
.
├── server.ts                         # Express REST API + WebSocket server & simulator
├── index.html                        # App HTML shell & font/meta tags
├── package.json                      # Scripts and dependencies
├── tsconfig.json                     # TypeScript configuration
├── vite.config.ts                    # Vite + React + Tailwind configuration
└── src/
    ├── App.tsx                       # Root dashboard shell & modal/drawer orchestration
    ├── index.css                     # Tailwind CSS v4 entry, font theme tokens, animations
    ├── main.tsx                      # React DOM entry point
    ├── types/
    │   └── project.ts                # Shared Project, ActivityEvent & WebSocket message types
    ├── store/
    │   ├── store.ts                  # Redux Toolkit store configuration
    │   ├── hooks.ts                  # Typed useAppDispatch & useAppSelector hooks
    │   └── projectsSlice.ts          # Projects, activities, filters, layout & WS connection state
    ├── services/
    │   └── wsClient.ts               # Reconnecting WebSocket client bridging server & Redux
    ├── utils/
    │   ├── projectFilters.ts         # Search, status, view, and sort helpers
    │   └── projectFormatters.ts      # Date, initials, and status color formatting utilities
    └── components/
        ├── Sidebar.tsx               # Navigation, WebSocket simulation controls, theme toggle
        ├── TopBar.tsx                # Breadcrumb header, mobile nav trigger, New Project CTA
        ├── DashboardBento.tsx        # Circular progress KPIs, velocity bar chart & live feed
        ├── TeamWorkloadWidget.tsx    # Recharts stacked bar chart of team task distribution
        ├── FilterToolbar.tsx         # Search input, status tabs, sort, CSV export, layout toggle
        ├── ProjectGrid.tsx           # Responsive project card grid with sparklines
        ├── ProjectBoard.tsx          # Status-grouped Kanban board view
        ├── ProjectTable.tsx          # Sortable/actionable tabular project view
        ├── Sparkline.tsx             # Compact SVG 7-day velocity sparkline
        ├── ProjectDrawer.tsx         # Right-hand slide-over project detail view
        ├── ProjectModal.tsx          # Create / edit project dialog
        ├── NewTaskModal.tsx          # Quick task creation dialog
        ├── DeleteModal.tsx           # Delete confirmation dialog
        ├── ActivityView.tsx          # Full workspace WebSocket & user activity log
        ├── LiveToast.tsx             # Real-time WebSocket update notification toast
        └── QuickActionsFab.tsx       # Bottom-right floating Quick Actions menu
```

---

## Setup & Running Locally

### Prerequisites
- **Node.js** `>= 20`
- **npm** (or compatible Node package manager)

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables (Optional)
Copy `.env.example` to `.env` if you need custom environment configuration. By default, the server listens on `PORT=3000`.

### 3. Start the Development Server
Runs Express + WebSockets alongside Vite middleware on port `3000`:
```bash
npm run dev
```
Open `http://localhost:3000` in your browser.

### 4. Type-Check, Build, and Run in Production
```bash
# TypeScript validation
npm run lint

# Build frontend bundle into dist/
npm run build

# Start production server (serves dist/ + /api/* + /ws)
NODE_ENV=production npm start
```

### Server Endpoints
- `GET /api/health` — Returns server status, active project count, and simulation state.
- `GET /api/projects` — Returns the current `projects`, `activities`, and `simulationActive` snapshot.
- `WS /ws` — Real-time WebSocket endpoint handling `projects:sync`, `project:create`, `project:update`, `project:add_task`, `project:delete`, `simulation:toggle`, and `simulation:trigger`.

---

## Implementation Approach Steps

1. **Shared Domain & WebSocket Contracts (`src/types/project.ts`)**
   - Defined strict TypeScript models for `Project`, `ProjectMetrics` (progress, task counts, blockers, and `velocity7d`), `TeamMember`, `ActivityEvent`, and discriminated unions for client/server WebSocket messages (`WsClientMessage`, `WsServerMessage`).

2. **Express + WebSocket Simulation Server (`server.ts`)**
   - Mounted Vite middleware in development (`NODE_ENV !== 'production'`) and static `dist/` serving in production on a single HTTP server.
   - Attached a `ws` `WebSocketServer` at `/ws` seeded with realistic initial projects, team rosters, and activity history.
   - Implemented server-authoritative handlers for project CRUD and task logging (`project:add_task`), automatically recalculating completion percentages, 7-day velocity arrays, and activity events before broadcasting updates to all connected clients.
   - Added a toggleable 8-second interval simulator to emit status transitions (`Planning` -> `In Progress` -> `In Review` -> `Completed` / `At Risk`).

3. **Redux Toolkit Store & Reconnecting WebSocket Client (`src/store/`, `src/services/wsClient.ts`)**
   - Configured a typed Redux store (`projectsSlice`) holding project items, activity logs, active view, layout mode (`grid` | `board` | `list`), search/filter/sort parameters, selected drawer ID, theme mode, and WebSocket connection state.
   - Built `ProjectWebSocketClient` with automatic exponential-backoff reconnection, an outbound message queue while connecting, and dispatch bindings that hydrate Redux directly from incoming server events.

4. **KPI Bento, Circular Progress & Team Workload Analytics (`DashboardBento.tsx`, `TeamWorkloadWidget.tsx`)**
   - Created custom SVG `CircularProgressRing` indicators with `tabular-nums` typography and accessible `role="progressbar"` attributes to visualize completion across portfolio segments.
   - Added a 7-day aggregate velocity bar breakdown and a live status stream preview.
   - Integrated Recharts `<BarChart>` with stacked series in `TeamWorkloadWidget` to allocate project tasks across assigned team members by status and enable one-click bar filtering.

5. **Multi-Layout Workspace, Sparklines & Slide-Over Drawer (`ProjectGrid.tsx`, `ProjectBoard.tsx`, `ProjectTable.tsx`, `Sparkline.tsx`, `ProjectDrawer.tsx`)**
   - Built shared filtering/sorting utilities (`src/utils/projectFilters.ts`) consumed uniformly across Grid, Board, Table, and CSV exports.
   - Embedded compact SVG `<Sparkline>` velocity visualizations inside project cards.
   - Implemented `ProjectDrawer` using `motion/react` (`AnimatePresence` + `useReducedMotion`) with Escape/backdrop dismissal, inline status updates, team roster display, and project-filtered activity history.

6. **Modals, Notifications & Floating Quick Actions (`ProjectModal.tsx`, `NewTaskModal.tsx`, `QuickActionsFab.tsx`, `LiveToast.tsx`)**
   - Built accessible CRUD and quick-task dialogs (`ProjectModal`, `NewTaskModal`, `DeleteModal`) dispatching mutations through `wsClient`.
   - Added `LiveToast` below the top bar for incoming simulated WebSocket updates so it never collides with bottom-right controls.
   - Added `QuickActionsFab` in the bottom-right corner with keyboard/outside-click dismissal to trigger **New Task**, **New Project**, **Sync Data** (`GET /api/projects` + Redux sync), and **Generate Report** (client-side Markdown report download).
