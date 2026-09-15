# Reporting Module Guide

This guide documents the operational reporting pages outside the inventory, budget, and workflow modules.

## 1. Module Purpose

The reporting area gives CFI users visibility into operational performance across:

- performance report summary
- loan releases
- new memberships
- collections and billing
- personnel activity
- branch and satellite rankings
- daily/monthly trends

Most reporting data comes from external IACCS/activity-builder APIs through `VITE_API_BASE_URL` and `VITE_IACCS_API_BASE_URL`.

## 2. Routes

| URL | File | Purpose |
| --- | --- | --- |
| `/performancereport` | `app/routes/performancereport.tsx` | Combined operational performance report dashboard. |
| `/loanrelease` | `app/routes/loanrelease.tsx` | Loan release branch/satellite reporting. |
| `/loanrelease-staff` | `app/routes/loanrelease-staff.tsx` | Staff-facing loan release entry/view. |
| `/newmembership` | `app/routes/newmembership.tsx` | New membership branch/satellite reporting. |
| `/newmembership-staff` | `app/routes/newmembership-staff.tsx` | Staff-facing new membership entry/view. |
| `/collections` | `app/routes/collections.tsx` | Collection/billing branch and satellite reporting. |
| `/collection-staff` | `app/routes/collection-staff.tsx` | Staff-facing collection entry/view. |
| `/collection-lgu` | `app/routes/collection-lgu.tsx` | Collection LGU drilldown using query parameters. |
| `/personnel` | `app/routes/personnel.tsx` | Personnel branch/satellite activity reporting. |
| `/personnel-staff` | `app/routes/personnel-staff.tsx` | Staff-facing personnel entry/view. |
| `/billing` | `app/routes/billing.tsx` | Billing placeholder/maintenance route. |

## 3. User Context Dependencies

Reporting routes commonly read:

| Key | Purpose |
| --- | --- |
| `ab_id` | Activity Builder user ID used in API params. |
| `username` | Activity Builder username used in API params. |
| `dept` | Department name used in some report filters/context. |

If `ab_id` or `username` are missing, several reporting APIs may fail or return incomplete user-scoped data.

## 4. Shared Components

| Component | Purpose |
| --- | --- |
| `app/components/PerformanceCharts.tsx` | Branch/satellite ranking charts for membership, loan release, and collection metrics. |
| `app/components/DailyDetailsChart.tsx` | Daily chart for new membership, loan releases, and collections by selected month/year. |
| `app/components/BranchTopRightSider.tsx` | Top branch sidebar/ranking component across reporting metrics. |
| `app/components/MetricCardLoanRelease.tsx` | Loan release metric card. |
| `app/components/MetricCardNewMembership.tsx` | New membership metric card. |
| `app/components/MetricCardCollection.tsx` | Collection metric card. |
| `app/components/MetricCardPersonnel.tsx` | Personnel metric card. |
| `app/components/MetricCard.tsx` | Generic metric card. |

## 5. Endpoint Families

### Loan Release

| Endpoint | Used By | Purpose |
| --- | --- | --- |
| `/loanprocessingv2/count/:year` | `performancereport.tsx` | Loan release count summary. |
| `/loanprocessingv2/count/:year/:month` | `DailyDetailsChart.tsx` | Daily loan release count by month. |
| `/loanprocessingv2/branch-data/:year` | `PerformanceCharts.tsx`, `BranchTopRightSider.tsx` | Loan release branch ranking data. |
| `/loanprocessingv2/branch-satellite-data/:year` | `loanrelease.tsx`, `PerformanceCharts.tsx` | Loan release branch/satellite drilldown. |

### New Membership

| Endpoint | Used By | Purpose |
| --- | --- | --- |
| `/newmembers/count/:year` | `performancereport.tsx` | New membership count summary. |
| `/newmembers/count/:year/:month` | `DailyDetailsChart.tsx` | Daily new membership count by month. |
| `/newmembers/branch-data/:year` | `newmembership.tsx`, `PerformanceCharts.tsx` | New membership branch ranking data. |
| `/newmembers/branch-satellite-data/:year` | `newmembership.tsx`, `PerformanceCharts.tsx` | New membership branch/satellite drilldown. |

### Collections and Billing

| Endpoint | Used By | Purpose |
| --- | --- | --- |
| `/api/external/iaccs-monitoring/billing/department` | `collections.tsx`, `PerformanceCharts.tsx`, `BranchTopRightSider.tsx` | Billing/collection branch and department totals. |
| `/api/external/iaccs-monitoring/billing/date` | `performancereport.tsx`, `DailyDetailsChart.tsx` | Billing/collection totals by date. |

### Personnel

| Endpoint | Used By | Purpose |
| --- | --- | --- |
| `/api/external/activitybuilder/branches-satellites-summary/:year` | `personnel.tsx`, `BranchTopRightSider.tsx` | Personnel branch/satellite activity summaries. |
| `/api/external/activitybuilder/monthly-completed-totals/:year` | `performancereport.tsx` | Personnel monthly completed totals. |

## 6. Query Parameters and Filters

Common filters:

- `year`
- `month`
- branch names
- department names
- selected month ranges

Routes using `useSearchParams` include:

- `loanrelease.tsx`
- `newmembership.tsx`
- `collections.tsx`
- `collection-lgu.tsx`
- `personnel.tsx`
- `BranchTopRightSider.tsx`

`collection-lgu.tsx` uses query parameters for drilldown display values such as:

- `branch`
- `department`
- `year`
- `month`
- `paid`
- `billed`
- `geos`

## 7. Common Workflows

### View Performance Report

1. User opens `/performancereport`.
2. Route loads yearly metric summaries.
3. Shared charts load branch/satellite and daily details.
4. User can inspect loan release, membership, collection, and personnel performance.

### View Loan Release Drilldown

1. User opens `/loanrelease`.
2. Route reads selected year from query params or defaults to current year.
3. Route reads `ab_id` and `username`.
4. Route calls `/loanprocessingv2/branch-satellite-data/:year`.
5. Page renders branch cards and satellite details.

### View New Membership Drilldown

1. User opens `/newmembership`.
2. Route reads selected year from query params or defaults to current year.
3. Route reads `ab_id` and `username`.
4. Route calls `/newmembers/branch-satellite-data/:year`.
5. Page renders branch cards and satellite details.

### View Collections

1. User opens `/collections`.
2. Route reads selected year and month range.
3. Route reads `ab_id` and `username`.
4. Route calls billing department endpoint.
5. Page maps branch, satellite/department, paid, billed, cash, and non-cash totals.
6. LGU drilldown can open through query params.

### View Personnel

1. User opens `/personnel`.
2. Route reads selected year.
3. Route reads `ab_id` and `username`.
4. Route calls branch/satellite personnel summary endpoint.
5. Page renders branch cards and top staff/activity information.

## 8. Data Shape Notes

Reporting pages normalize external API responses into UI-friendly card/chart shapes.

Common fields include:

- `branch_name`
- `branch_total`
- `branch_total_activities`
- `satellites`
- `satellite_name`
- `satellite_total`
- `total_paid`
- `total_billed`
- `total_cash_payment`
- `total_non_cash_payment`
- `daily_counts`

Several views filter out placeholder names such as `No branch` or `No satellite`.

## 9. Maintenance Notes

- Preserve `ab_id` and `username` params when editing external API calls.
- Keep `VITE_API_BASE_URL` calls separate from direct `VITE_IACCS_API_BASE_URL` calls; they target different API paths.
- Be careful when changing year/month logic because multiple charts share selected year/month assumptions.
- Staff routes may be simple entry/redirect/view routes; verify before adding shared behavior.
- If branch/satellite numbers look wrong, inspect response shape before changing UI calculations.
- Prefer updating shared components like `PerformanceCharts.tsx` and `DailyDetailsChart.tsx` when behavior is common across metrics.
- Use focused validation for changed reporting routes/components.

Focused validation example:

```sh
npx eslint app/routes/performancereport.tsx app/components/PerformanceCharts.tsx app/components/DailyDetailsChart.tsx
npm run typecheck
npm run build
```

