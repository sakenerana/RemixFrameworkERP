# Auth and Access Guide

This document explains how authentication, route protection, user context, and feature access work in the CFI Operations System.

## 1. Main Files

| File | Purpose |
| --- | --- |
| `app/auth/AuthContext.tsx` | Central Supabase auth context and auth actions. |
| `app/components/ProtectedRoute.tsx` | Private route guard that redirects unauthenticated users to `/login`. |
| `app/routes/login.tsx` | Login form and remembered credential behavior. |
| `app/routes/landing-page.tsx` | Main authenticated portal and local user-context initializer. |
| `app/utils/budgetAccess.ts` | Budget-specific access parsing and permission helper. |
| `app/utils/supabase.client.ts` | Standard Supabase client. |
| `app/utils/supabase.admin.ts` | Service-role Supabase client for admin user creation. |

## 2. Auth Provider

`AuthProvider` in `app/auth/AuthContext.tsx` wraps the application from `app/root.tsx`.

It stores:

- `session`
- `user`
- `token`
- `loading`
- `isAuthenticated`

It exposes:

- `signUp(email, password)`
- `signIn({ email, password })`
- `signIn({ phone })`
- `signOut()`
- `resetPassword(email)`
- `getUser()`
- `adminSignUp(email, password)`

On app load, it calls `supabase.auth.getSession()` and subscribes to `supabase.auth.onAuthStateChange`. Session, user, and token state are updated whenever Supabase auth state changes.

## 3. Login Flow

`app/routes/login.tsx` performs email/password sign-in with Supabase.

It also supports remembered credentials through local storage keys:

- `rememberedEmail`
- `rememberedPassword`

The remembered password is obfuscated, not securely encrypted. Treat this as a convenience feature, not a high-security credential store.

After successful login, downstream user/profile context is initialized by `landing-page.tsx`.

## 4. Protected Routes

`app/components/ProtectedRoute.tsx` checks `useAuth()`.

Behavior:

1. While `loading` is true, it shows a full-screen loading state.
2. Once loading completes, if `isAuthenticated` is false, it redirects to `/login`.
3. If authenticated, it renders the protected children.

Protected route shells include:

- `app/routes/inventory.tsx`
- `app/routes/budget.tsx`
- `app/routes/workflow.tsx`
- `app/routes/admin.tsx`
- `app/routes/hr.tsx`

## 5. Landing Page User Context

`app/routes/landing-page.tsx` is the main bridge between Supabase auth/profile data and the rest of the app.

After it loads the current user's profile, it stores these values in local storage:

| Key | Purpose |
| --- | --- |
| `userOfficeID` | Office ID for budget/workflow filters. |
| `userOffice` | Office name for filters and labels. |
| `userDept` | Department ID for inventory and budget filtering. |
| `dept` | Department name for access checks and reports. |
| `userAuthID` | Internal user/profile ID. |
| `fname` | First name used in route shell profile UI. |
| `lname` | Last name used in route shell profile UI. |
| `ab_id` | Activity Builder user ID for external API calls. |
| `username` | Activity Builder username for external API calls. |
| `access` | Serialized module access list. |

Many modules assume these keys exist. If a user bypasses or fails landing-page initialization, inventory, workflow, budget, and reporting pages may not have the IDs they need.

## 6. Access List Behavior

The `access` value is stored as a serialized list, usually JSON such as:

```json
[1, 2, 3]
```

`landing-page.tsx` parses this list and maps it to module visibility, such as:

- budget
- performance/reporting
- workflow
- inventory
- ticketing
- HR
- reports
- admin

Some older routes parse `access` directly with `JSON.parse(dataFetch?.access || "[]")`.

## 7. Budget Access Helper

`app/utils/budgetAccess.ts` provides two helpers.

`parseAccessList(access)`:

- accepts arrays
- accepts JSON strings
- accepts loose string formats
- returns numeric access values only

`canManageBudgetParticulars({ department })`:

- returns true for `finance`
- returns true for `it`
- returns true for `it department`

Current implementation is department-based. The `access` argument exists in the function signature but is not currently used for the decision.

Used by:

- `app/routes/budget.budgets.tsx`
- `app/routes/budget.budget-code.tsx`

## 8. Admin User Creation

Admin user creation uses `adminSignUp` from `AuthContext.tsx`.

Flow:

1. `app/routes/admin.users.tsx` calls `adminSignUp`.
2. `adminSignUp` calls `supabaseAdmin.auth.admin.createUser`.
3. The created email is auto-confirmed with `email_confirm: true`.

The admin client is defined in:

```text
app/utils/supabase.admin.ts
```

It uses:

```text
VITE_SUPABASE_SERVICE_ROLE
```

This key is sensitive. It should not be exposed to untrusted clients, logs, screenshots, or committed files.

## 9. Sign-Out Behavior

`signOut()` in `AuthContext.tsx` signs out from Supabase and clears in-memory auth state.

Route shell sign-out handlers also clear local storage keys before redirecting.

Commonly removed keys:

- `ab_id`
- `username`
- `dept`
- `fname`
- `lname`
- `userAuthID`
- `userDept`
- `userOffice`
- `userOfficeID`
- `access`
- `workflowDashboardData`
- `userActivitiesData`
- `hrDashboardData`

They also clear cache keys with prefixes such as:

- `budgetApproved_`
- `completedRequisition_`
- `userActiveActivities_`

Because sign-out cleanup is duplicated across route shells, changes to user context keys should update every shell consistently.

## 10. Module Dependencies on User Context

| Module | Common Keys Used |
| --- | --- |
| Inventory | `userAuthID`, `userDept`, `fname`, `lname`, `theme` |
| Budget | `ab_id`, `username`, `userDept`, `userOffice`, `userOfficeID`, `dept`, `access` |
| Workflow | `ab_id`, `username`, cached workflow data |
| Reporting | `ab_id`, `username`, `dept` |
| HR | `fname`, `lname`, `theme`, HR cache keys |
| Admin | Supabase auth session, `adminSignUp`, user/group/department services |

## 11. Security Notes

- `VITE_SUPABASE_SERVICE_ROLE` is sensitive.
- Avoid using the service-role client outside narrowly scoped admin actions.
- Do not add service-role values to docs, commits, logs, or screenshots.
- Local storage values can be modified by users; do not treat them as a secure authorization source by themselves.
- Client-side route visibility is helpful for UX, but sensitive data access should still be enforced by backend/Supabase rules.
- The remembered password feature in `login.tsx` is obfuscated, not a secure password vault.

## 12. Maintenance Guidance

- Keep `AuthContext.tsx` as the single source for Supabase auth state.
- Keep `ProtectedRoute` simple and route-shell agnostic.
- Preserve local storage key names unless all consuming modules are migrated together.
- When adding a new protected module, wrap its shell in `ProtectedRoute`.
- When adding a new module card to `landing-page.tsx`, update access parsing and documentation together.
- If sign-out cleanup changes, update all route shells that implement it.
- Prefer moving repeated access logic into `app/utils` rather than copying checks into many routes.

