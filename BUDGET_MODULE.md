# Budget Module Guide

This guide documents the budget module: route structure, budget services, external requisition/liquidation data, access rules, local storage dependencies, and common workflows.

## 1. Module Purpose

The budget module helps users monitor and manage department budget activity, including:

- Annual budget allocations
- Completed requisitions and liquidation activity
- Budget transactions
- Budget details by department
- Budget code/particular management
- Budget reporting
- Unbudgeted requisition tracking

The module combines Supabase budget records with external Activity Builder data.

## 2. Main Shell

| Area | File | Purpose |
| --- | --- | --- |
| Budget shell | `app/routes/budget.tsx` | Protected layout, sidebar navigation, theme/fullscreen controls, settings modal, responsive behavior, sign-out cleanup. |
| Route guard | `app/components/ProtectedRoute.tsx` | Redirects unauthenticated users to `/login`. |

The base `/budget` route redirects to `/budget/dashboard`.

The shell clears user and budget/workflow cache values during sign-out, including cache prefixes:

- `budgetApproved_`
- `completedRequisition_`
- `userActiveActivities_`

## 3. Routes

| URL | File | Purpose |
| --- | --- | --- |
| `/budget` | `app/routes/budget.tsx` | Protected budget layout shell. |
| `/budget/dashboard` | `app/routes/budget.dashboard.tsx` | Annual allocation, completed requisition, liquidation, and spending summary. |
| `/budget/transactions` | `app/routes/budget.transactions.tsx` | Completed requisition/liquidation transaction list with Activity Builder links. |
| `/budget/budgets` | `app/routes/budget.budgets.tsx` | Budget list, allocation management, unbudgeted requests, and budget usage overview. |
| `/budget/budgets/:id` | `app/routes/budget.budgets.$id.tsx` | Dynamic budget route. |
| `/budget/budget-details` | `app/routes/budget.budget-details.tsx` | Department budget detail route using query parameters and particulars. |
| `/budget/budget-code` | `app/routes/budget.budget-code.tsx` | Budget code/particular management and department-to-particular mapping. |
| `/budget/report` | `app/routes/budget.report.tsx` | Budget reporting and budget history. |

## 4. User Context Dependencies

Budget routes commonly read values initialized by `landing-page.tsx`.

| Key | Purpose |
| --- | --- |
| `ab_id` | Activity Builder user ID for external API requests. |
| `username` | Activity Builder username for external API requests. |
| `userDept` | Department ID used for budget filtering. |
| `userOffice` | Office/branch name used to filter transactions. |
| `userOfficeID` | Office ID used when creating or updating budget allocation records. |
| `dept` | Department name used for access checks and report filtering. |
| `access` | Serialized access list, refreshed in some budget screens. |

If `ab_id`, `username`, or `userDept` are missing, Activity Builder budget data may not load.

## 5. Services and Tables

| Service | Main Tables | Purpose |
| --- | --- | --- |
| `app/services/budget.service.ts` | `budget`, `unbudget`, `budget_code` | Budget allocation CRUD, unbudgeted requisitions, active/inactive budget records, department budget queries, budget particulars lookup. |
| `app/services/budget_code.service.ts` | `budget_code` | Budget particular CRUD. |

Related type file:

- `app/types/budget.type.ts`

Related helper:

- `app/utils/budgetAccess.ts`

## 6. External API Data

Budget routes and components call the Activity Builder endpoint:

```text
POST ${import.meta.env.VITE_API_BASE_URL}/completed-requisition-liquidation
```

Current call sites include:

- `app/routes/budget.dashboard.tsx`
- `app/routes/budget.transactions.tsx`
- `app/routes/budget.budgets.tsx`
- `app/routes/budget.report.tsx`
- `app/components/particulars.tsx`

The request generally depends on:

- `ab_id`
- `username`
- department or office filters
- selected/current year

## 7. Cache Keys

Budget pages cache expensive Activity Builder responses in local storage.

Known cache key prefixes:

- `budgetApproved_`
- `completedRequisition_`

Examples:

- `budgetApproved_${userId}_${departmentId}_${currentYear}`
- `budgetApproved_${userId}_${departmentId}`
- `completedRequisition_${userId}_${departmentId}`

When budget data appears stale, clear the matching cache key or sign out to trigger shell cleanup.

## 8. Access and Permissions

Budget access is partly route/session based and partly department based.

Helper file:

```text
app/utils/budgetAccess.ts
```

`canManageBudgetParticulars({ department })` currently allows:

- `finance`
- `it`
- `it department`

Used by:

- `app/routes/budget.budgets.tsx`
- `app/routes/budget.budget-code.tsx`

`parseAccessList(access)` can normalize arrays, JSON strings, and loose string formats into numeric access values, but the current budget particular management decision is department based.

## 9. Activity Builder Links

Budget transaction/report pages build Activity Builder deep links with:

```text
VITE_AB_LINK
```

Known link uses:

- activity links in `budget.transactions.tsx`
- budget links in `budget.report.tsx`
- activity links in `app/components/liquidation.tsx`

If links are broken, check `VITE_AB_LINK` in the current environment.

## 10. Supporting Components

| Component | Purpose |
| --- | --- |
| `app/components/particulars.tsx` | Displays department budget particulars, allocation, spent, remaining, and completed requisition spend. |
| `app/components/liquidation.tsx` | Displays liquidation/requisition row data and Activity Builder links. |
| `app/components/ui/AppPageHeader.tsx` | Shared page header UI. |
| `app/components/ui/DataTableToolbar.tsx` | Shared table toolbar UI. |
| `app/components/ui/SummaryMetricCard.tsx` | Shared summary card UI. |

`app/components/budget_layout.tsx` appears to be legacy/commented layout code. The active shell is `app/routes/budget.tsx`.

## 11. Common Workflows

### View Dashboard

1. User opens `/budget/dashboard`.
2. Route reads `ab_id`, `username`, and `userDept`.
3. Route checks `budgetApproved_*` cache.
4. If needed, route calls `/completed-requisition-liquidation`.
5. Dashboard renders annual allocation, completed requisitions, liquidation, and monthly spending.

### View Transactions

1. User opens `/budget/transactions`.
2. Route reads `ab_id`, `username`, `dept`, `userOffice`, and `userDept`.
3. Route checks `completedRequisition_*` cache.
4. Route combines external completed requisition data with Supabase budget data.
5. Table rows link to Activity Builder through `VITE_AB_LINK`.

### Manage Budgets

1. User opens `/budget/budgets`.
2. Route loads active budget allocations from Supabase.
3. Route fetches completed requisition/liquidation data.
4. User can create or adjust allocations when allowed by screen logic.
5. Budget records are stored in the `budget` table.
6. Unbudgeted requests are stored in the `unbudget` table.

### Manage Budget Particulars

1. User opens `/budget/budget-code`.
2. Route checks `canManageBudgetParticulars`.
3. Allowed users can manage records in `budget_code`.
4. Users can map particulars to departments.

### View Budget Details

1. User opens `/budget/budget-details`.
2. Route loads selected budget detail.
3. `Particulars` component summarizes mapped particulars and completed requisition spend.

### View Budget Report

1. User opens `/budget/report`.
2. Route fetches budget and completed requisition/liquidation history.
3. Route filters by department/user context.
4. Rows may link to Activity Builder budget pages through `VITE_AB_LINK`.

## 12. Maintenance Notes

- Preserve local storage key names unless all budget routes are migrated together.
- Keep `completed-requisition-liquidation` request payload assumptions consistent across dashboard, transactions, budgets, report, and particulars.
- Be careful with budget cache keys when changing filters or years.
- Keep department-based permission checks in `budgetAccess.ts` rather than duplicating logic.
- Do not assume `access` alone controls budget particular permissions; current logic is department based.
- Quote dynamic route filenames containing `$` in PowerShell commands.
- Avoid broad lint cleanup when changing budget screens; use focused validation.

Focused validation examples:

```sh
npx eslint app/routes/budget.dashboard.tsx app/routes/budget.transactions.tsx
npx eslint "app/routes/budget.budgets.$id.tsx"
npm run typecheck
npm run build
```

