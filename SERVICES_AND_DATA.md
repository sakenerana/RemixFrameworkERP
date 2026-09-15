# Services and Data Map

This document maps the data layer for the CFI Operations System.

Use this with `ROUTE_MAP.md`:

- `ROUTE_MAP.md` answers: which file owns this screen?
- `SERVICES_AND_DATA.md` answers: where does this screen's data come from?

## 1. Data Access Overview

The app uses two primary data sources:

1. Supabase
   - Authentication
   - User/profile records
   - Inventory tables
   - Budget setup tables
   - Admin/org setup tables
   - Activity/report tables

2. External IACCS/activity-builder APIs
   - Workflow and activity data
   - Budget liquidation/requisition history
   - Loan release metrics
   - New membership metrics
   - Billing/collection metrics
   - Personnel metrics

Most Supabase access is centralized in `app/services`. External API calls are currently made directly from routes and shared reporting components with Axios.

## 2. Supabase Clients

| File | Purpose | Environment Variables |
| --- | --- | --- |
| `app/utils/supabase.client.ts` | Main browser/client Supabase client. | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` |
| `app/utils/supabase.admin.ts` | Admin Supabase client for privileged auth actions. | `VITE_SUPABASE_URL`, `VITE_SUPABASE_SERVICE_ROLE` |
| `app/lib/supabase.ts` | Legacy or compatibility Supabase client with hardcoded public config. | None |

Guidance:

- New code should prefer `app/utils/supabase.client.ts`.
- Service-role usage must stay tightly scoped and treated as sensitive.
- Avoid adding new imports from `app/lib/supabase.ts`; it uses hardcoded configuration.

## 3. Service Layer Pattern

Most service files follow this shape:

1. Import the shared Supabase client.
2. Call `supabase.from("<table>")`.
3. Select, insert, update, delete, or count rows.
4. Throw the Supabase `error` when present.
5. Return the selected row, list, count, or shaped report payload.

Common method names include:

- `createPost`
- `getPostById`
- `getAllPosts`
- `getAllPostsInactive`
- `getTableCounts`
- `updatePost`
- `activateStatus`
- `deactivateStatus`
- `deletePost`

Some names are generic even when the table is not `posts`. Check the table reference before reusing a method.

## 4. Inventory Services

| Service File | Main Tables | Related Type Files | Purpose |
| --- | --- | --- | --- |
| `app/services/asset.service.ts` | `assets`, `assets_check`, `activity_report` | `asset.type.ts`, `custom_asset.type.ts`, `activity_report.type.ts` | Asset CRUD, asset checkout/check records, custom asset report shaping. |
| `app/services/accessory.service.ts` | `accessories`, `accessories_check` | `accessories.type.ts`, `accessory_report.type.ts` | Accessory CRUD, checkout records, counts, active/inactive status changes. |
| `app/services/component.service.ts` | `components`, `components_check` | `component.type.ts` | Tech component CRUD, checkout records, counts, active/inactive status changes. |
| `app/services/consumable.service.ts` | `consumables`, `consumables_check` | `consumable.type.ts` | Consumable CRUD, checkout records, counts, active/inactive status changes. |
| `app/services/license.service.ts` | `licenses`, `license_check` | `license.type.ts`, `license_report.type.ts` | License CRUD, product key/check records, counts, active/inactive status changes. |
| `app/services/predefined_kit.service.ts` | `predefined`, `predefined_check` | `predefined_kit.type.ts` | Predefined kit CRUD and checkout records. |
| `app/services/activity_report.ts` | `activity_report` | `activity_report.type.ts` | Activity report reads. |

Common related tables selected through Supabase joins include:

- `status_labels`
- `departments`
- `asset_model`
- `locations`
- `manufacturers`
- `categories`
- `depreciations`
- `users`

Inventory routes usually filter by `department_id` from local storage key `userDept`.

## 5. Inventory Settings Services

| Service File | Main Table | Related Type File | Purpose |
| --- | --- | --- | --- |
| `app/services/supplier.service.ts` | `suppliers` | `supplier.type.ts` | Supplier CRUD and status management. |
| `app/services/manufacturer.service.ts` | `manufacturers` | `manufacturer.type.ts` | Manufacturer CRUD and status management. |
| `app/services/location.service.ts` | `locations` | `location.type.ts` | Location CRUD and status management. |
| `app/services/category.service.ts` | `categories` | `category.type.ts` | Category CRUD, status management, and counting. |
| `app/services/company.service.ts` | `companies` | `company.type.ts` | Company CRUD and status management. |
| `app/services/depreciation.service.ts` | `depreciations` | `depreciation.type.ts` | Depreciation CRUD and status management. |
| `app/services/asset_model.service.ts` | `asset_model` | `asset_model.tpye.ts` | Asset model CRUD, joins to manufacturer/category/depreciation/supplier data. |

Note: `asset_model.tpye.ts` appears to have a filename typo. Keep imports as-is unless renaming is handled as a coordinated refactor.

## 6. Budget Services

| Service File | Main Tables | Related Type Files | Purpose |
| --- | --- | --- | --- |
| `app/services/budget.service.ts` | `budget`, `unbudget`, `budget_code` | `budget.type.ts` | Budget CRUD, unbudgeted requisition records, budget code joins, allocation/status operations. |
| `app/services/budget_code.service.ts` | `budget_code` | `budget.type.ts` | Budget code/particular CRUD. |

Budget routes also make direct external API calls to activity-builder endpoints for requisition/liquidation data. See the external API section below.

Access-related helper:

- `app/utils/budgetAccess.ts`
  - `parseAccessList`
  - `canManageBudgetParticulars`

## 7. Admin and Organization Services

| Service File | Main Tables | Related Type Files | Purpose |
| --- | --- | --- | --- |
| `app/services/user.service.ts` | `users`, `profile` | `user.type.ts` | User profile reads/updates, profile lookup by auth ID, user counts. |
| `app/services/department.service.ts` | `departments`, `posts` | `department.type.ts` | Department CRUD plus some legacy/example `posts` methods. |
| `app/services/groups.service.ts` | `users_groups` | `groups.type.ts` | Group CRUD and status management. |
| `app/services/office.service.ts` | `office` | `office.type.ts` | Office CRUD and status management. |

Admin user creation is handled through:

- `app/auth/AuthContext.tsx`
- `app/utils/supabase.admin.ts`

## 8. Miscellaneous and Legacy Services

| Service File | Main Tables | Related Type Files | Purpose |
| --- | --- | --- | --- |
| `app/services/dashboard.service.ts` | `posts` | None obvious | Generic/example dashboard CRUD methods against `posts`. |
| `app/services/requestable_item.service.ts` | `posts` | `requestable_item.type.ts` | Generic/example CRUD methods against `posts`. |
| `app/services/report.service.ts` | `posts` | Report type files | Generic/example report CRUD methods against `posts`. |

These services look less domain-specific than the inventory/budget/admin services. Verify current usage before extending them.

## 9. Type Files by Domain

Inventory resources:

- `app/types/asset.type.ts`
- `app/types/accessories.type.ts`
- `app/types/component.type.ts`
- `app/types/consumable.type.ts`
- `app/types/license.type.ts`
- `app/types/predefined_kit.type.ts`

Inventory settings:

- `app/types/supplier.type.ts`
- `app/types/manufacturer.type.ts`
- `app/types/location.type.ts`
- `app/types/category.type.ts`
- `app/types/company.type.ts`
- `app/types/depreciation.type.ts`
- `app/types/asset_model.tpye.ts`

Reports:

- `app/types/activity_report.type.ts`
- `app/types/accessory_report.type.ts`
- `app/types/asset_maintenance_report.type.ts`
- `app/types/custom_asset.type.ts`
- `app/types/depreciation_report.type.ts`
- `app/types/license_report.type.ts`
- `app/types/unaccepted_asset_report.type.ts`

Organization and admin:

- `app/types/user.type.ts`
- `app/types/department.type.ts`
- `app/types/groups.type.ts`
- `app/types/office.type.ts`

Budget and request workflows:

- `app/types/budget.type.ts`
- `app/types/requestable_item.type.ts`
- `app/types/requested.type.ts`

Shared:

- `app/types/audit_log.type.ts`
- `app/types/deleted.type.ts`

## 10. External API Calls Outside Services

Many reporting and workflow pages call external APIs directly with Axios. These are not yet centralized in a service layer.

### Workflow and Activity Builder

| Endpoint | Current Call Sites | Purpose |
| --- | --- | --- |
| `/active-activities` | `workflow.dashboard.tsx` | Workflow dashboard active activity list. |
| `/user-activities` | `workflow.workflows.tsx`, `workflow.assigned.$id.tsx` | User activity/workflow list and assigned detail. |
| `/user-active-activities` | `workflow.workflow-tracker.tsx`, `landing-page.tsx` | Active tracker data and landing page activity data. |
| `/workflow-history` | `workflow.report.tsx` | Workflow history/reporting. |

### Budget External Data

| Endpoint | Current Call Sites | Purpose |
| --- | --- | --- |
| `/completed-requisition-liquidation` | `budget.dashboard.tsx`, `budget.transactions.tsx`, `budget.budgets.tsx`, `budget.report.tsx`, `components/particulars.tsx` | Budget requisition/liquidation history, approved budgets, transaction/report data. |

### Loan Release and New Membership

| Endpoint | Current Call Sites | Purpose |
| --- | --- | --- |
| `/loanprocessingv2/branch-data/:year` | `landing-page.tsx`, `PerformanceCharts.tsx` | Loan release branch summary. |
| `/loanprocessingv2/branch-satellite-data/:year` | `loanrelease.tsx` | Loan release branch/satellite drilldown. |
| `/loanprocessingv2/count/:year/:month` | `DailyDetailsChart.tsx` | Daily loan release counts. |
| `/newmembers/branch-data/:year` | `landing-page.tsx`, `PerformanceCharts.tsx` | New membership branch summary. |
| `/newmembers/branch-satellite-data/:year` | `newmembership.tsx` | New membership branch/satellite drilldown. |
| `/newmembers/count/:year/:month` | `DailyDetailsChart.tsx` | Daily new membership counts. |

### Personnel and Billing

| Endpoint | Current Call Sites | Purpose |
| --- | --- | --- |
| `/branches-satellites-summary/:year` | `personnel.tsx`, `BranchTopRightSider.tsx` | Personnel branch/satellite summaries. |
| `/monthly-completed-totals/:year` | `performancereport.tsx` | Personnel monthly totals. |
| `/api/external/iaccs-monitoring/billing/department` | `collections.tsx`, `PerformanceCharts.tsx`, `BranchTopRightSider.tsx` | Collection/billing department totals. |
| `/api/external/iaccs-monitoring/billing/date` | `performancereport.tsx`, `DailyDetailsChart.tsx`, `landing-page.tsx` | Billing totals by date. |

### External Links

`VITE_AB_LINK` is used to build Activity Builder deep links in:

- `components/liquidation.tsx`
- `budget.transactions.tsx`
- `budget.report.tsx`
- `workflow.workflow-tracker.tsx`
- `workflow.report.tsx`

## 11. Local Storage Data Dependencies

Several service/API flows depend on local storage values set by login/landing behavior.

| Key | Used For |
| --- | --- |
| `userAuthID` | Supabase user/profile ID for inventory forms and checkout. |
| `userDept` | Department filtering for inventory and budget screens. |
| `userOfficeID` | Budget office filtering/allocation. |
| `userOffice` | Budget transaction filters and UI labels. |
| `dept` | Department name, budget access checks, reporting filters. |
| `ab_id` | External activity-builder API request user ID. |
| `username` | External activity-builder API request username. |
| `access` | Feature/module access parsing. |

If any of these keys change, audit every module that reads local storage.

## 12. Recommended Data-Layer Practices

- Prefer adding Supabase table access to the relevant `app/services` file.
- Keep direct Supabase table calls out of route components when a service already exists.
- Use the existing type files or add a focused type near the matching domain.
- Keep external API endpoint strings grouped if a route/component makes many related calls.
- Preserve thrown Supabase errors unless the caller already has a specific user-facing error path.
- Avoid using `app/lib/supabase.ts` for new code.
- Keep service-role actions isolated and reviewed carefully.

## 13. Cleanup Opportunities

- Centralize repeated external Axios calls into API service modules.
- Rename generic service methods like `createPost` where the domain is no longer `posts`.
- Review `dashboard.service.ts`, `requestable_item.service.ts`, and `report.service.ts` for legacy/example `posts` usage.
- Consider replacing `app/lib/supabase.ts` with the environment-based client everywhere.
- Gradually improve service return types instead of relying on broad or implicit values.
- Keep cleanup batches focused; do not combine data-layer refactors with UI changes unless required.

