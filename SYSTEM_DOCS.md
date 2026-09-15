# System Documentation

## Overview

This repository is a Remix + Vite + React application for CFI internal operations. It combines inventory asset management, budget workflows, personnel and HR dashboards, loan release and collection reporting, workflow tracking, and administrative setup screens.

The application is currently configured as a client-rendered Remix app (`ssr: false`) with Supabase for auth and database access, Ant Design and Tailwind CSS for UI, Redux Toolkit for shared client state, and Axios/Supabase service modules for data access.

## Technology Stack

- Runtime: Node.js 20+
- Framework: Remix 2 with Vite
- UI: React 18, Ant Design, Tailwind CSS, React Icons, Lucide React
- Charts and reports: Recharts, AntV G2Plot, PDF/doc/xlsx utilities
- State: React context, Redux Toolkit
- Backend access: Supabase client and external activity-builder APIs
- Language: TypeScript

## Application Entry Points

- `app/root.tsx` wraps the app with:
  - `AuthProvider` from `app/auth/AuthContext.tsx`
  - Redux `Provider` from `app/state/store.ts`
  - global styles from `app/tailwind.css`
  - font imports and Remix document plumbing
- `app/entry.client.tsx` and `app/entry.server.tsx` are the Remix client/server entry files.
- `app/routes/_index.tsx` is the index route.
- `app/routes/login.tsx`, `signup.tsx`, and `forgot-password.tsx` handle auth-facing routes.

## Routing Model

Routes are file-based under `app/routes`.

Major route groups include:

- `inventory.*`: asset, accessory, consumable, component, license, predefined kit, reports, and settings workflows.
- `budget.*`: budget dashboard, budget code, budget list/detail, transactions, and reports.
- `workflow.*`: workflow dashboard, tracker, assigned work, reports, and workflow list.
- `admin.*`: admin dashboard, users, groups, and departments.
- `hr.*`: HR dashboard and employee pages.
- `loanrelease*`, `collection*`, `newmembership*`, `personnel*`, `performancereport`: operational reporting pages.
- `landing-page.tsx`: main landing/dashboard experience.

Dynamic Remix route filenames use `$`, for example `inventory.asset-tag.$id.tsx`. In PowerShell, quote those paths when passing them to tools so `$id` is not treated as a variable.

## Authentication

Authentication is managed by `app/auth/AuthContext.tsx`.

The auth context exposes:

- `session`, `user`, `token`
- `loading`, `isAuthenticated`
- `signUp`, `signIn`, `signOut`, `resetPassword`, `getUser`
- `adminSignUp`

`app/components/ProtectedRoute.tsx` redirects unauthenticated users to `/login` after auth loading completes.

Supabase clients are defined in:

- `app/utils/supabase.client.ts`: browser/client Supabase client using `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- `app/utils/supabase.admin.ts`: service-role Supabase client using `VITE_SUPABASE_SERVICE_ROLE`.

Treat the service role key as sensitive. Do not expose it in browser-visible code or commit environment values.

## Data Access

Most table access is centralized in `app/services`.

Examples:

- `asset.service.ts`: assets, asset checks, activity reports, asset report shaping.
- `accessory.service.ts`, `component.service.ts`, `consumable.service.ts`, `license.service.ts`: inventory resources.
- `budget.service.ts`, `budget_code.service.ts`: budget resources.
- `user.service.ts`, `department.service.ts`, `groups.service.ts`: admin/user setup.
- `report.service.ts`, `activity_report.ts`: reporting data access.

The usual service pattern is:

1. Call Supabase through the shared client.
2. Select related records where needed.
3. Throw Supabase errors to the caller.
4. Return the selected row, row list, count, or flattened report data.

External reporting APIs are accessed from route/components with `import.meta.env.VITE_API_BASE_URL` and related Vite environment configuration.

## Environment Configuration

Core environment variables include:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_SUPABASE_SERVICE_ROLE`
- `VITE_IACCS_API_BASE_URL`
- `VITE_AB_LINK`

Legacy or alternate auth flows may also use:

- `VITE_AUTH_EXTERNAL`
- `VITE_AUTH_EXTERNAL_PASSWORD`

`vite.config.ts` defines `import.meta.env.VITE_API_BASE_URL`.

In development:

- The dev server is configured for host `cficoop.test` and port `5173`.
- `/api` proxies to `${VITE_IACCS_API_BASE_URL}/api/external/activitybuilder`.
- `/api2` proxies to `${VITE_IACCS_API_BASE_URL}/api/external/auth`.

In production:

- `VITE_API_BASE_URL` resolves to `${VITE_IACCS_API_BASE_URL}/api/external/activitybuilder`.

## Styling and UI Conventions

- Global styles live in `app/tailwind.css`.
- Ant Design overrides live in `app/style/antd-overrides.css`.
- Shared UI components live in `app/components` and `app/components/ui`.
- Prefer existing Ant Design, Tailwind, and local component patterns before introducing new UI libraries.
- Keep route-specific layout behavior inside the owning route group unless it is already shared.

## State Management

- Auth state lives in `app/auth/AuthContext.tsx`.
- Redux state is configured in `app/state/store.ts`.
- Route-local state should remain route-local unless multiple route groups need the same state.
- Existing local-storage usage is part of several dashboard/reporting flows; preserve stored key semantics when refactoring.

## Important Data Flows

### Landing Dashboard

`app/routes/landing-page.tsx` aggregates dashboard data from Supabase services and external API endpoints. Prior cleanup work organized dashboard metrics and access parsing, so preserve the existing dashboard behavior and malformed-access fallback behavior when editing.

### Loan Release Dashboard

Loan release branch/satellite data is fetched from:

```text
GET ${import.meta.env.VITE_API_BASE_URL}/loanprocessingv2/branch-satellite-data/${selectedYear}
```

The request uses local storage values such as `ab_id` and `username`, and the response includes branch, satellite, and total values used by `loanrelease.tsx` and `PerformanceCharts.tsx`.

### Inventory Detail and Checkout Flows

Inventory detail routes such as `inventory.asset-tag.$id.tsx` and `inventory.product-key.$id.tsx` include checkout/detail behavior. Preserve live checkout and mobile/chat controls when cleaning up these routes or adjacent shells.

## Development Commands

Install dependencies:

```sh
npm install
```

Run development server:

```sh
npm run dev
```

Typecheck:

```sh
npm run typecheck
```

Build:

```sh
npm run build
```

Lint:

```sh
npm run lint
```

For focused validation during small changes, prefer:

```sh
npx eslint <focused files>
npm run typecheck
npm run build
```

## Validation Guidance

- Run focused ESLint for changed files first.
- Run `npm run typecheck` for TypeScript coverage.
- Run `npm run build` before handing off production-facing changes.
- Full-project lint may include legacy warnings/noise. Do not perform automatic repo-wide lint cleanup unless explicitly requested.
- Existing build warnings such as browser compatibility, empty chunks, or large chunks may be non-blocking when the build succeeds.
- Check `git status --short` before and after a work batch to avoid mixing unrelated user changes with the intended edit.

## Maintenance Guidelines

- Keep changes narrow and behavior-preserving unless a feature request explicitly calls for broader redesign.
- Prefer existing service modules, route patterns, and UI conventions.
- Avoid moving route-owned logic into shared abstractions unless it removes real duplication across multiple routes.
- Do not expose Supabase service-role credentials to client-facing code.
- Do not change hook dependencies only to silence warnings; inspect the behavior first.
- Treat unrelated existing diffs as user-owned work.
- Use structured Supabase queries and typed service helpers where practical instead of ad hoc data shaping in many routes.

## Deployment Notes

Production build output is generated under:

- `build/server`
- `build/client`

The production server starts with:

```sh
npm start
```

The application relies on environment-specific Supabase and IACCS API values, so deployment environments must provide the same `VITE_*` variables described above.
