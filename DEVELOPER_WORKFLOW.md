# Developer Workflow

This guide describes the recommended way to make safe, focused changes in this repository.

## 1. Before You Start

Check the current worktree:

```sh
git status --short
```

Use this to identify:

- files already changed by someone else
- documentation-only changes
- generated files
- unrelated local work

Do not revert unrelated changes unless that is explicitly requested.

## 2. Keep Changes Focused

Prefer small batches:

- one route
- one component group
- one service/data flow
- one documentation topic
- one bug fix

Avoid combining unrelated work such as UI polish, service refactors, lint cleanup, and behavior changes in the same batch.

## 3. Find Files

Prefer `rg` for searching:

```sh
rg -n "search text" app
rg --files app/routes
```

For Windows/PowerShell, keep patterns simple. If a pattern has complex escaping, use smaller searches or fixed-string search:

```sh
rg -F "literal text" app
```

## 4. PowerShell Route Filename Rules

Remix dynamic route filenames use `$`.

Examples:

- `app/routes/inventory.asset-tag.$id.tsx`
- `app/routes/inventory.product-key.$id.tsx`
- `app/routes/workflow.assigned.$id.tsx`

In PowerShell, quote these paths:

```sh
npx eslint "app/routes/inventory.asset-tag.$id.tsx"
```

Without quotes, PowerShell can treat `$id` as a variable and turn the filename into an invalid path.

## 5. Code Change Validation

For code changes, use focused validation first:

```sh
npx eslint <focused files>
npm run typecheck
npm run build
```

If focused ESLint is slow or times out, retry with a longer timeout before assuming the command is broken.

Full-project lint is available:

```sh
npm run lint
```

However, full lint may include legacy warnings/noise. Do not perform automatic repo-wide cleanup unless the task explicitly calls for it.

## 6. Docs-Only Validation

For documentation-only changes, build/typecheck is usually not required.

Recommended checks:

```sh
Get-Content -Path <doc-file>
git status --short
```

Confirm:

- the file exists
- formatting reads correctly
- README links are updated when a new top-level doc is added
- no code files changed accidentally

## 7. Build Warnings

Successful builds may still print non-blocking warnings, such as:

- Browserslist notices
- empty chunk warnings
- large chunk warnings

Treat a successful build with known warnings differently from a failed build. Record the difference when reporting validation.

## 8. Local Development Server

Run the dev server:

```sh
npm run dev
```

The dev server is configured for:

- host: `cficoop.test`
- port: `5173`

If the host does not resolve, see `ENVIRONMENT_SETUP.md`.

## 9. Working With Existing Patterns

Prefer existing project conventions:

- route-owned UI stays in `app/routes`
- reusable UI goes in `app/components` or `app/components/ui`
- Supabase table access goes in `app/services`
- domain interfaces go in `app/types`
- shared helpers go in `app/utils`
- auth state stays in `app/auth/AuthContext.tsx`

Add new abstractions only when they remove real duplication or clearly match an established local pattern.

## 10. Local Storage Caution

Several modules depend on local storage keys initialized by `landing-page.tsx`.

Common keys:

- `userAuthID`
- `userDept`
- `userOffice`
- `userOfficeID`
- `dept`
- `fname`
- `lname`
- `ab_id`
- `username`
- `access`
- `theme`

Do not rename or remove these keys without auditing all consuming routes. See `AUTH_AND_ACCESS.md` and `SERVICES_AND_DATA.md`.

## 11. Sensitive Values

Never commit real environment values.

Be especially careful with:

- `VITE_SUPABASE_SERVICE_ROLE`
- `VITE_AUTH_EXTERNAL_PASSWORD`
- production API credentials or tokens

Use `ENVIRONMENT_SETUP.md` for variable names and setup guidance, but keep actual values in local or deployment environment configuration.

## 12. Recommended Handoff Format

When finishing a change, report:

- what changed
- which files changed
- what validation ran
- what validation was skipped and why
- any remaining risk or follow-up

Example:

```text
Updated README and added developer workflow docs.
Validation: read the docs back and checked git status. Build/typecheck not run because this was docs-only.
```

## 13. Quick Command Reference

```sh
git status --short
rg --files
rg -n "text" app
npx eslint <focused files>
npm run typecheck
npm run build
npm run lint
npm run dev
npm start
```

