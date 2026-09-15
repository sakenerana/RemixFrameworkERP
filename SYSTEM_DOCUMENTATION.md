# Whole System Documentation

## 1. System Summary

This system is a Remix, Vite, React, TypeScript application for CFI internal operations. It combines several operational portals inside one frontend:

- Inventory and asset management
- Budget tracking and liquidation reporting
- Workflow tracking and activity monitoring
- HR and personnel dashboards
- Loan release, new membership, collection, and performance reporting
- Admin setup for users, groups, and departments

The application uses Supabase for authentication and database access, plus external IACCS/activity-builder APIs for operational reporting data. Most pages are client-side Remix routes protected by a shared authentication context.

## 2. Technical Stack

| Area | Technology |
| --- | --- |
| Runtime | Node.js 20+ |
| Framework | Remix 2 with Vite |
| UI | React 18, Ant Design, Tailwind CSS |
| Icons | Ant Design Icons, React Icons, Lucide React |
| Charts | Recharts, AntV G2Plot |
| Reports and exports | PDF, DOCX, XLSX libraries |
| State | React Context, Redux Toolkit |
| Backend services | Supabase, external IACCS/activity-builder APIs |
| Language | TypeScript |

## 3. High-Level Architecture

The system is organized around route groups. Each group owns its screens and layout behavior, while shared concerns live under `app/auth`, `app/services`, `app/types`, `app/components`, and `app/utils`.

```text
app/
  auth/          Authentication context and auth helpers
  components/    Shared UI, charts, cards, route helpers, checkout/chat widgets
  components/ui/ Smaller reusable UI primitives
  data/          Static JSON data
  hooks/         Shared hooks
  lib/           Additional Supabase client utilities
  routes/        Remix file-based routes
  services/      Supabase data-access service modules
  state/         Redux store and slices
  style/         Ant Design overrides
  types/         TypeScript domain types
  utils/         Supabase clients and shared utility functions
```

The main app shell starts at `app/root.tsx`, which wraps all routes with:

- `AuthProvider`
- Redux `Provider`
- Remix document components
- global Tailwind styles
- Montserrat and Inter font setup

## 4. Runtime Flow

1. The user opens the app and enters through a Remix route.
2. `app/root.tsx` initializes global providers.
3. `AuthProvider` loads the Supabase session and tracks auth state.
4. Protected route shells wrap private sections with `ProtectedRoute`.
5. After login/user lookup, `landing-page.tsx` stores user profile, department, office, activity-builder ID, username, and access values in `localStorage`.
6. Operational modules read those local storage values to query Supabase or external APIs.
7. Route pages render dashboards, tables, charts, forms, and reports using shared service modules and UI components.

## 5. Authentication and Session Handling

Authentication is implemented in `app/auth/AuthContext.tsx`.

The auth provider exposes:

- `session`
- `user`
- `token`
- `loading`
- `isAuthenticated`
- `signUp`
- `signIn`
- `signOut`
- `resetPassword`
- `getUser`
- `adminSignUp`

`app/components/ProtectedRoute.tsx` guards private pages. If authentication has finished loading and there is no authenticated user, it redirects to `/login`.

Sign-out logic is implemented inside the route layouts and settings page. It clears user/session-related `localStorage` keys, removes cached activity/budget/workflow data, calls `signOut()`, and redirects the user out of the protected module.

## 6. User Context Stored in Local Storage

The app uses local storage as the shared user context layer between modules.

Common keys include:

| Key | Purpose |
| --- | --- |
| `ab_id` | Activity Builder user ID used in external API requests |
| `username` | Activity Builder username used in external API requests |
| `dept` | Department name |
| `fname` | User first name displayed in layouts |
| `lname` | User last name displayed in layouts |
| `userAuthID` | Internal Supabase user/profile ID |
| `userDept` | Department ID used for Supabase filters |
| `userOffice` | Office name |
| `userOfficeID` | Office ID |
| `access` | Serialized access values for module/feature visibility |
| `theme` | Light/dark UI preference |

Cache keys include values such as:

- `workflowDashboardData`
- `userActivitiesData`
- `budgetApproved_*`
- `completedRequisition_*`
- `userActiveActivities_*`
- `hrDashboardData`

When editing login, landing, logout, workflow, or budget flows, preserve these key names unless all consuming routes are updated together.

## 7. Access Control

The current access model combines:

- Supabase auth session checks through `ProtectedRoute`
- Department and access values saved in `localStorage`
- Route/page-level conditional rendering
- Utility helpers in `app/utils/budgetAccess.ts`

`parseAccessList` accepts array, JSON string, or loose string formats and returns numeric access values. `canManageBudgetParticulars` currently allows finance and IT-related departments to manage budget particulars.

This means access is not only route-based; some behavior depends on stored profile data after landing-page initialization.

## 8. Supabase Integration

Supabase clients:

- `app/utils/supabase.client.ts`
  - Uses `VITE_SUPABASE_URL`
  - Uses `VITE_SUPABASE_ANON_KEY`
  - Intended for normal client/browser data access

- `app/utils/supabase.admin.ts`
  - Uses `VITE_SUPABASE_URL`
  - Uses `VITE_SUPABASE_SERVICE_ROLE`
  - Used for admin-level auth creation
  - Must be treated as sensitive because service-role credentials bypass normal row-level restrictions

- `app/lib/supabase.ts`
  - Contains a hardcoded Supabase URL and anon key.
  - This should be treated as a legacy or compatibility utility and should not become the preferred pattern for new code.

Most Supabase queries live in `app/services`. Route files should prefer calling service modules when a matching service exists.

## 9. External API Integration

External reporting and workflow data is fetched with Axios from IACCS/activity-builder endpoints.

Important Vite variables:

- `VITE_IACCS_API_BASE_URL`
- `VITE_API_BASE_URL`
- `VITE_AB_LINK`
- `VITE_AUTH_EXTERNAL`
- `VITE_AUTH_EXTERNAL_PASSWORD`

`vite.config.ts` defines `import.meta.env.VITE_API_BASE_URL` at build time.

In development:

- Dev server host: `cficoop.test`
- Dev server port: `5173`
- `/api` proxies to `/api/external/activitybuilder`
- `/api2` proxies to `/api/external/auth`

In production:

- `VITE_API_BASE_URL` resolves to `${VITE_IACCS_API_BASE_URL}/api/external/activitybuilder`

Common endpoint families:

- `/newmembers/...`
- `/loanprocessingv2/...`
- `/branches-satellites-summary/...`
- `/completed-requisition-liquidation`
- `/active-activities`
- `/user-activities`
- `/user-active-activities`
- `/workflow-history`
- `/api/external/iaccs-monitoring/billing/...`

## 10. Route Groups

### Public and Auth Routes

| Route file | Purpose |
| --- | --- |
| `_index.tsx` | Index route |
| `login.tsx` | User login |
| `signup.tsx` | User registration |
| `forgot-password.tsx` | Password reset |
| `landing-page.tsx` | Main authenticated portal/dashboard and profile context initializer |
| `landing-page1.tsx` | Older/alternate landing page flow |
| `under-construct.tsx` | Placeholder/maintenance route |
| `$.tsx` | Catch-all route |

### Inventory Module

Base shell: `app/routes/inventory.tsx`

Main routes:

- `inventory.dashboard.tsx`
- `inventory.assets.tsx`
- `inventory.asset-tag.$id.tsx`
- `inventory.licenses.tsx`
- `inventory.product-key.$id.tsx`
- `inventory.accessories.tsx`
- `inventory.consumables.tsx`
- `inventory.components.tsx`
- `inventory.predefined-kit.tsx`

Form routes:

- `inventory.form-asset.$.tsx`
- `inventory.form-license.$.tsx`
- `inventory.form-accessory.$.tsx`
- `inventory.form-consumable.$.tsx`
- `inventory.form-component.$.tsx`
- `inventory.form-predefined-kit.$.tsx`

Checkout/detail routes:

- `inventory.accessories-checkedout.$id.tsx`
- `inventory.consumables-checkedout.$id.tsx`
- `inventory.components-checkedout.$id.tsx`
- `inventory.predefined-kit-checkedout.$id.tsx`

Deleted/inactive routes:

- `inventory.deleted-assets.tsx`
- `inventory.deleted-accessories.tsx`
- `inventory.deleted-license.tsx`
- `inventory.deleted-consumables.tsx`
- `inventory.deleted-components.tsx`
- `inventory.deleted-predefined-kit.tsx`

Settings routes:

- suppliers
- categories
- manufacturers
- locations
- companies
- depreciation
- asset models
- deleted settings records

Report routes:

- `inventory.reports.activity-report.tsx`
- `inventory.reports.custom-asset-report.tsx`

Inventory depends heavily on `userDept` and `userAuthID` from local storage.

### Budget Module

Base shell: `app/routes/budget.tsx`

Routes:

- `budget.dashboard.tsx`
- `budget.transactions.tsx`
- `budget.budgets.tsx`
- `budget.budgets.$id.tsx`
- `budget.budget-details.tsx`
- `budget.budget-code.tsx`
- `budget.report.tsx`

Budget data combines Supabase budget records with external activity-builder liquidation/requisition data. Access management depends on department/profile values and `budgetAccess.ts`.

### Workflow Module

Base shell: `app/routes/workflow.tsx`

Routes:

- `workflow.dashboard.tsx`
- `workflow.workflows.tsx`
- `workflow.workflow-tracker.tsx`
- `workflow.assigned.$id.tsx`
- `workflow.report.tsx`

Workflow routes use `ab_id` and `username` to fetch active activities, assigned workflows, tracker data, and workflow history from the external activity-builder API.

### Admin Module

Base shell: `app/routes/admin.tsx`

Routes:

- `admin.dashboard.tsx`
- `admin.users.tsx`
- `admin.groups.tsx`
- `admin.departments.tsx`

Admin screens use user, group, and department service modules and share the protected layout pattern used by other modules.

### HR Module

Base shell: `app/routes/hr.tsx`

Routes:

- `hr.dashboard.tsx`
- `hr.employees.tsx`

HR pages contain employee and HR reporting screens and clear HR-specific cached data during sign-out.

### Operations and Reporting Routes

Routes:

- `performancereport.tsx`
- `loanrelease.tsx`
- `loanrelease-staff.tsx`
- `newmembership.tsx`
- `newmembership-staff.tsx`
- `collections.tsx`
- `collection-staff.tsx`
- `collection-lgu.tsx`
- `personnel.tsx`
- `personnel-staff.tsx`
- `billing.tsx`
- `settings.tsx`

These routes primarily render reporting dashboards and drilldowns using external IACCS/activity-builder endpoints.

## 11. Layouts and Shared UI

Major layout shells:

- `inventory.tsx`: inventory sidebar, quick create, settings modal, theme/fullscreen controls.
- `budget.tsx`: budget sidebar, budget nav, settings modal, theme/fullscreen controls.
- `workflow.tsx`: workflow sidebar, workflow nav, settings modal, theme/fullscreen controls.
- `admin.tsx`: admin shell.
- `hr.tsx`: HR shell.

Shared components include:

- `ProtectedRoute.tsx`
- `PerformanceCharts.tsx`
- `DailyDetailsChart.tsx`
- `BranchTopRightSider.tsx`
- `KPICard.tsx`
- `MetricCard*.tsx`
- `SummaryMetricCard.tsx`
- `DataTableToolbar.tsx`
- `AppPageHeader.tsx`
- `checkout.tsx`
- `chat.tsx`
- chart helpers such as `bar_chart.tsx`, `line_chart.tsx`, `pie_chart.tsx`, and `area_chart.tsx`

UI styling is split between Ant Design configuration, Tailwind utility classes, and custom stylesheet overrides.

## 12. Service Layer

The service layer is located in `app/services`.

Inventory and setup services:

- `asset.service.ts`
- `asset_model.service.ts`
- `accessory.service.ts`
- `component.service.ts`
- `consumable.service.ts`
- `license.service.ts`
- `predefined_kit.service.ts`
- `supplier.service.ts`
- `manufacturer.service.ts`
- `location.service.ts`
- `category.service.ts`
- `company.service.ts`
- `depreciation.service.ts`

Admin and org services:

- `user.service.ts`
- `department.service.ts`
- `groups.service.ts`
- `office.service.ts`

Budget and reporting services:

- `budget.service.ts`
- `budget_code.service.ts`
- `report.service.ts`
- `activity_report.ts`
- `dashboard.service.ts`
- `requestable_item.service.ts`

Common service pattern:

1. Start with the shared Supabase client.
2. Query one table or a related table graph.
3. Throw `error` if Supabase returns one.
4. Return a row, list, count, or report-shaped payload.

## 13. Domain Types

Domain interfaces live in `app/types`.

Important type groups:

- Inventory resources: `asset.type.ts`, `accessories.type.ts`, `component.type.ts`, `consumable.type.ts`, `license.type.ts`, `predefined_kit.type.ts`
- Inventory settings: `supplier.type.ts`, `manufacturer.type.ts`, `location.type.ts`, `category.type.ts`, `company.type.ts`, `depreciation.type.ts`, `asset_model.tpye.ts`
- Reports: `activity_report.type.ts`, `asset_maintenance_report.type.ts`, `custom_asset.type.ts`, `license_report.type.ts`, `accessory_report.type.ts`, `depreciation_report.type.ts`, `unaccepted_asset_report.type.ts`
- Organization: `user.type.ts`, `department.type.ts`, `groups.type.ts`, `office.type.ts`
- Budget/workflow-related: `budget.type.ts`, `requestable_item.type.ts`, `requested.type.ts`
- Shared: `deleted.type.ts`, `audit_log.type.ts`

Note: `asset_model.tpye.ts` appears to contain a filename typo. Keep imports consistent unless renaming is handled as a coordinated refactor.

## 14. State Management

Global providers:

- Auth state: `app/auth/AuthContext.tsx`
- Redux store: `app/state/store.ts`

The Redux store currently registers a `counter` reducer from `app/state/counter/counterSlice.ts`. Most business state still lives in route-local React state, auth context, local storage, or service fetch results.

Guidance:

- Keep route-local UI state inside routes.
- Use services for data access.
- Use auth context for session/user state.
- Only expand Redux for genuinely shared cross-route state.

## 15. Key Business Flows

### Login and Landing Initialization

The login route authenticates through Supabase. The landing route loads the user profile and stores values used by downstream modules:

- office ID/name
- department ID/name
- internal user ID
- first and last name
- activity-builder user ID and username
- access list

Most protected modules assume these values are present.

### Inventory Asset Flow

Inventory pages filter records by the current user's department ID from `userDept`. Asset/resource pages show active records, form pages create/update records, detail pages show asset/license keys and checkout data, and deleted pages show inactive records.

### Checkout Flow

Checkout-related components use `userAuthID` and `userDept` from local storage, then create check/report rows through the relevant service module.

### Budget Flow

Budget pages combine:

- Supabase budget data
- budget code/particulars data
- activity-builder requisition/liquidation history
- profile department and office filters

External budget requests typically call `/completed-requisition-liquidation` with `ab_id`, `username`, and department/office filters.

### Workflow Flow

Workflow pages call activity-builder endpoints using `ab_id` and `username`.

Typical endpoints:

- `/active-activities`
- `/user-activities`
- `/user-active-activities`
- `/workflow-history`

### Loan Release Flow

Loan release branch/satellite data is fetched from:

```text
GET ${import.meta.env.VITE_API_BASE_URL}/loanprocessingv2/branch-satellite-data/${selectedYear}
```

The request uses local storage values such as `ab_id` and `username`, and the response is consumed by `loanrelease.tsx` and shared performance chart components.

### Performance Reporting Flow

Performance reporting combines:

- new membership metrics
- loan release metrics
- billing/collection metrics
- personnel metrics
- branch/satellite breakdowns
- month and year filters

Data comes from both `VITE_API_BASE_URL` and `VITE_IACCS_API_BASE_URL`.

## 16. Environment Variables

Expected variables:

| Variable | Purpose |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon key |
| `VITE_SUPABASE_SERVICE_ROLE` | Supabase service role key for admin actions |
| `VITE_IACCS_API_BASE_URL` | Base URL for IACCS/activity-builder APIs |
| `VITE_API_BASE_URL` | Defined in Vite config for activity-builder API requests |
| `VITE_AB_LINK` | External Activity Builder deep-link base URL |
| `VITE_AUTH_EXTERNAL` | Legacy/alternate auth endpoint value |
| `VITE_AUTH_EXTERNAL_PASSWORD` | Legacy/alternate auth credential value |

Never commit real service-role credentials.

## 17. Development Commands

Install dependencies:

```sh
npm install
```

Run the development server:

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

Focused validation for changed files:

```sh
npx eslint <focused files>
npm run typecheck
npm run build
```

PowerShell note: quote route filenames containing `$`, such as:

```sh
npx eslint "app/routes/inventory.asset-tag.$id.tsx"
```

## 18. Build and Deployment

Production build:

```sh
npm run build
```

Production start:

```sh
npm start
```

Build output:

- `build/server`
- `build/client`

The production environment must provide the required `VITE_*` values before building.

## 19. Validation and Quality Rules

For small changes:

1. Check current worktree state with `git status --short`.
2. Run focused ESLint on changed files.
3. Run `npm run typecheck`.
4. Run `npm run build`.
5. Re-check `git status --short`.

Known project guidance:

- Full-project lint may contain legacy noise.
- Focused validation is safer for narrow cleanup batches.
- Successful builds may still print non-blocking warnings such as large chunks, empty chunks, or Browserslist notices.
- Do not run automatic repo-wide cleanup unless that is the explicit task.
- Do not change hook dependency arrays only to silence warnings; first verify the intended behavior.

## 20. Maintenance Guidelines

- Keep changes scoped to the route/module being edited.
- Prefer existing service modules and route patterns.
- Preserve local storage key names unless doing a coordinated migration.
- Keep Supabase access in services when possible.
- Do not expose service-role credentials in client code.
- Avoid introducing a new state library or UI framework without a clear need.
- Preserve route shell behavior such as dark mode, fullscreen, sidebar collapse, mobile layout, and sign-out cleanup.
- Treat unrelated existing git changes as user-owned work.
- For dynamic route files containing `$`, quote filenames in PowerShell commands.

## 21. Known Risks and Cleanup Opportunities

- `app/lib/supabase.ts` contains hardcoded Supabase public configuration. New code should prefer environment-based clients.
- Several route shells duplicate layout/sign-out/theme behavior. Future cleanup could extract shared layout utilities carefully.
- Local storage is heavily used as cross-module context. Any schema/key change needs a full route audit.
- Some route and component files contain large blocks of commented legacy UI code.
- Full-project lint has historical warnings, so cleanup should be incremental.
- `asset_model.tpye.ts` has a filename typo that should only be fixed with import updates.

## 22. Quick File Reference

| Area | Files |
| --- | --- |
| App root | `app/root.tsx` |
| Auth | `app/auth/AuthContext.tsx`, `app/components/ProtectedRoute.tsx` |
| Supabase clients | `app/utils/supabase.client.ts`, `app/utils/supabase.admin.ts`, `app/lib/supabase.ts` |
| Vite config | `vite.config.ts` |
| Redux | `app/state/store.ts`, `app/state/counter/counterSlice.ts` |
| Inventory shell | `app/routes/inventory.tsx` |
| Budget shell | `app/routes/budget.tsx` |
| Workflow shell | `app/routes/workflow.tsx` |
| Admin shell | `app/routes/admin.tsx` |
| HR shell | `app/routes/hr.tsx` |
| Landing dashboard | `app/routes/landing-page.tsx` |
| Services | `app/services/*` |
| Domain types | `app/types/*` |
| Shared UI | `app/components/*`, `app/components/ui/*` |

