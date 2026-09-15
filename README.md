# CFI Operations System

This repository contains the CFI internal operations system built with Remix, Vite, React, TypeScript, Supabase, Ant Design, and Tailwind CSS.

The app brings several internal portals into one frontend:

- Inventory and asset management
- Budget tracking and liquidation reporting
- Workflow tracking and activity monitoring
- HR and personnel dashboards
- Loan release, new membership, collection, and performance reporting
- Admin setup for users, groups, and departments

## Documentation

- `SYSTEM_DOCS.md` - quick system orientation and day-to-day maintenance notes.
- `SYSTEM_DOCUMENTATION.md` - full system documentation covering architecture, route groups, auth, local storage, services, business flows, environment variables, and validation guidance.
- `ENVIRONMENT_SETUP.md` - environment variables, local host setup, API proxy behavior, and troubleshooting.
- `ROUTE_MAP.md` - route-by-route map of screens, URLs, route files, related services, and shared route shell behavior.
- `SERVICES_AND_DATA.md` - Supabase clients, service files, tables, type files, external API calls, and data-layer cleanup notes.
- `AUTH_AND_ACCESS.md` - Supabase auth flow, protected routes, local user context, access parsing, sign-out cleanup, and security notes.
- `DEVELOPER_WORKFLOW.md` - safe change workflow, focused validation, PowerShell route filename tips, and handoff expectations.
- `DEPLOYMENT_AND_RELEASE.md` - production build/start commands, release checklist, smoke tests, warnings, and rollback notes.
- `INVENTORY_MODULE.md` - inventory routes, resources, checkout flows, settings, reports, services, tables, and maintenance notes.
- `BUDGET_MODULE.md` - budget routes, allocations, requisition/liquidation data, access rules, cache keys, and budget workflows.
- `WORKFLOW_MODULE.md` - workflow routes, Activity Builder endpoints, cache keys, links, and workflow activity workflows.
- `REPORTING_MODULE.md` - performance, loan release, membership, collection, personnel, billing routes, shared charts, and reporting endpoints.

Start with `SYSTEM_DOCUMENTATION.md` when onboarding or tracing how modules fit together. Use `ROUTE_MAP.md` to find screen ownership and `SERVICES_AND_DATA.md` to find where data comes from.

## Tech Stack

- Node.js 20+
- Remix 2 with Vite
- React 18 and TypeScript
- Ant Design and Tailwind CSS
- Redux Toolkit and React Context
- Supabase auth/database access
- External IACCS/activity-builder APIs
- Recharts, AntV G2Plot, PDF/DOCX/XLSX utilities

## Setup

Install dependencies:

```sh
npm install
```

Create the required environment configuration for the current deployment target. Common variables include:

```sh
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_SUPABASE_SERVICE_ROLE=
VITE_IACCS_API_BASE_URL=
VITE_AB_LINK=
```

`vite.config.ts` derives `VITE_API_BASE_URL` from `VITE_IACCS_API_BASE_URL`. See `ENVIRONMENT_SETUP.md` for the full variable list, including legacy auth values.

## Development

Run the local development server:

```sh
npm run dev
```

The Vite dev server is configured for:

- Host: `cficoop.test`
- Port: `5173`
- `/api` proxy: activity-builder API
- `/api2` proxy: external auth API

## Validation

For focused changes, prefer:

```sh
npx eslint <focused files>
npm run typecheck
npm run build
```

For full-project lint:

```sh
npm run lint
```

Some full-project lint/build warnings may be legacy or non-blocking. Prefer focused validation for narrow changes unless doing a broader cleanup.

## Production

Build the app:

```sh
npm run build
```

Start the production server:

```sh
npm start
```

Build output is generated under:

- `build/server`
- `build/client`

## Maintenance Notes

- Keep changes scoped to the route or module being edited.
- Prefer existing service modules in `app/services` for Supabase access.
- Preserve local storage key names unless doing a coordinated migration across all consuming routes.
- Quote Remix dynamic route filenames containing `$` in PowerShell commands.
- Do not expose Supabase service-role credentials in browser-facing code.
