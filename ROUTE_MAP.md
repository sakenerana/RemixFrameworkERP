# Route Map

This document maps the Remix route files in `app/routes` to their URL paths and main responsibilities.

Remix uses file-based routing. Dots in route filenames become nested path segments, and `$` marks dynamic path parameters.

Example:

```text
app/routes/inventory.asset-tag.$id.tsx
```

maps to:

```text
/inventory/asset-tag/:id
```

PowerShell note: quote route filenames containing `$` when running commands against them.

## Public and Auth Routes

| URL | File | Purpose |
| --- | --- | --- |
| `/` | `app/routes/_index.tsx` | Index route. |
| `/login` | `app/routes/login.tsx` | Supabase login and remembered email/password behavior. |
| `/signup` | `app/routes/signup.tsx` | User signup route. |
| `/forgot-password` | `app/routes/forgot-password.tsx` | Password reset route. |
| `/landing-page` | `app/routes/landing-page.tsx` | Main authenticated portal/dashboard and user-context initializer. |
| `/landing-page1` | `app/routes/landing-page1.tsx` | Older or alternate landing/auth flow. |
| `/under-construct` | `app/routes/under-construct.tsx` | Maintenance/placeholder page. |
| `/*` | `app/routes/$.tsx` | Catch-all route. |

Related files:

- `app/auth/AuthContext.tsx`
- `app/components/ProtectedRoute.tsx`
- `app/services/user.service.ts`
- `app/services/budget.service.ts`
- `app/services/*`

## Inventory Routes

Base shell:

| URL | File | Purpose |
| --- | --- | --- |
| `/inventory` | `app/routes/inventory.tsx` | Protected inventory layout, sidebar navigation, theme controls, quick create, sign-out cleanup. |

Dashboard and primary resources:

| URL | File | Purpose |
| --- | --- | --- |
| `/inventory/dashboard` | `app/routes/inventory.dashboard.tsx` | Inventory dashboard and summary metrics. |
| `/inventory/assets` | `app/routes/inventory.assets.tsx` | Active asset list for the user's department. |
| `/inventory/asset-tag/:id` | `app/routes/inventory.asset-tag.$id.tsx` | Asset detail, asset tag, checkout/check history. |
| `/inventory/licenses` | `app/routes/inventory.licenses.tsx` | License list. |
| `/inventory/product-key/:id` | `app/routes/inventory.product-key.$id.tsx` | License/product key detail. |
| `/inventory/accessories` | `app/routes/inventory.accessories.tsx` | Accessory list. |
| `/inventory/consumables` | `app/routes/inventory.consumables.tsx` | Consumable list. |
| `/inventory/components` | `app/routes/inventory.components.tsx` | Tech component list. |
| `/inventory/predefined-kit` | `app/routes/inventory.predefined-kit.tsx` | Predefined kit list. |

Form routes:

| URL | File | Purpose |
| --- | --- | --- |
| `/inventory/form-asset/*` | `app/routes/inventory.form-asset.$.tsx` | Create or edit asset records. |
| `/inventory/form-license/*` | `app/routes/inventory.form-license.$.tsx` | Create or edit license records. |
| `/inventory/form-accessory/*` | `app/routes/inventory.form-accessory.$.tsx` | Create or edit accessory records. |
| `/inventory/form-consumable/*` | `app/routes/inventory.form-consumable.$.tsx` | Create or edit consumable records. |
| `/inventory/form-component/*` | `app/routes/inventory.form-component.$.tsx` | Create or edit component records. |
| `/inventory/form-predefined-kit/*` | `app/routes/inventory.form-predefined-kit.$.tsx` | Create or edit predefined kit records. |

Checkout detail routes:

| URL | File | Purpose |
| --- | --- | --- |
| `/inventory/accessories-checkedout/:id` | `app/routes/inventory.accessories-checkedout.$id.tsx` | Accessory checkout details. |
| `/inventory/consumables-checkedout/:id` | `app/routes/inventory.consumables-checkedout.$id.tsx` | Consumable checkout details. |
| `/inventory/components-checkedout/:id` | `app/routes/inventory.components-checkedout.$id.tsx` | Component checkout details. |
| `/inventory/predefined-kit-checkedout/:id` | `app/routes/inventory.predefined-kit-checkedout.$id.tsx` | Predefined kit checkout details. |

Deleted/inactive record routes:

| URL | File | Purpose |
| --- | --- | --- |
| `/inventory/deleted-assets` | `app/routes/inventory.deleted-assets.tsx` | Inactive/deleted asset records. |
| `/inventory/deleted-accessories` | `app/routes/inventory.deleted-accessories.tsx` | Inactive/deleted accessory records. |
| `/inventory/deleted-license` | `app/routes/inventory.deleted-license.tsx` | Inactive/deleted license records. |
| `/inventory/deleted-consumables` | `app/routes/inventory.deleted-consumables.tsx` | Inactive/deleted consumable records. |
| `/inventory/deleted-components` | `app/routes/inventory.deleted-components.tsx` | Inactive/deleted component records. |
| `/inventory/deleted-predefined-kit` | `app/routes/inventory.deleted-predefined-kit.tsx` | Inactive/deleted predefined kit records. |

Inventory settings:

| URL | File | Purpose |
| --- | --- | --- |
| `/inventory/settings/suppliers` | `app/routes/inventory.settings.suppliers.tsx` | Supplier management. |
| `/inventory/settings/form-supplier/*` | `app/routes/inventory.settings.form-supplier.$.tsx` | Supplier create/edit form. |
| `/inventory/settings/deleted-suppliers` | `app/routes/inventory.settings.deleted-suppliers.tsx` | Deleted supplier records. |
| `/inventory/settings/categories` | `app/routes/inventory.settings.categories.tsx` | Category management. |
| `/inventory/settings/form-category/*` | `app/routes/inventory.settings.form-category.$.tsx` | Category create/edit form. |
| `/inventory/settings/deleted-category` | `app/routes/inventory.settings.deleted-category.tsx` | Deleted category records. |
| `/inventory/settings/manufacturers` | `app/routes/inventory.settings.manufacturers.tsx` | Manufacturer management. |
| `/inventory/settings/form-manufacturer/*` | `app/routes/inventory.settings.form-manufacturer.$.tsx` | Manufacturer create/edit form. |
| `/inventory/settings/deleted-manufacturer` | `app/routes/inventory.settings.deleted-manufacturer.tsx` | Deleted manufacturer records. |
| `/inventory/settings/locations` | `app/routes/inventory.settings.locations.tsx` | Location management. |
| `/inventory/settings/form-location/*` | `app/routes/inventory.settings.form-location.$.tsx` | Location create/edit form. |
| `/inventory/settings/deleted-location` | `app/routes/inventory.settings.deleted-location.tsx` | Deleted location records. |
| `/inventory/settings/companies` | `app/routes/inventory.settings.companies.tsx` | Company management. |
| `/inventory/settings/form-company/*` | `app/routes/inventory.settings.form-company.$.tsx` | Company create/edit form. |
| `/inventory/settings/deleted-company` | `app/routes/inventory.settings.deleted-company.tsx` | Deleted company records. |
| `/inventory/settings/depreciation` | `app/routes/inventory.settings.depreciation.tsx` | Depreciation management. |
| `/inventory/settings/form-depreciation/*` | `app/routes/inventory.settings.form-depreciation.$.tsx` | Depreciation create/edit form. |
| `/inventory/settings/deleted-depreciation` | `app/routes/inventory.settings.deleted-depreciation.tsx` | Deleted depreciation records. |
| `/inventory/settings/asset-model` | `app/routes/inventory.settings.asset-model.tsx` | Asset model management. |
| `/inventory/settings/form-asset-model/*` | `app/routes/inventory.settings.form-asset-model.$.tsx` | Asset model create/edit form. |
| `/inventory/settings/deleted-asset-model` | `app/routes/inventory.settings.deleted-asset-model.tsx` | Deleted asset model records. |

Inventory reports:

| URL | File | Purpose |
| --- | --- | --- |
| `/inventory/reports/activity-report` | `app/routes/inventory.reports.activity-report.tsx` | Inventory activity report. |
| `/inventory/reports/custom-asset-report` | `app/routes/inventory.reports.custom-asset-report.tsx` | Custom asset report/export flow. |

Related files:

- `app/services/asset.service.ts`
- `app/services/accessory.service.ts`
- `app/services/component.service.ts`
- `app/services/consumable.service.ts`
- `app/services/license.service.ts`
- `app/services/predefined_kit.service.ts`
- `app/services/supplier.service.ts`
- `app/services/manufacturer.service.ts`
- `app/services/location.service.ts`
- `app/services/category.service.ts`
- `app/services/company.service.ts`
- `app/services/depreciation.service.ts`
- `app/services/asset_model.service.ts`
- `app/components/checkout.tsx`
- `app/components/asset_tag.tsx`
- `app/components/product_key.tsx`

## Budget Routes

| URL | File | Purpose |
| --- | --- | --- |
| `/budget` | `app/routes/budget.tsx` | Protected budget layout, sidebar navigation, theme controls, sign-out cleanup. |
| `/budget/dashboard` | `app/routes/budget.dashboard.tsx` | Budget dashboard and external liquidation/requisition summaries. |
| `/budget/transactions` | `app/routes/budget.transactions.tsx` | Budget transaction list and Activity Builder links. |
| `/budget/budgets` | `app/routes/budget.budgets.tsx` | Budget list, allocation, and management screen. |
| `/budget/budgets/:id` | `app/routes/budget.budgets.$id.tsx` | Dynamic budget route. |
| `/budget/budget-details` | `app/routes/budget.budget-details.tsx` | Budget detail route using query parameters. |
| `/budget/budget-code` | `app/routes/budget.budget-code.tsx` | Budget code/particular management. |
| `/budget/report` | `app/routes/budget.report.tsx` | Budget reporting and history. |

Related files:

- `app/services/budget.service.ts`
- `app/services/budget_code.service.ts`
- `app/utils/budgetAccess.ts`
- `app/components/particulars.tsx`
- `app/components/liquidation.tsx`

## Workflow Routes

| URL | File | Purpose |
| --- | --- | --- |
| `/workflow` | `app/routes/workflow.tsx` | Protected workflow layout, sidebar navigation, theme controls, sign-out cleanup. |
| `/workflow/dashboard` | `app/routes/workflow.dashboard.tsx` | Active activity dashboard. |
| `/workflow/workflows` | `app/routes/workflow.workflows.tsx` | User workflow/activity list. |
| `/workflow/workflow-tracker` | `app/routes/workflow.workflow-tracker.tsx` | User active activity tracker. |
| `/workflow/assigned/:id` | `app/routes/workflow.assigned.$id.tsx` | Assigned workflow detail route using dynamic path and query data. |
| `/workflow/report` | `app/routes/workflow.report.tsx` | Workflow history/report route. |

Related endpoints:

- `/active-activities`
- `/user-activities`
- `/user-active-activities`
- `/workflow-history`

## Admin Routes

| URL | File | Purpose |
| --- | --- | --- |
| `/admin` | `app/routes/admin.tsx` | Protected admin layout. |
| `/admin/dashboard` | `app/routes/admin.dashboard.tsx` | Admin dashboard. |
| `/admin/users` | `app/routes/admin.users.tsx` | User management. |
| `/admin/groups` | `app/routes/admin.groups.tsx` | Group management. |
| `/admin/departments` | `app/routes/admin.departments.tsx` | Department management. |

Related files:

- `app/services/user.service.ts`
- `app/services/groups.service.ts`
- `app/services/department.service.ts`
- `app/utils/supabase.admin.ts`

## HR Routes

| URL | File | Purpose |
| --- | --- | --- |
| `/hr` | `app/routes/hr.tsx` | Protected HR layout. |
| `/hr/dashboard` | `app/routes/hr.dashboard.tsx` | HR dashboard. |
| `/hr/employees` | `app/routes/hr.employees.tsx` | Employee list/details. |

Related components:

- `app/components/HRKpiCard.tsx`
- `app/components/HcReportingChart.tsx`
- `app/components/HcGrowthChart.tsx`
- `app/components/EmpTypeChart.tsx`
- `app/components/DiversityChart.tsx`
- `app/components/DeptChart.tsx`
- `app/components/JobLevelChart.tsx`

## Operations and Reporting Routes

| URL | File | Purpose |
| --- | --- | --- |
| `/performancereport` | `app/routes/performancereport.tsx` | Combined performance reporting dashboard. |
| `/loanrelease` | `app/routes/loanrelease.tsx` | Loan release branch/satellite reporting. |
| `/loanrelease-staff` | `app/routes/loanrelease-staff.tsx` | Staff loan release reporting view. |
| `/newmembership` | `app/routes/newmembership.tsx` | New membership branch/satellite reporting. |
| `/newmembership-staff` | `app/routes/newmembership-staff.tsx` | Staff new membership reporting view. |
| `/collections` | `app/routes/collections.tsx` | Billing/collection reporting. |
| `/collection-staff` | `app/routes/collection-staff.tsx` | Staff collection reporting view. |
| `/collection-lgu` | `app/routes/collection-lgu.tsx` | LGU collection drilldown route using query parameters. |
| `/personnel` | `app/routes/personnel.tsx` | Personnel branch/satellite reporting. |
| `/personnel-staff` | `app/routes/personnel-staff.tsx` | Staff personnel reporting view. |
| `/billing` | `app/routes/billing.tsx` | Billing route. |
| `/settings` | `app/routes/settings.tsx` | Settings/sign-out related route. |

Related components:

- `app/components/PerformanceCharts.tsx`
- `app/components/DailyDetailsChart.tsx`
- `app/components/BranchTopRightSider.tsx`
- `app/components/MetricCardLoanRelease.tsx`
- `app/components/MetricCardNewMembership.tsx`
- `app/components/MetricCardCollection.tsx`
- `app/components/MetricCardPersonnel.tsx`

Related endpoint families:

- `/newmembers/...`
- `/loanprocessingv2/...`
- `/branches-satellites-summary/...`
- `/api/external/iaccs-monitoring/billing/...`

## Route Shell Behavior

The main protected route shells share several behaviors:

- Wrap content in `ProtectedRoute`.
- Redirect base module URLs to dashboard routes.
- Read `fname`, `lname`, and `theme` from local storage.
- Support dark mode.
- Support sidebar collapse and responsive mobile layout.
- Clear user/session/cache local storage keys on sign-out.
- Link back to `/landing-page` as the portal switch route.

Shell files:

- `app/routes/inventory.tsx`
- `app/routes/budget.tsx`
- `app/routes/workflow.tsx`
- `app/routes/admin.tsx`
- `app/routes/hr.tsx`

## Dynamic and Splat Routes

| Pattern | Meaning |
| --- | --- |
| `$id` | Dynamic path parameter named `id`. |
| `$.tsx` | Catch-all/splat route. |
| `form-asset.$.tsx` | Splat form route for create/edit variants. |

When using PowerShell, quote filenames containing `$`:

```sh
npx eslint "app/routes/inventory.asset-tag.$id.tsx"
```

