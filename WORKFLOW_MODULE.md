# Workflow Module Guide

This guide documents the workflow module: route structure, external Activity Builder endpoints, cache behavior, local storage dependencies, Activity Builder links, and common workflows.

## 1. Module Purpose

The workflow module helps users monitor Activity Builder workflow activity, including:

- active workflow dashboard metrics
- users with assigned workflows
- active user activity tracker
- assigned workflow detail drilldowns
- workflow history/reporting

Workflow data primarily comes from external Activity Builder APIs through `VITE_API_BASE_URL`.

## 2. Main Shell

| Area | File | Purpose |
| --- | --- | --- |
| Workflow shell | `app/routes/workflow.tsx` | Protected layout, sidebar navigation, theme/fullscreen controls, settings modal, responsive behavior, sign-out cleanup. |
| Route guard | `app/components/ProtectedRoute.tsx` | Redirects unauthenticated users to `/login`. |

The base `/workflow` route redirects to `/workflow/dashboard`.

The shell clears user and workflow/cache values during sign-out:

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
- cache keys beginning with `userActiveActivities_`

## 3. Routes

| URL | File | Purpose |
| --- | --- | --- |
| `/workflow` | `app/routes/workflow.tsx` | Protected workflow layout shell. |
| `/workflow/dashboard` | `app/routes/workflow.dashboard.tsx` | Active activities dashboard. |
| `/workflow/workflows` | `app/routes/workflow.workflows.tsx` | Users with assigned workflow activity. |
| `/workflow/workflow-tracker` | `app/routes/workflow.workflow-tracker.tsx` | Current user's active activity tracker. |
| `/workflow/assigned/:id` | `app/routes/workflow.assigned.$id.tsx` | Assigned workflow detail/drilldown route. |
| `/workflow/report` | `app/routes/workflow.report.tsx` | Workflow history and reporting. |

## 4. User Context Dependencies

Workflow routes depend on local storage values initialized by `landing-page.tsx`.

| Key | Purpose |
| --- | --- |
| `ab_id` | Activity Builder user ID used in workflow API payloads. |
| `username` | Activity Builder username used in workflow API payloads. |
| `fname`, `lname` | Displayed in the workflow shell profile area. |
| `theme` | Light/dark mode preference. |

If `ab_id` or `username` are missing, workflow API calls may not return user-specific data.

## 5. External API Endpoints

Workflow routes call these Activity Builder endpoints:

| Endpoint | Method | Call Site | Purpose |
| --- | --- | --- | --- |
| `/active-activities` | POST | `workflow.dashboard.tsx` | Dashboard active activity data. |
| `/user-activities` | POST | `workflow.workflows.tsx`, `workflow.assigned.$id.tsx` | Assigned user activity list and assigned detail data. |
| `/user-active-activities` | POST | `workflow.workflow-tracker.tsx` | Current user's active activity tracker. |
| `/workflow-history` | POST | `workflow.report.tsx` | Workflow history/report data. |

All are called through:

```text
${import.meta.env.VITE_API_BASE_URL}
```

Typical payload values include:

- `userid` or Activity Builder ID from `ab_id`
- `username`

## 6. Cache Keys

Workflow routes use local storage caching to avoid repeated external API calls.

| Key | Used By | Purpose |
| --- | --- | --- |
| `workflowDashboardData` | `workflow.dashboard.tsx` | Cached active activity dashboard data. |
| `userActivitiesData` | `workflow.workflows.tsx` | Cached user activities/assigned workflows. |
| `userActiveActivities_${ab_id}` | `workflow.workflow-tracker.tsx` | Cached current-user active activity tracker data. |
| `workflowHistory_${ab_id}` | `workflow.report.tsx` | Cached workflow history data. |

The workflow shell clears `workflowDashboardData`, `userActivitiesData`, and `userActiveActivities_*` during sign-out. If report history appears stale, check for `workflowHistory_${ab_id}` as well.

## 7. Activity Builder Links

Workflow tracker and report pages build Activity Builder links with:

```text
VITE_AB_LINK
```

Known usages:

- `workflow.workflow-tracker.tsx`
- `workflow.report.tsx`

Example link shape:

```text
${VITE_AB_LINK}/activities/${refno}
```

If workflow links open the wrong host or fail, check the current `VITE_AB_LINK` value.

## 8. Common Workflows

### View Active Activity Dashboard

1. User opens `/workflow/dashboard`.
2. Route reads `ab_id` and `username`.
3. Route checks `workflowDashboardData`.
4. If needed, route calls `/active-activities`.
5. Dashboard renders active workflow activity.

### View Assigned Workflow Users

1. User opens `/workflow/workflows`.
2. Route reads `ab_id` and `username`.
3. Route checks `userActivitiesData`.
4. If needed, route calls `/user-activities`.
5. User can open assigned workflow detail from a row.

### Open Assigned Workflow Detail

1. User opens `/workflow/assigned/:id` with query data.
2. Route reads `ab_id` and `username`.
3. Route calls `/user-activities`.
4. Route filters/displays assigned workflow detail.

### Track Active User Activities

1. User opens `/workflow/workflow-tracker`.
2. Route reads `ab_id` and `username`.
3. Route checks `userActiveActivities_${ab_id}`.
4. If needed, route calls `/user-active-activities`.
5. Rows link to Activity Builder with `VITE_AB_LINK`.

### Review Workflow History

1. User opens `/workflow/report`.
2. Route reads `ab_id` and `username`.
3. Route checks `workflowHistory_${ab_id}`.
4. If needed, route calls `/workflow-history`.
5. Rows link to Activity Builder activities with `VITE_AB_LINK`.

## 9. Supporting UI

Workflow routes primarily own their page UI directly.

Shared UI patterns used across workflow pages include:

- Ant Design tables, cards, tags, stats, modals, and filters
- `app/components/ui/AppPageHeader.tsx`
- `app/components/ui/DataTableToolbar.tsx`
- `app/components/ui/SummaryMetricCard.tsx`

## 10. Maintenance Notes

- Preserve `ab_id` and `username` payload behavior when editing workflow API calls.
- Be careful when changing cache keys; sign-out cleanup may need updates.
- If data appears stale, clear the relevant workflow cache key and retry.
- Keep Activity Builder link construction tied to `VITE_AB_LINK`.
- Avoid duplicating workflow endpoint strings if a shared API service is introduced later.
- Quote `$id` route filenames in PowerShell commands.
- Prefer focused validation for changed workflow files.

Focused validation examples:

```sh
npx eslint app/routes/workflow.dashboard.tsx app/routes/workflow.workflows.tsx
npx eslint "app/routes/workflow.assigned.$id.tsx"
npm run typecheck
npm run build
```

