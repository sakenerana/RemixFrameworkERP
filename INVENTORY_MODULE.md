# Inventory Module Guide

This guide documents the inventory module: route structure, resources, checkout/check-in behavior, settings, reports, related services, and maintenance cautions.

## 1. Module Purpose

The inventory module manages CFI inventory records by department, including:

- Assets
- Licenses
- Accessories
- Consumables
- Tech components
- Predefined kits
- Inventory setup records
- Inventory reports

The module is protected by `ProtectedRoute` and uses user context initialized by `landing-page.tsx`.

## 2. Main Shell

| Area | File | Purpose |
| --- | --- | --- |
| Inventory shell | `app/routes/inventory.tsx` | Protected layout, sidebar navigation, quick create menu, theme/fullscreen controls, responsive behavior, sign-out cleanup. |
| Route guard | `app/components/ProtectedRoute.tsx` | Redirects unauthenticated users to `/login`. |

The base `/inventory` route redirects to `/inventory/dashboard`.

The shell reads these local storage values:

- `theme`
- `fname`
- `lname`

On sign-out it clears user and cache values including:

- `ab_id`
- `username`
- `dept`
- `fname`
- `lname`
- `userAuthID`
- `userDept`
- `userOffice`
- `userOfficeID`
- workflow and budget cache prefixes

## 3. User Context Dependencies

Inventory screens commonly depend on:

| Key | Purpose |
| --- | --- |
| `userDept` | Department ID used to filter inventory records. |
| `userAuthID` | Internal user/profile ID used when creating records and checkout/check-in records. |
| `fname`, `lname` | Displayed in the inventory shell profile area. |
| `theme` | Light/dark mode preference. |

If these keys are missing, inventory pages may load without correct department filtering or user attribution.

## 4. Primary Routes

| URL | File | Purpose |
| --- | --- | --- |
| `/inventory/dashboard` | `app/routes/inventory.dashboard.tsx` | Summary counts and inventory metrics. |
| `/inventory/assets` | `app/routes/inventory.assets.tsx` | Active asset list. |
| `/inventory/asset-tag/:id` | `app/routes/inventory.asset-tag.$id.tsx` | Asset detail and asset tag/check history. |
| `/inventory/licenses` | `app/routes/inventory.licenses.tsx` | Active license list. |
| `/inventory/product-key/:id` | `app/routes/inventory.product-key.$id.tsx` | License/product key detail. |
| `/inventory/accessories` | `app/routes/inventory.accessories.tsx` | Active accessory list. |
| `/inventory/consumables` | `app/routes/inventory.consumables.tsx` | Active consumable list. |
| `/inventory/components` | `app/routes/inventory.components.tsx` | Active tech component list. |
| `/inventory/predefined-kit` | `app/routes/inventory.predefined-kit.tsx` | Active predefined kit list. |

## 5. Form Routes

| URL | File | Purpose |
| --- | --- | --- |
| `/inventory/form-asset/*` | `app/routes/inventory.form-asset.$.tsx` | Create/edit asset records. |
| `/inventory/form-license/*` | `app/routes/inventory.form-license.$.tsx` | Create/edit license records. |
| `/inventory/form-accessory/*` | `app/routes/inventory.form-accessory.$.tsx` | Create/edit accessory records. |
| `/inventory/form-consumable/*` | `app/routes/inventory.form-consumable.$.tsx` | Create/edit consumable records. |
| `/inventory/form-component/*` | `app/routes/inventory.form-component.$.tsx` | Create/edit component records. |
| `/inventory/form-predefined-kit/*` | `app/routes/inventory.form-predefined-kit.$.tsx` | Create/edit predefined kit records. |

Form routes commonly read:

- `userAuthID`
- `userDept`

Some form routes also parse access values from user data. Preserve fallback parsing when editing those flows.

## 6. Checkout and Check-In Routes

| URL | File | Purpose |
| --- | --- | --- |
| `/inventory/accessories-checkedout/:id` | `app/routes/inventory.accessories-checkedout.$id.tsx` | Accessory checkout/check-in detail. |
| `/inventory/consumables-checkedout/:id` | `app/routes/inventory.consumables-checkedout.$id.tsx` | Consumable checkout/check-in detail. |
| `/inventory/components-checkedout/:id` | `app/routes/inventory.components-checkedout.$id.tsx` | Component checkout/check-in detail. |
| `/inventory/predefined-kit-checkedout/:id` | `app/routes/inventory.predefined-kit-checkedout.$id.tsx` | Predefined kit checkout/check-in detail. |

Shared checkout component:

- `app/components/checkout.tsx`

Checkout depends on:

- `userAuthID`
- `userDept`
- selected item state
- checkout date and form values

Related check tables:

- `assets_check`
- `accessories_check`
- `license_check`
- `consumables_check`
- `components_check`
- `predefined_check`

## 7. Deleted and Inactive Routes

| URL | File | Purpose |
| --- | --- | --- |
| `/inventory/deleted-assets` | `app/routes/inventory.deleted-assets.tsx` | Inactive/deleted assets. |
| `/inventory/deleted-accessories` | `app/routes/inventory.deleted-accessories.tsx` | Inactive/deleted accessories. |
| `/inventory/deleted-license` | `app/routes/inventory.deleted-license.tsx` | Inactive/deleted licenses. |
| `/inventory/deleted-consumables` | `app/routes/inventory.deleted-consumables.tsx` | Inactive/deleted consumables. |
| `/inventory/deleted-components` | `app/routes/inventory.deleted-components.tsx` | Inactive/deleted components. |
| `/inventory/deleted-predefined-kit` | `app/routes/inventory.deleted-predefined-kit.tsx` | Inactive/deleted predefined kits. |

Most inventory services use `status_id` changes rather than hard deletion for active/inactive records.

Common service methods:

- `activateStatus`
- `deactivateStatus`

## 8. Settings Routes

| URL | File | Purpose |
| --- | --- | --- |
| `/inventory/settings/suppliers` | `app/routes/inventory.settings.suppliers.tsx` | Supplier list and management. |
| `/inventory/settings/form-supplier/*` | `app/routes/inventory.settings.form-supplier.$.tsx` | Supplier create/edit form. |
| `/inventory/settings/deleted-suppliers` | `app/routes/inventory.settings.deleted-suppliers.tsx` | Deleted supplier list. |
| `/inventory/settings/categories` | `app/routes/inventory.settings.categories.tsx` | Category list and management. |
| `/inventory/settings/form-category/*` | `app/routes/inventory.settings.form-category.$.tsx` | Category create/edit form. |
| `/inventory/settings/deleted-category` | `app/routes/inventory.settings.deleted-category.tsx` | Deleted category list. |
| `/inventory/settings/manufacturers` | `app/routes/inventory.settings.manufacturers.tsx` | Manufacturer list and management. |
| `/inventory/settings/form-manufacturer/*` | `app/routes/inventory.settings.form-manufacturer.$.tsx` | Manufacturer create/edit form. |
| `/inventory/settings/deleted-manufacturer` | `app/routes/inventory.settings.deleted-manufacturer.tsx` | Deleted manufacturer list. |
| `/inventory/settings/locations` | `app/routes/inventory.settings.locations.tsx` | Location list and management. |
| `/inventory/settings/form-location/*` | `app/routes/inventory.settings.form-location.$.tsx` | Location create/edit form. |
| `/inventory/settings/deleted-location` | `app/routes/inventory.settings.deleted-location.tsx` | Deleted location list. |
| `/inventory/settings/companies` | `app/routes/inventory.settings.companies.tsx` | Company list and management. |
| `/inventory/settings/form-company/*` | `app/routes/inventory.settings.form-company.$.tsx` | Company create/edit form. |
| `/inventory/settings/deleted-company` | `app/routes/inventory.settings.deleted-company.tsx` | Deleted company list. |
| `/inventory/settings/depreciation` | `app/routes/inventory.settings.depreciation.tsx` | Depreciation list and management. |
| `/inventory/settings/form-depreciation/*` | `app/routes/inventory.settings.form-depreciation.$.tsx` | Depreciation create/edit form. |
| `/inventory/settings/deleted-depreciation` | `app/routes/inventory.settings.deleted-depreciation.tsx` | Deleted depreciation list. |
| `/inventory/settings/asset-model` | `app/routes/inventory.settings.asset-model.tsx` | Asset model list and management. |
| `/inventory/settings/form-asset-model/*` | `app/routes/inventory.settings.form-asset-model.$.tsx` | Asset model create/edit form. |
| `/inventory/settings/deleted-asset-model` | `app/routes/inventory.settings.deleted-asset-model.tsx` | Deleted asset model list. |

## 9. Reports

| URL | File | Purpose |
| --- | --- | --- |
| `/inventory/reports/activity-report` | `app/routes/inventory.reports.activity-report.tsx` | Activity report for inventory actions. |
| `/inventory/reports/custom-asset-report` | `app/routes/inventory.reports.custom-asset-report.tsx` | Custom asset report/export flow. |

Related service/type files:

- `app/services/activity_report.ts`
- `app/services/asset.service.ts`
- `app/types/activity_report.type.ts`
- `app/types/custom_asset.type.ts`

## 10. Services and Tables

| Resource | Service | Main Tables |
| --- | --- | --- |
| Assets | `app/services/asset.service.ts` | `assets`, `assets_check`, `activity_report` |
| Licenses | `app/services/license.service.ts` | `licenses`, `license_check` |
| Accessories | `app/services/accessory.service.ts` | `accessories`, `accessories_check` |
| Consumables | `app/services/consumable.service.ts` | `consumables`, `consumables_check` |
| Components | `app/services/component.service.ts` | `components`, `components_check` |
| Predefined kits | `app/services/predefined_kit.service.ts` | `predefined`, `predefined_check` |
| Suppliers | `app/services/supplier.service.ts` | `suppliers` |
| Manufacturers | `app/services/manufacturer.service.ts` | `manufacturers` |
| Locations | `app/services/location.service.ts` | `locations` |
| Categories | `app/services/category.service.ts` | `categories` |
| Companies | `app/services/company.service.ts` | `companies` |
| Depreciation | `app/services/depreciation.service.ts` | `depreciations` |
| Asset models | `app/services/asset_model.service.ts` | `asset_model` |

Common related tables selected through joins:

- `status_labels`
- `departments`
- `asset_model`
- `locations`
- `manufacturers`
- `categories`
- `depreciations`
- `suppliers`
- `users`

## 11. Type Files

| Resource | Type File |
| --- | --- |
| Assets | `app/types/asset.type.ts` |
| Licenses | `app/types/license.type.ts` |
| Accessories | `app/types/accessories.type.ts` |
| Consumables | `app/types/consumable.type.ts` |
| Components | `app/types/component.type.ts` |
| Predefined kits | `app/types/predefined_kit.type.ts` |
| Suppliers | `app/types/supplier.type.ts` |
| Manufacturers | `app/types/manufacturer.type.ts` |
| Locations | `app/types/location.type.ts` |
| Categories | `app/types/category.type.ts` |
| Companies | `app/types/company.type.ts` |
| Depreciation | `app/types/depreciation.type.ts` |
| Asset models | `app/types/asset_model.tpye.ts` |
| Reports | `app/types/activity_report.type.ts`, `app/types/custom_asset.type.ts` |

Note: `asset_model.tpye.ts` appears to have a filename typo. Keep imports stable unless renaming is handled as a coordinated refactor.

## 12. UI Components

Inventory-related shared components:

- `app/components/checkout.tsx`
- `app/components/asset_tag.tsx`
- `app/components/product_key.tsx`
- `app/components/print_dropdown.tsx`
- `app/components/ui/AppPageHeader.tsx`
- `app/components/ui/DataTableToolbar.tsx`
- `app/components/ui/SummaryMetricCard.tsx`

The inventory shell itself includes quick-create navigation for common inventory forms.

## 13. Common Workflows

### Add or Edit a Resource

1. User opens the relevant list route.
2. User clicks create/edit.
3. Form route loads related settings data.
4. Form reads `userAuthID` and `userDept`.
5. Service creates or updates the matching Supabase table row.
6. User is redirected back to the resource list.

### Deactivate a Resource

1. User selects deactivate from the list.
2. Route calls the resource service.
3. Service updates `status_id` to inactive.
4. Resource moves to the matching deleted/inactive route.

### Reactivate a Resource

1. User opens the deleted/inactive route.
2. Route calls the resource service.
3. Service updates `status_id` to active.
4. Resource returns to the active list.

### Checkout

1. User opens a resource list/detail.
2. User opens checkout UI.
3. `checkout.tsx` reads `userAuthID` and `userDept`.
4. The matching service writes a check row.
5. List/detail counts update from the related check table.

## 14. Maintenance Notes

- Keep inventory changes department-aware; most lists depend on `userDept`.
- Preserve checkout/check-in behavior when cleaning up detail routes.
- Quote `$id` route filenames in PowerShell commands.
- Keep service table access in `app/services` when practical.
- Avoid renaming local storage keys without auditing inventory routes.
- Keep form route splats (`$.tsx`) stable unless route links are updated together.
- Prefer focused validation for changed inventory files.

Focused validation example:

```sh
npx eslint "app/routes/inventory.asset-tag.$id.tsx" app/services/asset.service.ts
npm run typecheck
npm run build
```

