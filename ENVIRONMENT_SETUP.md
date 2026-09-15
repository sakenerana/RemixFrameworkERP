# Environment Setup

This guide explains the environment variables and local setup needed to run the CFI Operations System.

## 1. Required Runtime

- Node.js 20+
- npm
- Access to the correct Supabase project
- Access to the IACCS/activity-builder API base URL

Install dependencies first:

```sh
npm install
```

## 2. Local Environment File

Create a local `.env` file in the project root.

```sh
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_SUPABASE_SERVICE_ROLE=
VITE_IACCS_API_BASE_URL=
VITE_AB_LINK=
VITE_AUTH_EXTERNAL=
VITE_AUTH_EXTERNAL_PASSWORD=
```

Do not commit real `.env` values.

## 3. Variable Reference

| Variable | Required | Sensitive | Purpose |
| --- | --- | --- | --- |
| `VITE_SUPABASE_URL` | Yes | No | Supabase project URL used by the client and admin Supabase clients. |
| `VITE_SUPABASE_ANON_KEY` | Yes | Public key | Supabase anon key used for normal browser/client database and auth access. |
| `VITE_SUPABASE_SERVICE_ROLE` | Yes for admin user creation | Yes | Supabase service-role key used by `app/utils/supabase.admin.ts`. Treat as secret. |
| `VITE_IACCS_API_BASE_URL` | Yes | Environment-dependent | Base URL for IACCS/activity-builder APIs. Used directly by some reports and by Vite proxy config. |
| `VITE_AB_LINK` | Needed for deep links | No/Environment-dependent | Base URL for Activity Builder links such as activity, workflow, and budget references. |
| `VITE_AUTH_EXTERNAL` | Legacy/alternate auth flow | Environment-dependent | Used by `landing-page1.tsx`. |
| `VITE_AUTH_EXTERNAL_PASSWORD` | Legacy/alternate auth flow | Yes | Used by `landing-page1.tsx`. Treat as secret. |

## 4. Derived Variable: `VITE_API_BASE_URL`

Do not manually define `VITE_API_BASE_URL` unless you are intentionally overriding the Vite behavior.

`vite.config.ts` defines it from `VITE_IACCS_API_BASE_URL`:

- Development: `VITE_API_BASE_URL` becomes `/api`.
- Production: `VITE_API_BASE_URL` becomes `${VITE_IACCS_API_BASE_URL}/api/external/activitybuilder`.

This lets development requests go through the local Vite proxy while production requests call the external API directly.

## 5. Local Dev Server

Run the dev server:

```sh
npm run dev
```

The dev server is configured in `vite.config.ts`:

- Host: `cficoop.test`
- Port: `5173`

Local URL:

```text
http://cficoop.test:5173
```

If the hostname does not resolve on a new machine, add a local hosts entry that points `cficoop.test` to `127.0.0.1`.

## 6. Development API Proxies

In development, Vite proxies API calls to `VITE_IACCS_API_BASE_URL`.

| Local path | Rewritten target path |
| --- | --- |
| `/api/*` | `/api/external/activitybuilder/*` |
| `/api2/*` | `/api/external/auth/*` |

Examples:

```text
/api/active-activities
```

is proxied to:

```text
${VITE_IACCS_API_BASE_URL}/api/external/activitybuilder/active-activities
```

```text
/api2/login
```

is proxied to:

```text
${VITE_IACCS_API_BASE_URL}/api/external/auth/login
```

## 7. Supabase Clients

Normal client:

- File: `app/utils/supabase.client.ts`
- Uses `VITE_SUPABASE_URL`
- Uses `VITE_SUPABASE_ANON_KEY`

Admin client:

- File: `app/utils/supabase.admin.ts`
- Uses `VITE_SUPABASE_URL`
- Uses `VITE_SUPABASE_SERVICE_ROLE`
- Used for admin-level user creation

The service-role key must not be exposed outside trusted environments.

## 8. Common Setup Checklist

1. Install Node.js 20+.
2. Run `npm install`.
3. Create `.env` in the project root.
4. Fill in Supabase variables.
5. Fill in `VITE_IACCS_API_BASE_URL`.
6. Fill in `VITE_AB_LINK` if workflow/budget/activity links are needed.
7. Add `cficoop.test` to the hosts file if it does not resolve.
8. Run `npm run dev`.
9. Open `http://cficoop.test:5173`.
10. Log in and verify the landing page stores the expected user context values.

## 9. Troubleshooting

### Supabase Auth Does Not Work

Check:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- Supabase auth settings for the target project
- Browser console errors

### Admin User Creation Fails

Check:

- `VITE_SUPABASE_SERVICE_ROLE`
- Supabase project permissions
- Whether the action is using `app/utils/supabase.admin.ts`

### Reports or Workflow Pages Fail to Load

Check:

- `VITE_IACCS_API_BASE_URL`
- whether `/api` requests are being proxied in development
- whether the logged-in user has `ab_id` and `username` stored in local storage
- network tab response status and payload

### Activity Builder Links Are Broken

Check:

- `VITE_AB_LINK`
- whether the route is building `/activities/...` or `/budget/...` links from that base URL

### `cficoop.test` Does Not Open

Check:

- dev server is running
- host entry maps `cficoop.test` to `127.0.0.1`
- port `5173` is free
- firewall or local network rules are not blocking the server

## 10. Validation After Environment Changes

After changing environment values, restart the dev server.

Then run:

```sh
npm run typecheck
npm run build
```

For code changes tied to environment behavior, also run focused ESLint on the edited files.
