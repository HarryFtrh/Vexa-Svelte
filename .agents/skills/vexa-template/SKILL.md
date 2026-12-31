---
name: vexa-svelte
description: >-
  Complete developer and AI reference for the Vexa Svelte 5 + SvelteKit Enterprise Admin Dashboard
  template (https://github.com/HarryFtrh/Vexa-Svelte). Activate whenever scaffolding, building,
  debugging, or extending a Vexa Svelte 5 project (main or starter branch) so you reuse all 65 V*
  UI components, Svelte 5 rune stores, CASL 7 RBAC, SweetAlert dialog.*(), withBase()/stripBase()
  subpath helpers, {@attach portal()}, and semantic CSS tokens.
---

# Vexa Svelte — Template Reference Skill

Use this guide as the single source of truth before creating or modifying code in this repository.
Always reuse existing `V*` components, Svelte 5 rune stores, SDK helpers, and semantic CSS tokens.

## 1. Tech Stack

- **Core**: Svelte 5 (Runes: `$state`, `$derived`, `$effect`, `$props`, `$bindable`) · SvelteKit (`adapter-static`) · TypeScript (`^6`) · Vite 8 · Tailwind CSS v4 (`@tailwindcss/vite`)
- **Data & Auth**: `@tanstack/svelte-query` v6 · `@tanstack/svelte-table` v9 · `@tanstack/svelte-virtual` v3 · `@casl/ability` 7 · Zod 4
- **Charts & Maps**: ECharts 6 · Leaflet · Dexie 4
- **Documents & ERP**: `decimal.js`, `dayjs`, `papaparse`, `read-excel-file`, `write-excel-file`, `pdf-lib`, `pdfjs-dist` (lazy), `bwip-js` (lazy), `jsbarcode`, `qrcode`, `@zxing/browser`, `signature_pad`, `fast-xml-parser`, `fflate`, `diff`, `browser-image-compression`, `driver.js`
- **Icons**: `@lucide/svelte` (use `<Icon name="..." />` or import icons directly from `@lucide/svelte`)
- **Path alias**: `#lib/*` maps to `./src/lib/*`

## 2. Directory Map

```text
src/
├── app.html                     # Root HTML (uses %sveltekit.assets% for favicon/manifest)
├── app.css                      # CSS entrypoint importing src/styles/*
├── styles/                      # tokens.css, presets.css, components.css, ergonomics.css, leaflet.css, keyframes.css, motion.css, print.css
├── routes/                      # SvelteKit file-based routes (+layout.svelte, dashboards/, apps/, system/, pages/, ui/, auth/, errors/)
└── lib/
    ├── components/
    │   ├── Icon.svelte          # Dynamic Lucide icon helper
    │   ├── layout/              # DashboardShell, SidebarNav, TopbarMenus, SessionLockModal, CommandPalette, ThemePopover, AppearanceStudio, TenantSwitcher
    │   ├── ui/                  # 65 reusable V* components (barrel: #lib/components/ui)
    │   │   ├── primitives/      # 16 core controls
    │   │   ├── navigation/      # 8 nav/header/tab controls
    │   │   ├── overlays/        # 13 dialogs, drawers, popovers, toasts, status bar
    │   │   ├── widgets/         # 26 enterprise data/ERP/media widgets (+ table/ sub-popovers)
    │   │   └── shells/          # 2 page shells (VAuthShell, VErrorPage)
    │   ├── map/                 # IndonesiaMapCanvas (Leaflet)
    │   └── tables/              # MemberInspectDrawer, VirtualEventFeed
    ├── stores/                  # ability.svelte.ts, navigation.svelte.ts, dialog.svelte.ts, toast.svelte.ts, theme.svelte.ts, tenant.svelte.ts, sessionGuard.svelte.ts, unsavedGuard.svelte.ts
    ├── sdk/                     # vexaClient (http.ts + client.ts), ability.ts, cache.ts, export.ts, schemas.ts, tenant.ts, enterprise.ts
    ├── data/                    # navigation.ts, dashboards.ts, apps/{users,invoices,workspace,schedule}.ts, enterprise.ts, saas.ts, wilayah.ts
    └── utils/                   # paths.ts (withBase/stripBase), cn, validation, indoValidation, decimal, datetime, auditDiff, offlineQueue, uploadValidation, pdf, image, xmlZip, echarts, floating, focusTrap, tour, telemetry, theme/{tokens,presets}
```

## 3. Complete 65 UI Components Catalog (`#lib/components/ui`)

Import from `#lib/components/ui` (or directly from subfolder for minimal bundle chunks):

| Category            | Components                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| :------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Primitives (16)** | `VAvatar`, `VBadge` _(clean borderless `rounded-md` soft chips + `solid`/`dot`)_, `VButton` _(supports `state`: `'idle'\|'loading'\|'success'\|'error'` + `stateLabel`)_, `VCard`, `VCheckbox`, `VCopyButton`, `VCurrencyInput`, `VInput` _(supports `revealable` password toggle & `autocomplete`)_, `VNumberInput`, `VOtpInput`, `VProgress`, `VRadioGroup`, `VSkeleton`, `VSlider`, `VSwitch`, `VTextarea`                                                                                                                                                                                                                                                                                                                    |
| **Navigation (8)**  | `VBreadcrumb`, `VDocStatusBar`, `VPageHeader`, `VPagination` _(range `start–end of total` + rows-per-page switcher)_, `VSegmented` _(GPU morph pill)_, `VStepper`, `VStickyActionBar`, `VTabs` _(Vuetify-style sliding indicator, `variant`: `'pill'\|'underline'`, `orientation`: `'horizontal'\|'vertical'`, `grow`, `item.icon`, keyboard nav)_                                                                                                                                                                                                                                                                                                                                                                               |
| **Overlays (13)**   | `VAlert`, `VConfirmDialog`, `VDialogHost` _(mounted once in `+layout.svelte`)_, `VDrawer` _(`{@attach portal()}`, `z-[60]`, `w-[min(92vw,size)]`)_, `VDropdown`, `VErrorBoundary`, `VModal` _(`{@attach portal()}`, `z-[60]`, `max-h-[90dvh]`)_, `VNetworkBanner`, `VPopover`, `VShortcutsModal`, `VStatusBar` _(inline save/sync strip)_, `VToaster` _(`{@attach animateList}`)_, `VTooltip`                                                                                                                                                                                                                                                                                                                                    |
| **Widgets (26)**    | `VAccordion`, `VAsyncSelect`, `VAuditDiffViewer`, `VBarcode`, `VBarcodeScanner`, `VCodeBlock`, `VDataMatrix` _(lazy `bwip-js`)_, `VDataTable` _(TanStack Table v9, clean `bg-card` header, `13px` typography, sorting/filtering/rows-per-page/column toggle/saved views/CSV+XLSX export)_, `VDatePicker`, `VDateRangePicker`, `VDescriptionList`, `VEChart` _(ECharts 6)_, `VEmptyState`, `VFileUpload`, `VImageGallery`, `VLineItemsGrid` _(ERP line items + `decimal.js`)_, `VMultiSelect`, `VPdfViewer` _(lazy `pdfjs-dist`)_, `VQrCode`, `VRichEditor`, `VSearchInput`, `VSelect`, `VSignaturePad`, `VStatCard` _(mini SVG sparkline for numeric `+`/`-` trends or custom `sparkline?: number[]`)_, `VTimeline`, `VTreeView` |
| **Shells (2)**      | `VAuthShell` _(2-col split editorial typography left + flat form right, mobile-responsive `min-h-dvh`)_, `VErrorPage` _(centered calm layout with top-left brand & theme toggle)_                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |

- **Floating Notched Labels**: All 9 form components (`VInput`, `VTextarea`, `VSelect`, `VMultiSelect`, `VAsyncSelect`, `VNumberInput`, `VCurrencyInput`, `VDatePicker`, `VDateRangePicker`) default to `floating = true` (opt-out with `floating={false}`).

## 4. Svelte 5 Rune Stores (`#lib/stores`)

- **Imperative SweetAlert Dialogs (`#lib/stores/dialog.svelte`)**:
  - `await dialog.success(title, desc)` / `dialog.warning(...)` / `dialog.error(...)` / `dialog.alert({ title, tone, timer })`
  - `const ok = await dialog.confirm({ title, description, tone: 'danger', confirmText: 'Delete', requireText?: 'DELETE' })`
  - `const val = await dialog.prompt({ title, defaultValue, confirmText })`
- **Toasts (`#lib/stores/toast.svelte`)**: `toast.success(...)`, `toast.error(...)`, `toast.warning(...)`, `toast.info(...)`
  - _Prefer inline feedback (`VButton state`, `VStatusBar`, `VAlert`) for form saves; use `toast` for quick notices and `dialog.confirm` for destructive actions._
- **RBAC / ABAC (`#lib/stores/ability.svelte`)**:
  - `abilityStore.can('delete', 'users')` or `abilityStore.can('users:delete')`, `abilityStore.cannot(...)`, `abilityStore.casl` (underlying `@casl/ability` 7 `MongoAbility`), `abilityStore.applyRole(role)`, `abilityStore.setPermissions(perms)`.
- **Theme (`#lib/stores/theme.svelte`)**: `themeStore` — dark/light mode, 8 color presets, 4 visual styles (`modern`, `material`, `minimal`, `glass`), RTL/LTR, density, sidebar collapse.
- **Multi-Tenant (`#lib/stores/tenant.svelte`)**: `tenantStore` — active workspace context automatically injected into `vexaClient`.
- **Guards**: `sessionGuard.svelte.ts` · `unsavedGuard.svelte.ts`.

## 5. Subpath Routing Rule (CRITICAL for GitHub Pages / Subpath Deploys)

- **ALWAYS wrap internal links, `goto()`, and static asset URLs with `withBase()`** from `#lib/utils/paths`:
  - `<a href={withBase('/apps/users')}>`
  - `goto(withBase('/dashboards/analytics'))`
  - `<img src={withBase('/favicon.svg')} />`
- **ALWAYS strip base with `stripBase(page.url.pathname)`** before comparing routes (active nav, breadcrumbs, route guards).
- **Svelte 5 Zero-Warning Rule**: Use `{@attach portal()}` (from `#lib/utils/portal`) for full-screen overlays instead of `use:`, and avoid `{@const ...}` in runes mode so `svelte-check` stays at **0 errors, 0 warnings**.
- **Branches**: `main` = full 36-route showcase (incl. Full-Page Invoice Builder); `starter` = clean starter kit (`/dashboard`, `/settings`, `/auth/*`, `/errors/*`) with all 65 `V*` components and zero broken links.
- Never use raw `import.meta.env.BASE_URL` in links (SvelteKit builds with `paths.relative: false` + `VITE_BASE_PATH` in `vite.config.ts`).

## 6. SDK & Utilities (`#lib/sdk`, `#lib/utils`)

- **HTTP Client (`#lib/sdk/instance`)**: `vexaClient` (configured via `VITE_API_URL`, `VITE_API_PREFIX`, `VITE_AUTH_PREFIX`, tenant headers, bearer token, locale, single-flight `refreshToken` 401 queue, automatic 401/403/503 redirects). See `docs/BACKEND_INTEGRATION.md`.
- **Auth & Session Lifecycle**: `/auth/login` supports safe internal `?redirect=` paths (blocking `//` and external origins); dispatch `window.dispatchEvent(new CustomEvent('vexa:session-lock'))` or click **Lock Screen** in `TopbarMenus` to open `SessionLockModal`.
- **PWA Service Worker**: `static/sw.js` provides zero-dependency network-first navigation caching and stale-while-revalidate static asset caching (registered in `+layout.svelte` in production builds only).
- **Exports (`#lib/sdk/export`)**: `exportToCsv`, `exportToXlsx`, `exportToJson`.
- **ERP & Indonesia Utilities (`#lib/utils`)**: `decimal.ts`, `indoValidation.ts`, `validation.ts`, `offlineQueue.ts`, `uploadValidation.ts`, `image.ts`, `pdf.ts`, `xmlZip.ts`, `auditDiff.ts`, `datetime.ts`.

## 7. Styling & Design Tokens (STRICT RULES)

- **NEVER hardcode hex colors or raw Tailwind slate/gray palettes** (e.g. `bg-white`, `text-gray-700`, `#7367f0`).
- **ALWAYS use Vexa semantic tokens** defined in `src/styles/tokens.css`:
  - Surfaces: `bg-body`, `bg-card`, `bg-subtle`, `bg-sidebar`
  - Text: `text-foreground`, `text-secondary`, `text-muted`, `text-primary`, `text-primary-foreground`
  - Borders & Brand: `border-border`, `bg-primary-gradient`, `bg-primary-soft`, `shadow-brand`, `shadow-subtle`
  - Status: `text-success`, `text-warning`, `text-danger`, `border-warning`, `bg-success/10`
- **Ergonomic Shorthands & Utilities** (`src/styles/ergonomics.css`, `components.css`, `motion.css`):
  - **Layout**: `.vexa-page`, `.vexa-stack`, `.vexa-row`, `.vexa-between`, `.vexa-kpi-grid`, `.vexa-grid-2`, `.vexa-grid-3`, `.vexa-toolbar`, `.vexa-row-item`, `.vexa-surface-subtle`, `.vexa-divider`, `.vexa-subgrid-card`, `.vexa-cq`
  - **Typography & Controls**: `.vexa-label`, `.vexa-kpi-value`, `.vexa-icon-btn`, `.vexa-field` (smart `:has()` focus/error label), `.vexa-autogrow`, `.vexa-truncate-2`, `.vexa-break-anywhere`
  - **Motion, Scroll, Print & A11y**: `.vexa-morph-pill`, `.vexa-scroll-shadow`, `.vexa-safe-bottom`, `.vexa-cv-auto`, `.vexa-reveal-on-scroll`, `.vexa-focus-ring`, `.vexa-btn-press`, `.vexa-no-scrollbar`, `.vexa-kbd`, `.vexa-no-print`, `.vexa-print-only`, `.vexa-print-sheet`, `.vexa-print-avoid-break`, `.vexa-skip-link` (`@media print` hides shell sidebar/topbar/dialogs/toasts and flattens cards)

## 8. Recipe: Adding a New CRUD Page

1. **Create route** `src/routes/<section>/<slug>/+page.svelte`:
   - Start with `<VPageHeader title="..." subtitle="...">` + action buttons in `{#snippet actions()}`.
   - Use `<VDataTable>`, `<VModal>`/`<VDrawer>`, Zod v4, `<VButton state={...}>`, and `dialog.confirm({ tone: 'danger' })`.
   - Wrap every internal `href`/`goto` with `withBase(...)`.
2. **Add sidebar entry** in `src/lib/data/navigation.ts` (optional `permission: 'module:view'`).
3. **Add 403 guard** (if restricted) in `ROUTE_PERMISSIONS` inside `src/lib/sdk/ability.ts`.

## 9. Verification Commands

Run before finishing any change:

```bash
npm run format        # Prettier write
npm run check:all     # format:check + eslint + svelte-check + vitest
npm run build         # SvelteKit static production build
npx playwright test e2e/critical-flows.spec.ts  # E2E critical user flows
```
