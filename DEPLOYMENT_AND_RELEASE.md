# Deployment and Release Guide

This guide documents the production build, release checklist, and post-deploy smoke tests for the CFI Operations System.

## 1. Production Requirements

- Node.js 20+
- npm
- Production Supabase environment values
- Production IACCS/activity-builder API base URL
- Access to the target hosting/server environment

The project is a Remix/Vite app with production output under `build`.

## 2. Environment Variables

Set the variables needed by the target deployment before building.

```sh
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_SUPABASE_SERVICE_ROLE=
VITE_IACCS_API_BASE_URL=
VITE_AB_LINK=
VITE_AUTH_EXTERNAL=
VITE_AUTH_EXTERNAL_PASSWORD=
```

Core variables for the current app are `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_SUPABASE_SERVICE_ROLE`, `VITE_IACCS_API_BASE_URL`, and `VITE_AB_LINK`. `VITE_AUTH_EXTERNAL` and `VITE_AUTH_EXTERNAL_PASSWORD` are used by the legacy/alternate `landing-page1.tsx` flow.

Important:

- Do not commit `.env` files.
- Do not expose real service-role values in logs, screenshots, or docs.
- `VITE_SUPABASE_SERVICE_ROLE` and `VITE_AUTH_EXTERNAL_PASSWORD` are sensitive.

See `ENVIRONMENT_SETUP.md` for variable meanings.

## 3. Production API Behavior

`vite.config.ts` derives `import.meta.env.VITE_API_BASE_URL`.

In production builds:

```text
VITE_API_BASE_URL = ${VITE_IACCS_API_BASE_URL}/api/external/activitybuilder
```

In development, it resolves to `/api` so requests can use the Vite proxy. Production does not use the local `/api` proxy behavior.

## 4. Pre-Release Checklist

Before building a release:

1. Check worktree state.

```sh
git status --short
```

2. Confirm the intended files are changed.
3. Confirm no secrets or `.env` files are staged.
4. Run focused ESLint for code changes.

```sh
npx eslint <focused files>
```

5. Run TypeScript validation.

```sh
npm run typecheck
```

6. Run the production build.

```sh
npm run build
```

7. Review build output and distinguish warnings from failures.

Docs-only changes normally do not require typecheck/build, but release branches should still build before deployment.

## 5. Build Command

Production build:

```sh
npm run build
```

This runs:

```text
remix vite:build
```

Build output:

- `build/server`
- `build/client`

Vite is configured with:

- output directory: `build`
- assets directory: `static`
- Remix build directory: `build`
- SSR disabled in the Remix Vite plugin

## 6. Start Command

Production start:

```sh
npm start
```

This runs:

```text
remix-serve ./build/server/index.js
```

## 7. Known Build Warning Behavior

A successful build may still show non-blocking warnings, such as:

- Browserslist notices
- empty chunk warnings
- large chunk warnings

These should be recorded as warnings, not treated as failures when the build exits successfully. A failed build or failed typecheck should block release.

## 8. Post-Deploy Smoke Test

After deployment, verify the main user paths:

1. App loads without a blank screen.
2. Login works.
3. Landing page loads and shows module cards.
4. User context is initialized after login:
   - `ab_id`
   - `username`
   - `userAuthID`
   - `userDept`
   - `userOfficeID`
   - `access`
5. Inventory dashboard loads.
6. Budget dashboard loads.
7. Workflow dashboard loads.
8. A reporting page loads, such as performance report, loan release, or collections.
9. Activity Builder deep links use `VITE_AB_LINK`.
10. Sign-out clears session and returns the user to the public/login flow.

## 9. API Smoke Test

Use the browser network tab or server logs to confirm:

- Supabase auth requests succeed.
- Supabase table reads are not failing due to missing environment config.
- External activity-builder requests are using the production `VITE_API_BASE_URL`.
- Billing/personnel endpoints using `VITE_IACCS_API_BASE_URL` are reachable.
- No request is accidentally targeting the development `/api` proxy in production.

## 10. Rollback Checklist

If deployment fails:

1. Capture the error message or failing route.
2. Check whether failure is build-time, startup-time, auth-time, or API-time.
3. Restore the previous known-good deployment if users are blocked.
4. Verify environment variables in the target environment.
5. Re-run build locally or in CI with the same release commit.
6. Check recent changes against `ROUTE_MAP.md`, `SERVICES_AND_DATA.md`, and `AUTH_AND_ACCESS.md`.

## 11. Release Handoff Format

Use a concise release note format:

```text
Release summary:
- Changed:
- Validation:
- Build:
- Smoke test:
- Known warnings:
- Rollback notes:
```

Example:

```text
Release summary:
- Changed documentation only: README and system docs.
- Validation: read files back and checked git status.
- Build: not run because docs-only; run before production release.
- Smoke test: not applicable.
- Known warnings: none observed.
- Rollback notes: revert documentation commit if needed.
```

## 12. What Not To Commit

Do not commit:

- `.env`
- copied production environment values
- Supabase service-role keys
- auth passwords or external API credentials
- generated secrets
- unrelated generated output

If a build or tool modifies unrelated files, inspect with:

```sh
git status --short
git diff
```

Then keep only intentional release changes.
