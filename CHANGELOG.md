# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.27.0] - 2027-01-01

### Added

- **Consistent Floating Notched-Border Labels**: Enabled `floating = true` by default across all 9 form controls (`VInput`, `VTextarea`, `VSelect`, `VMultiSelect`, `VAsyncSelect`, `VDatePicker`, `VDateRangePicker`, `VCurrencyInput`, `VNumberInput`), plus `revealable` password toggle & `autocomplete` support in `VInput`.
- **Production Auth, Print & PWA Lifecycle**: Added single-flight silent `refreshToken` queue for concurrent `401` responses in `src/lib/sdk/http.ts` (+ unit tests), safe internal `?redirect=` login flow, `SessionLockModal` (`vexa:session-lock`), `@media print` A4 stylesheet, zero-dependency production PWA service worker (`static/sw.js`), and Playwright `e2e/critical-flows.spec.ts`.
- **Svelte 5 `{@attach portal()}` & Full-Page Invoice Builder**: Added Svelte 5 attachment portal across all full-screen overlays (`VDrawer`, `VModal`, `VConfirmDialog`, `VDialogHost`, `SessionLockModal`, `CommandPalette`) and replaced the invoice drawer with a full-page 2-column Invoice Builder.

### Changed

- **Zero-Warning Svelte 5 Modernization**: Migrated all `use:` actions to `{@attach ...}` and resolved all `{@const ...}` / `class:` deprecations (`svelte-check`: **0 errors, 0 warnings**).
- **Floating Glass Shell, DataTable, KPI Sparklines & Auth/Error Redesign**: Achieved 1:1 parity with `vexa-vue` (floating glass topbar, breathable sidebar + User/Role card, `VDataTable` + `VPagination` rows-per-page, Style #3 `VStatCard` mini sparklines, borderless `rounded-md` `VBadge`, split editorial `VAuthShell`, calm `VErrorPage`, mobile `dvh` hardening, and AI-slop/dead-asset removal).
- **Safe Dependency Updates (`0 vulnerabilities`)**: Updated `svelte 5.64.0`, `@sveltejs/kit 3.7.1`, `@sveltejs/adapter-static 4.0.3`, `@sveltejs/vite-plugin-svelte 7.4.0`, `svelte-check 4.8.2`, `vite 8.4.6`, `@lucide/svelte 1.98.0`, `@tanstack/svelte-table 9.3.8`, `@tanstack/svelte-query 6.4.15`, `@tanstack/svelte-virtual 3.14.7`, `@sentry/browser 11.30.0`, `typescript-eslint 8.79.0`, and `eslint-plugin-svelte 3.26.0`.

## [2.26.0] - 2026-12-20

### Added

- **Modern CSS Complete & Ergonomic Shorthands (`src/styles/ergonomics.css`)**: Added 17+ modern CSS standards (`::selection`, `accent-color`/`caret-color`, dark-mode autofill fix, `scroll-behavior` + `scroll-margin-top`, mobile tap polish, Firefox thin scrollbars, `prefers-contrast: more`, `forced-colors: active`, `interpolate-size`, `field-sizing: content` in `VTextarea`, `:has()` smart `.vexa-field`, RTL logical properties, named `@container`, CSS subgrid, `oklch` relative colors, `@starting-style`, scroll-driven reveal) plus 16 short-write ergonomic classes (`.vexa-page`, `.vexa-stack`, `.vexa-row`, `.vexa-between`, `.vexa-kpi-grid`, `.vexa-grid-2`, `.vexa-grid-3`, `.vexa-label`, `.vexa-kpi-value`, `.vexa-toolbar`, `.vexa-row-item`, `.vexa-icon-btn`, `.vexa-surface-subtle`, `.vexa-divider`, `.vexa-truncate-2`, `.vexa-break-anywhere`).
- **Frontend Craftsmanship & A11y**: Added pure-CSS horizontal table scroll shadows (`.vexa-scroll-shadow` in `VDataTable`), `overscroll-contain` on modals/drawers/sidebar, mobile safe-area bottom insets (`.vexa-safe-bottom`), `scrollbar-gutter: stable`, `text-wrap: balance/pretty`, Skip-to-Main-Content link (`.vexa-skip-link`), and `aria-live="polite"` table pagination summary.

### Changed

- **Morph & Motion Physics**: Added GPU-composited sliding morph pill to `VSegmented` (matching `VTabs` via shared `.vexa-morph-pill`), refined View Transitions Theme Morph (`::view-transition-old/new(root)`), tactile card hover lift (`@media (hover: hover)`), and complete `prefers-reduced-motion` coverage.
- **Responsive Hardening**: Upgraded `VModal` (`max-h-[90dvh]` + scrollable body), `VDrawer` (`h-dvh max-w-[92vw]`), `VPageHeader` (`min-w-0` + responsive scale), `VStickyActionBar` (`vexa-no-print` + mobile button wrap), and `VSegmented` (single-row scroll).
- **Safe Dependency Updates (`0 vulnerabilities`)**: Updated `svelte 5.62.0`, `@sveltejs/kit 3.5.3`, `svelte-check 4.8.1`, `vite 8.4.4`, `@lucide/svelte 1.94.0`, TanStack, Floating UI, ESLint, Prettier, and Playwright.

## [2.25.0] - 2026-12-13

### Added

- **CASL 7 RBAC & `navigationStore`**: Powered `abilityStore` with `@casl/ability` 7 (`createMongoAbility`, inverted `!subject:action` rules) and extracted `navigationStore` (`src/lib/stores/navigation.svelte.ts`) for CASL-filtered menus and shell state (1:1 parity with `vexa-vue`).
- **AI-Ready Template Docs**: Added `AGENTS.md` and `.agents/skills/vexa-template/SKILL.md` so AI coding agents immediately discover all 65 `V*` components, Svelte 5 rune stores, subpath routing helpers, and semantic CSS tokens.
- **Expanded Showcase & Tests (36/36 Suites)**: Added interactive `VTabs` (`pill` + `icon`, `grow`, `vertical`) showcase card in `/ui/components`, plus 5 new Vitest suites (`VCurrencyInput`, `VOtpInput`, `VCopyButton`, `VDocStatusBar`, and `navigation.test.ts`).

### Changed

- **SweetAlert-First Feedback Across All Routes**: Eliminated noisy corner `toast.*` calls across all 27 app routes, `VFileUpload`, and `TopbarMenus` in favor of centered SweetAlert `dialog.alert({ tone: 'success', timer })` / `dialog.error` / `dialog.confirm` and inline `VButton state` feedback (keeping `VToaster` in `UiOverlaysTab` showcase).
- **CI Format Gate & Docs Sync**: Added `npm run format:check` to `.github/workflows/ci.yml`, fixed `VITE_API_URL` env var name in `README.md`, and added `VTabs` & CASL 7 recipes to `docs/COMPONENTS.md`.

### Fixed

- **Subpath Routing (`withBase` / `stripBase`) & VTabs Pill Alignment**: Added `#lib/utils/paths` + `paths.relative: false` for clean GitHub Pages subpath navigation and aligned `VTabs` pill indicator with `offsetLeft` and `offsetTop`.

## [2.24.0] - 2026-12-07

### Added

- **Vuetify-Style `VTabs` Polish**: Added smooth sliding active indicator (`translate3d` + `ResizeObserver`), optional `item.icon`, `grow` full-width mode, `orientation="vertical"` support, single-row horizontal scroll strip (`.vexa-no-scrollbar`), bordered tray for `variant="pill"`, and full WAI-ARIA keyboard navigation (`ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown`/`Home`/`End`, skipping disabled tabs) with expanded Vitest coverage.

### Changed

- **Modular CSS Architecture**: Split monolithic stylesheets into focused modules — `tokens.css` + `presets.css`, `keyframes.css` + `motion.css`, and `components.css` + `leaflet.css`.
- **Modular Data, Utils, SDK & Routes**: Decomposed `data/apps.ts` into domain modules (`users`, `invoices`, `workspace`, `schedule`), split `utils/theme.ts` (`tokens`, `presets`), extracted `sdk/http.ts` from `sdk/client.ts`, extracted `VDataTable` popovers (`Views`, `Export`, `Columns`) and `tableTypes.ts`, and split `/pages/settings` & `/ui/components` into dedicated tab sub-components.

## [2.23.0] - 2026-12-06

### Added

- **Inline Button Feedback States (`VButton`)**: Added optional `state` (`'idle' | 'loading' | 'success' | 'error'`) and `stateLabel` props to `VButton` for zero-toast inline save/error feedback, plus unit tests in `VButton.test.ts`.
- **Inline Save & Sync Status Strip (`VStatusBar`)**: Added new `VStatusBar` component (`idle` / `saving` / `saved` / `error` / `offline` with timestamp & `actions` snippet) with Vitest coverage (`VStatusBar.test.ts`, 31/31 test files passing).
- **Non-Toast Feedback Showcase & Settings Integration**: Added interactive Inline & Non-Toast Feedback showcase card in `/ui/components` and wired `VButton` inline state + `VStatusBar` into `/pages/settings` Account save flow.

### Changed

- **WebP Editorial Illustrations (-2.09 MB)**: Converted all 4 editorial JPG illustrations (`auth-showcase`, `error-403`, `error-404`, `error-500`) to crisp WebP (`2.15 MB` → `60 kB`, -97%).
- **65 UI Components Sync**: Updated component count badges and `README.md` to reflect all 65 reusable `V*` components.

## [2.22.0] - 2026-12-06

### Added

- **Auto-Close Timer & Showcase Demo (`dialog.alert({ timer })`)**: Added optional `timer` auto-close support to `dialogStore` and `VDialogHost`, plus an interactive Auto-Close (2.5s) demo button in `/ui/components`.
- **Overlay Unit Test Coverage (`VDialogHost` & `VConfirmDialog`)**: Added Vitest suites covering centered SweetAlert confirmations, typed `requireText` guards, prompts, `timer` auto-close, and keyboard `Escape` dismissal (30/30 test files passing).

### Changed

- **True SweetAlert-Style `VDialogHost` & `VConfirmDialog`**: Redesigned both confirmation and imperative dialogs into centered `400px` SweetAlert-style modals with a `64px` circular ring-8 icon emblem, `@keyframes vexaSwalPop` entrance animation, centered typography/buttons, and `trapFocus`.
- **Email Delete Guard & Clean Copy/i18n**: Protected email deletion in `/apps/email` with `dialog.confirm()`, removed remaining backend-specific jargon (`Argon2id`, `Pennant`, `Immutable`, `/readyz`, `PostgreSQL RLS`) across routes & mock data, synced Indonesian `dictionary.ts` keys, and replaced static inline banner gradients with `.vexa-banner-glow`.

### Fixed

- **Zero `svelte-check` Warnings (`VPopover`)**: Removed invalid `aria-expanded` / `aria-haspopup` on the `role="presentation"` trigger wrapper so `svelte-check` passes with `0 errors and 0 warnings`.

## [2.21.0] - 2026-12-06

### Added

- **Complete Lightweight SweetAlert Replacement (`dialog.*` + `VDialogHost`)**: Added `dialog.warning()` alongside `dialog.confirm()`, `dialog.prompt()`, `dialog.alert()`, `dialog.success()`, `dialog.error()`, and `dialog.info()`, and added keyboard focus trapping (`trapFocus`) inside `VDialogHost`.

### Changed

- **Protected Destructive Actions with `dialog.confirm()`**: Wired imperative confirmation dialogs into token revocation and 2FA disabling (`/pages/settings`), active session revocation (`/pages/profile`), and bulk DLQ retry (`/system/queues`), and updated `/ui/components` to showcase the full `dialog.*` suite.

## [2.20.4] - 2026-12-06

### Fixed

- **Theme-Free Print Output (`print.css`)**: Reset all CSS theme, dark mode, and custom accent variables inside `@media print` (`:root, [data-theme], [data-preset], .dark`) to crisp white paper (`#ffffff`) and dark ink (`#0f172a`), and removed forced `print-color-adjust: exact` from `body`.

### Changed

- **Intrinsic Responsive Grids (`.vexa-auto-grid` + `@container`)**: Added `@container` to `<main>` in `DashboardShell.svelte` and replaced 14 manual 4-column breakpoint grids across routes with `.vexa-auto-grid` (`repeat(auto-fit, minmax(min(100%, 220px), 1fr))`) so KPI/stat cards adapt automatically to available container width regardless of sidebar state.

## [2.20.3] - 2026-12-05

### Changed

- **Cleaner `/ui/tables` Page Header**: Removed duplicate `Excel` and `Export CSV` buttons from `VPageHeader` (now handled cleanly inside the `VDataTable` Export Builder popover), renamed `Skeleton` to `Refresh`, and simplified the page subtitle.

## [2.20.2] - 2026-12-05

### Fixed

- **Site-Wide Responsive Sweep (1024px & 390px)**:
  - Added `whitespace-nowrap` to `VButton` and `VSegmented` so action/table buttons (`Inspect Diff`, `Retry`, `Start Camera`, `Mark Active`) never wrap awkwardly onto 2 lines.
  - Added `flex-wrap max-w-full` to `VCard` header actions and `flex-wrap` to `VRadioGroup` label+badge rows so badges never overflow card borders.
  - Added `min-w-[820px]` and `min-w-[220px]` Description column to `VLineItemsGrid` so inline ERP table inputs never squish on laptop/mobile.
  - Fixed 48px mobile horizontal page overflow on `/pages/settings` webhook URLs (`min-w-0 flex-1` + `break-all`), fixed narrow mobile search input on `/apps/users`, switched cramped 1024px 4-column grids (`/pages/billing`, `/system/api-keys`, `/dashboards/analytics`) to `xl:grid-cols-4`, and widened `/ui/components` form cards to `xl:grid-cols-2`.

## [2.20.1] - 2026-12-05

### Fixed

- **Responsive `VDataTable` & `/ui/tables` Layout**: Split `VDataTable` header into a clean 2-row structured toolbar (Row 1: Search + Density/Views/Export/Columns; Row 2: Filter slot), widened page-size select (`w-36`) so `"5 / page"` / `"5 / halaman"` never truncates, aligned `Status` header left to match cell badges, kept `.vexa-row-actions` visible by default (`opacity: 0.72` → `1` on hover) for touch/mobile clarity, added `whitespace-nowrap` to mobile bulk action buttons, and switched DataTables KPI grid to `xl:grid-cols-4` (`2×2` at 1024px).

## [2.20.0] - 2026-12-04

### Added

- **Saved Views (`savedViews`) in `VDataTable`**: Save, apply, reset, and delete table presets (search query, sorting, visible columns, and row density) persisted to `localStorage`.
- **Custom Export Builder (`exportable`) in `VDataTable`**: Column-selectable CSV and Excel export popover with live row/selection count preview.
- **Inline Status Editing with Undo Toast**: Click any member status badge in `/ui/tables` to cycle status inline with a 5-second Undo action toast.
- **One-Click Webhook Copy cURL**: Added `Copy cURL` button to every webhook endpoint card in `/system/api-keys` for instant terminal testing.

## [2.19.0] - 2026-12-04

### Added

- **5 New UI Component Test Suites**: Added Vitest + `@testing-library/svelte` render and interaction tests for `VDrawer`, `VDropdown`, `VPopover`, `VDateRangePicker`, and `VErrorPage` (now 17 UI component test suites).

### Changed

- **Overlay Accessibility & Keyboard Navigation**: Added `aria-labelledby` / `aria-describedby` + focusable panel `tabindex="-1"` on `VModal` and `VDrawer`; added `ArrowDown` / `ArrowUp` / `Home` / `End` menu navigation and `Escape` focus restoration to `VDropdown`; added `role="dialog"`, `aria-labelledby`, `aria-expanded`, `aria-haspopup="dialog"`, and `Escape` focus restoration to `VPopover`.
- **Clean International Copywriting**: Polished Auth and Dashboard copy to be concise and natural, and standardized mock organization/location names across SDK tenants, dashboards, apps, billing, and profile pages.
- **Documentation Sync**: Updated `README.md` highlights with Error `500`, zero-CVE security posture, A11y overlays, `cn()`, live validation, and Vitest component test suite.

## [2.18.1] - 2026-12-03

### Changed

- **Restored Editorial Illustrations on Error Pages (`403`, `404`, `500`, `503`, `+error.svelte`)**: Kept the 2-column `VErrorPage` studio card layout with editorial illustrations (including a new matching `error-500.jpg` artwork) while keeping all copy concise, plain-English, and free of fake diagnostic status boxes.

## [2.18.0] - 2026-12-03

### Added

- **500 Internal Server Error Page (`/errors/500`)**: Added `src/routes/errors/500/+page.svelte` with sidebar navigation entry (`ServerCrash` icon), responsive E2E coverage, and a real `Try again` reload action.

### Changed

- **Minimalist Typographic Error Pages (`VErrorPage`, `403`, `404`, `500`, `503`, `+error.svelte`)**: Redesigned `VErrorPage.svelte` into a clean, single-column centered layout (`max-w-md`) with quiet brand header, monospaced HTTP code, concise plain-English copy, and real navigation/reload actions—removing stock illustration panels, redundant pill badges, and fake diagnostic status boxes. Updated root `+error.svelte` to render status-aware `403`, `404`, and `500` views dynamically.

## [2.17.2] - 2026-12-03

### Performance

- **Lean Dependencies (Removed 6 Unused Production Packages / 8 Transitive Packages)**: Removed unused `@fullcalendar/*`, `frappe-gantt`, and `swiper` from `package.json`, speeding up `npm install` and reducing transitive dependency footprint.
- **Direct Root Layout Imports**: Replaced barrel `#lib/sdk` import in `src/routes/+layout.svelte` with direct `#lib/sdk/client` & `#lib/sdk/ability` imports to keep the initial entry bundle lean.

## [2.17.1] - 2026-12-03

### Security

- **CSP & XSS Hardening**: Removed inline `onload` handler from `src/app.html`, added `<meta name="referrer" content="strict-origin-when-cross-origin" />`, added `escapeHtml()` escaping for Leaflet tooltips/popups in `IndonesiaMapCanvas.svelte`, and documented `HttpOnly; Secure; SameSite=Strict` production auth cookie guidance in `SECURITY.md` (`npm audit` verified at 0 vulnerabilities).

## [2.17.0] - 2026-12-03

### Added

- **Default Live Blur & Input Validation in `VInput`**: Enabled `validateOnBlur` (`true` by default) plus optional `validator` prop and `aria-invalid` attribute on `VInput`, providing instant inline validation on blur and live keystroke recovery for `type="email"` (`EMAIL_REGEX`), `type="url"`, `required`, and custom validators across every form in the template while keeping external Zod/HTTP 422 `error` props prioritized.

## [2.16.3] - 2026-12-03

### Fixed

- **Zod + Regex Validation for Email, Calendar & Users Forms**: Added `EMAIL_REGEX`, `validateComposeEmail`, and `validateCalendarEvent` (with unit tests) to `src/lib/utils/validation.ts`, wired `novalidate` + inline field errors into `apps/email` (Compose Mail), `apps/calendar` (Schedule Event), and `apps/users` (Add User) so invalid inputs show Vexa's inline error states instead of native browser tooltips.

## [2.16.2] - 2026-12-03

### Fixed

- **Zero Native Browser `<select>` Dropdowns**: Replaced all remaining 6 native HTML `<select>` elements in `ui/tables` (role filter & page size) and `apps/indonesia-map` (4-level cascading region selectors, now searchable) with Vexa's custom themed `VSelect` component.

## [2.16.1] - 2026-12-03

### Fixed

- **`VDateRangePicker` Custom Calendar Popover**: Replaced native browser `<input type="date">` elements with Vexa's custom themed `VDatePicker mode="range"` popover and added active-state highlighting on preset chips (`Today`, `7 Days`, `This Month`, `Last Month`, `Quarter`, `YTD`), eliminating OS-dependent date picker popups.

## [2.16.0] - 2026-12-03

### Added

- **UI Component Render Test Suite (`happy-dom` + `@testing-library/svelte`)**: Added dedicated `vitest.config.ts` and 12 UI component test suites (`VButton`, `VBadge`, `VAlert`, `VCard`, `VSwitch`, `VCheckbox`, `VInput`, `VTabs`, `VPagination`, `VModal`, `VSelect`, `VDataTable` — 42 new DOM render/interaction/a11y/`cn()` override tests, bringing total suite to 79 passing tests across 23 test files).

## [2.15.0] - 2026-12-03

### Added

- **Tailwind-Aware `cn()` Class-Merge Utility (`src/lib/utils/cn.ts`)**: Added `clsx` + `tailwind-merge` (configured via `extendTailwindMerge` for Vexa's custom `text-2xs`, `rounded-control/panel`, and `shadow-subtle/surface/popover/brand` tokens) with unit tests (`src/lib/utils/cn.test.ts`), exported from `#lib/utils` and wired into `VButton`, `VBadge`, `VAlert`, and `VCard` for conflict-free consumer Tailwind class overrides.
- **Standardized Micro Typography Token (`--text-2xs`)**: Added `--text-2xs: 0.6875rem` (`11px`) to `@theme inline` in `src/styles/tokens.css` and replaced all fractional `text-[10.5px]` utility usages across tables, drawers, and galleries with `text-2xs`.

## [2.14.0] - 2026-12-02

### Changed

- **Zero-Manual-CSS Enterprise Architecture (50 Components & Routes)**: Eliminated all remaining theme-token inline style bindings across 24 UI components, 9 layout/shell/table components, and 17 routes — migrating them to native Tailwind CSS v4 semantic utilities (`bg-card`, `bg-primary-soft`, `bg-sidebar`, `border-primary`, `ring-card`, `shadow-popover`, etc.). Replaced remaining arbitrary CSS variable brackets in `VDataMatrix` with standard utility classes.
- **Tailwind CSS v4 Cascade & Layering (`src/styles/motion.css`, `src/styles/components.css`)**: Wrapped all `.vexa-*` motion & interaction classes in `@layer components` (making them 100% overridable by Tailwind utilities), wrapped scrollbar styles in `@layer base`, removed redundant `.tabular-nums` and dead `@keyframes vexaPulseRing`, and restored `@keyframes vexaAccordionIn` referenced by `.vexa-table-bulk-bar`.

## [2.13.0] - 2026-12-02

### Changed

- **Overridable Enterprise UI Component Architecture (12 Core Components)**: Refactored `VButton`, `VBadge`, `VAlert`, `VPagination`, `VSwitch`, `VCheckbox`, `VRadioGroup`, `VNetworkBanner`, `VCopyButton`, `VTabs`, `VSegmented`, and `VStepper` from inline style bindings to Tailwind CSS v4 semantic utility classes (`bg-card`, `bg-primary-gradient`, `border-danger/28`, `text-foreground`, `shadow-brand`, etc.), eliminating specificity `1000` lock-in so consumers can customize components cleanly via standard Tailwind classes.
- **Dead CSS Removal**: Removed unused `.vexa-accordion-in` animation & keyframe from `src/styles/motion.css`, and removed unused `--black` and `--navbar-height` variables from `src/styles/tokens.css`.

## [2.12.1] - 2026-12-02

### Changed

- **Complete Tailwind v4 `@theme inline` Cleanup (39 files)**: Extended `@theme inline` with `bg-primary-gradient`, `rounded-control`, `rounded-panel`, and `shadow-subtle`, eliminating all remaining cleanable static inline `style` attributes and arbitrary CSS variable brackets across 39 components & routes.

## [2.12.0] - 2026-12-02

### Added

- **Tailwind CSS v4 `@theme inline` Design Token Bridge**: Registered all Vexa semantic surface, text, border, status, sidebar, and elevation tokens in `src/styles/tokens.css` (`@theme inline`), exposing first-class native Tailwind v4 utility classes (`bg-card`, `bg-subtle`, `bg-input`, `text-foreground`, `text-secondary`, `text-muted`, `border-border`, `bg-primary`, `text-primary-foreground`, `bg-success-soft`, `text-danger`, `shadow-surface`, `shadow-popover`, etc.) that stay 100% reactive to Light/Dark/Semi-Dark and custom primary colors.
- **Automated Playwright E2E & Responsive Test Suite (`npm run test:e2e`)**: Added `playwright.config.ts` and `e2e/responsive.spec.ts` covering all 35 routes across Mobile (`375×812`), Tablet (`768×1024`), and Desktop (`1280×800`) viewports (105 automated viewport checks asserting `scrollWidth <= innerWidth`, HTTP `< 400`, 0 console/page errors, plus Command Palette smoke test).
- **CI Integration**: Wired `npx playwright install --with-deps chromium` and `npm run test:e2e` into `.github/workflows/ci.yml`.

### Changed

- **Eliminated Manual Inline Token Styles (100 files)**: Refactored static inline `style` declarations and verbose arbitrary CSS variable brackets across 100 Svelte components & routes into clean Tailwind v4 native semantic utilities.

## [2.11.0] - 2026-12-02

### Fixed

- **Mobile Split-Pane App Layouts (`375px–768px`)**:
  - **`apps/chat`**: Moved fixed viewport height to `lg:h-[calc(100vh-160px)]`, capped mobile contacts list (`max-h-[240px] border-b lg:max-h-none lg:border-r lg:border-b-0`), and gave the chat thread `min-h-[420px] lg:min-h-0` so messages & composer never clip on mobile.
  - **`apps/calendar`**: Switched sidebar border to `border-b lg:border-r lg:border-b-0` and wrapped the 7-column month grid in `overflow-x-auto` (`min-w-[560px]`) so day cells stay readable on mobile without page overflow.
  - **`apps/email`**: Switched folder sidebar to `border-b md:border-r md:border-b-0` and added responsive detail padding (`p-4 sm:p-6`) + wrapping action header.
- **Settings, Wizards & Invoice Polish**:
  - Made token/webhook/user search inputs `w-full sm:w-auto sm:min-w-[...]`.
  - Added `no-print` to `apps/invoice` preview action bar, responsive `p-4 sm:p-8` card padding, `flex-wrap` to wizard footer action bars (`ui/forms`, `ui/import-wizard`), and neutralized remaining tax labels (`Tax ID / VAT`, `Tax (11%)`, `Verified Tax Invoice`) across `apps/invoice`, `pages/billing`, and `ui/forms`.

## [2.10.0] - 2026-12-02

### Fixed

- **Mobile & Tablet Responsiveness (360px–768px)**:
  - Replaced inline `grid-template-columns` in `VStepper` with responsive grid (`grid-cols-1 sm:grid-cols-2 md:grid-cols-[repeat(var(--stepper-cols),minmax(0,1fr))]`) so multi-step wizards stack cleanly on mobile.
  - Added `flex-wrap` and viewport-safe constraints to `VDateRangePicker`, `VPdfViewer` toolbar, `VStickyActionBar` actions, `VOtpInput` (`h-10 w-9 sm:h-11 sm:w-10`), `VSegmented` (`max-w-full flex-wrap`), and `VDatePicker` popover (`max-w-[calc(100vw-1rem)]`).
  - Made `apps/invoice` line-item builder (`grid-cols-1 sm:grid-cols-12`), summary/signature blocks (`w-full sm:w-64`), and `MemberInspectDrawer` quick status grid (`grid-cols-1 sm:grid-cols-3`) mobile-friendly, and neutralized `Tax (11%)`.
- **A11y & Button Hygiene**: Added `aria-label` to `VPdfViewer` icon controls, replaced `text-white` with `text-[var(--primary-foreground)]` in `VStickyActionBar`, and added `type="button"` to the remaining 4 non-submit buttons in `routes/apps/`.

## [2.9.0] - 2026-12-02

### Fixed

- **Single-Source Print Stylesheet**: Removed the duplicate `@media print` block from `src/styles/components.css` (which still hid global `<header>` tags) and consolidated `.vexa-no-print`, `main`, and `.vexa-card` print overrides into `src/styles/print.css`.
- **Toast Timer Leak Cleanup**: Tracked `setTimeout` handles in `src/lib/stores/toast.svelte.ts` and cleared them on manual `dismiss(id)`, `clear()`, and queue overflow eviction.
- **Explicit Button Types & Listener Hygiene**: Added `type="button"` to all 19 non-submit `<button>` elements across layout components (`DashboardShell`, `TopbarMenus`, `TenantSwitcher`, `CommandPalette`), removed `endStroke` listener on unmount in `VSignaturePad`, and added an SSR guard to `lib/utils/focusTrap.ts`.

### Changed

- **Unsaved Guard UX Parity**: Upgraded `src/lib/stores/unsavedGuard.svelte.ts` to accept `UnsavedGuardOptions` and use Vexa's `dialog.confirm(...)` modal (replacing raw `window.confirm`) with SvelteKit `goto(...)` continuation, matching Vue's `useUnsavedGuard`.
- **International Template Defaults**: Normalized `lib/utils/decimal.ts` `formatCurrency` default to `en-US` / `USD`, added generic `DEFAULT_TIMEZONE = 'UTC'` & `formatInTimezone` in `lib/utils/datetime.ts` (preserving `DEFAULT_ERP_TIMEZONE` / `formatErpDate` aliases), exported generic `LineItem` alongside `ErpLineItem`, normalized `sessionGuard` channel name to `'vexa-session'`, and replaced raw Tailwind `slate-*` classes in `VDataMatrix` with Vexa tokens.

## [2.8.0] - 2026-12-02

### Changed

- **Tailwind v4 CSS Layer Hygiene**: Wrapped base typography/element rules in `@layer base` and `.vexa-*` component primitives in `@layer components` inside `src/styles/components.css` so Tailwind utility classes (`p-*`, `px-*`, `bg-*`, `hidden`) always override component defaults cleanly.
- **Scoped Print Header Hiding**: Scoped `src/styles/print.css` from global `header` hiding to `[data-vexa-topbar]` (applied to `DashboardShell.svelte`) so printable document headers remain visible.
- **Semantic Token Standardization**: Replaced hardcoded Tailwind color classes (`emerald-*`, `rose-*`, `amber-*`, `text-white`) across `VDocStatusBar`, `VStickyActionBar`, `VErrorBoundary`, `VAuditDiffViewer`, `VLineItemsGrid`, `VDataMatrix`, `VBarcodeScanner`, and `VPdfViewer` with Vexa semantic tokens (`--success`, `--warning`, `--danger`, `--*-soft`, `--primary-foreground`).

### Added

- **Core Barrel Exports & Parity Alias**: Added `src/lib/stores/index.ts`, `src/lib/utils/index.ts`, `useSessionGuard` alias in `sessionGuard.svelte.ts`, re-exported `httpError` from `src/lib/sdk/index.ts`, and re-exported public component types (`AsyncSelectOption`, `TreeNode`, `DateRangeValue`, `DocWorkflowStep`, `ErpLineItem`) from `src/lib/components/ui/index.ts`.

### Fixed

- **Zero Svelte A11y Warnings**: Updated `VLineItemsGrid.svelte` container to `role="grid"` with `tabindex="-1"` to eliminate the `a11y_no_noninteractive_element_interactions` compiler warning.

## [2.7.3] - 2026-12-02

### Changed

- **Template Neutralization**: Generalized `ErpToolkitShowcase` ("Enterprise Operations Kit"), `VDateRangePicker` presets (English defaults), `VLineItemsGrid` / `VCurrencyInput` defaults (`USD` / `en-US` / `Tax` / `Unit`), `VTreeView` placeholder, utility comments, and `README.md` so the public template stays 100% domain-agnostic and internationally reusable.

## [2.7.2] - 2026-12-02

### Fixed

- **Starter Branch Zero-404 Audit**: Fixed `starter` login/2FA/register post-auth redirects (`/dashboards/analytics` → `/dashboard`), included full Auth suite (`forgot-password`, `reset-password`, `register`, `two-factor`) and `403`/`503` error routes on `starter`, and updated `DashboardView` count (`48` → `64 UI Components`).
- **Zero Build Warnings & Env Parity**: Configured `build.chunkSizeWarningLimit: 1000` in `vite.config.ts` for lazy-loaded `bwip-js` and aligned `.env.example` with `sdk/instance.ts` (`VITE_API_URL`, `VITE_API_PREFIX`, `VITE_AUTH_PREFIX`, `VITE_SENTRY_DSN`).

## [2.7.1] - 2026-12-02

### Fixed

- **Design Token Parity (P0)**: Replaced undefined CSS variables (`--border`, `--card`, `--background`, `--foreground`, `--muted`, `--muted-foreground`, `--destructive`) with canonical Vexa tokens (`--border-color`, `--bg-card`, `--bg-input`, `--text-primary`, `--bg-subtle`, `--text-muted`, `--danger`) across all 13 new ERP & PBF components.
- **PDF.js Worker & Component UX (P1)**: Configured Vite-native `pdfjs-dist` worker in `src/lib/utils/pdf.ts`, added click-outside dismissal + clear bug fix in `VAsyncSelect`, fixed reactive `totalRows` / debounced `onquerychange` in `VDataTable` `serverSide` mode, and added `Ctrl+Enter` + safe decimal parsing to `VLineItemsGrid`.

### Changed

- **Live ERP & PBF Showcase**: Wired `VOtpInput` into `two-factor`, `VAuditDiffViewer` into `audit-logs`, and added interactive `ErpToolkitShowcase` to `ui/components`.
- **Documentation**: Synchronized `README.md` component counts to `64 Reusable UI Components`.

## [2.7.0] - 2026-12-02

### Added

- **64 Reusable UI Components (+11 Enterprise ERP & PBF Components)**:
  - `VCurrencyInput` (IDR/USD/CNY decimal-safe currency input matching `NUMERIC(18,2)`), `VOtpInput` (6-digit 2FA / Approval PIN boxes with full paste support).
  - `VAsyncSelect` (debounced server-side search combobox), `VTreeView` (searchable hierarchy for COA PSAK, BOM, and Warehouse/Rack/Bin), `VDateRangePicker` (with Indonesian accounting period presets).
  - `VDocStatusBar` (workflow ribbon + Period Locked / VOID badges), `VStickyActionBar` (sticky form footer with `Ctrl+S`), `VLineItemsGrid` (spreadsheet-style editable transaction grid with decimal-safe PPN/Grand Total).
  - `VAuditDiffViewer` (visual before/after JSON diff), `VPdfViewer` (in-app PDF preview with pagination/zoom/print), and `VErrorBoundary` (`<svelte:boundary>` crash isolation).
- **VDataTable Server-Side Mode**: Added `serverSide`, `totalRows`, `storageKey` (persisted column visibility), and `onquerychange` callback for 100k+ row ledgers & stock cards.
- **Indonesian ERP/PBF Validators & HTTP Error Mapper**: Added `src/lib/utils/indoValidation.ts` (NPWP 15/16 Coretax, NIK, Phone, Faktur Pajak, BPJS, BPOM NIE + Zod schemas) and `src/lib/sdk/httpError.ts` (401/403/409/422 field error normalizer) + unit tests (`32/32` PASS).
- **ERP Guards & Print Engine**: Added `useUnsavedGuard`, `createSessionGuard` (idle auto-lock + `BroadcastChannel` cross-tab logout sync), and `src/styles/print.css` (`.no-print`, `.print-only`, `.print-thermal-100x150`, `.print-watermark`).

## [2.6.1] - 2026-12-01

### Added

- **Strict Upload Validation & Auto-Compression**: Added `src/lib/utils/uploadValidation.ts` (`matchesAcceptRule`, `validateUploadFile`) + unit tests (`30/30` PASS) and upgraded `VFileUpload` to enforce MIME/extension validation on drag-and-drop, 0-byte rejection, duplicate detection, `maxFiles` limit, `onRejected` callback, and optional `autoCompressImages` via `compressImageFile()`.

## [2.6.0] - 2026-12-01

### Added

- **Carousel & Production Gantt**: Added `swiper` (product/artwork/document carousels) and `frappe-gantt` (manufacturing machine scheduling & project timelines).
- **XML & Bulk ZIP Utilities**: Added lazy-loaded `parseXmlString()` / `buildXmlString()` (`fast-xml-parser` for Coretax e-Faktur & e-Report PBF XML) and `createZipArchive()` / `downloadZipArchive()` (`fflate` for batch PDF/audit ZIP downloads) in `src/lib/utils/xmlZip.ts`.
- **Geofencing & Canonical ERP Timezone**: Added `haversineDistanceMeters()` / `isWithinGeofence()` in `src/lib/utils/geo.ts` and `Asia/Jakarta` WIB-aware `dayjs` helpers (`formatErpDate`, `isDateExpired`, `daysUntil`) in `src/lib/utils/datetime.ts` + unit tests (`28/28` PASS).

## [2.5.0] - 2026-12-01

### Added

- **53 Reusable UI Components**: Added `VDataMatrix` (lazy-loaded `bwip-js` GS1 DataMatrix 2D, GS1-128, and PDF417 generator for pharmaceutical BPOM NIE/Batch/ED and industrial 2D labels).
- **PDF Stamping & In-App Preview**: Added lazy-loaded `stampPdfDocument()` (`pdf-lib` for `DRAFT`/`VOID`/`COPY` watermarks + digital signature embedding) and `renderPdfPageToCanvas()` (`pdfjs-dist`) in `src/lib/utils/pdf.ts`.
- **Audit Trail JSON/Text Diff**: Added `computeJsonAuditDiff()` and `computeTextAuditDiff()` (`diff`) in `src/lib/utils/auditDiff.ts` + unit tests (`25/25` PASS).
- **Offline-First Sync Queue**: Added `dexie` IndexedDB queue (`enqueueOfflineMutation`, `flushOfflineMutations`) in `src/lib/utils/offlineQueue.ts` for field POD and warehouse stock opname.
- **Enterprise Scheduling & Telemetry**: Installed `@fullcalendar/*` (`core`, `daygrid`, `timegrid`, `interaction`) and lazy-loaded `@sentry/browser` via `src/lib/utils/telemetry.ts`.

## [2.4.0] - 2026-12-01

### Added

- **52 Reusable UI Components**: Added `VBarcodeScanner` (lazy-loaded `@zxing/browser` camera barcode/QR scanner with USB/manual fallback for warehouse packing, stock opname, and asset tags).
- **Native `.xlsx` Import & Export**: Added lazy-loaded `exportToXlsx()` (`write-excel-file/browser`) and `parseXlsxFile()` (`read-excel-file/browser`) in `src/lib/sdk/export.ts` (0 kB initial bundle, 0 vulnerabilities).
- **Zero-Float ERP Precision Math**: Added `src/lib/utils/decimal.ts` (`decimal.js`) + unit tests (`23/23` PASS) for `NUMERIC(18,2)` money, `NUMERIC(18,4)` quantities, PPN tax, and double-entry balance checks.
- **Client-Side Image Compression**: Added lazy-loaded `compressImageFile()` (`browser-image-compression`) in `src/lib/utils/image.ts` for POD, QC, attendance, and ticket attachments.

## [2.3.0] - 2026-12-01

### Added

- **51 Reusable UI Components**: Added `VSignaturePad` (`signature_pad`), `VQrCode` (`qrcode`, wired into 2FA), and `VBarcode` (`jsbarcode` Code128/EAN13/ITF14 for ERP/PBF labels).
- **Floating Outlined Border Labels**: Added `floating` prop on `VInput` and `VTextarea` plus `mask` prop powered by `maska`.
- **ERP & Enterprise Data Stack**: Integrated `@tanstack/svelte-query` (root `QueryClientProvider`), `@tanstack/svelte-virtual` (10,000-row 60fps `VirtualEventFeed`), `@formkit/drag-and-drop`, `papaparse` RFC 4180 CSV helpers, and lazy-loaded `driver.js` onboarding tour.
- **Zod v4 Auth Validation**: Full inline Zod validation + unit tests (`20/20`) across Login, Register, Forgot Password, Reset Password, and 2FA.
- **Bespoke Editorial Illustrations**: Added studio illustrations for `Login`, `VAuthShell`, and `403`/`404`/`503` error pages.

### Changed

- Modularized `styles/tokens.css`, `lib/utils/i18n.ts`, and `lib/sdk/client.ts` into focused, maintainable files (`styles/{tokens,components,motion}.css`, `lib/utils/i18n/{dictionary,lexicon}.ts`, `lib/sdk/enterprise.ts`).
- Upgraded `@lucide/svelte` to `1.85.0`, `svelte-check` to `4.7.9`, and `globals` to `17.15.0`.

## [2.2.0] - 2026-12-01

### Added

- Added `SECURITY.md` vulnerability disclosure policy and `.github/workflows/deploy.yml` for one-click GitHub Pages live demo deployment.
- Exported `DEFAULT_PRIMARY_COLOR`, `THEME_MODE_PREVIEWS`, and full semantic chart palette tokens (`success`, `info`, `warning`, `danger`, `violet`, `pink`) from `src/lib/utils/theme.ts`.

### Changed

- Removed 16 unused primitive CSS variables from `src/styles/tokens.css` and aligned `:root` default accent tokens to `#7367f0` for zero first-paint flash.
- Replaced all remaining hardcoded hex colors in `IndonesiaMapCanvas`, `VEChart`, `ThemePopover`, `AppearanceStudio`, `ui/components`, and `sdk/client.ts` with design tokens.
- Scrubbed all remaining internal backend and monorepo copy from routes, mock datasets, and SDK tests.
- Slimmed the `starter` branch by removing unused full-demo datasets and demo-only components.

## [2.1.0] - 2026-12-01

### Changed

- Flattened `src/` into idiomatic SvelteKit folders (`src/styles/`, `src/lib/{components,data,sdk,stores,utils}`) and removed all legacy `@vexa/*` monorepo aliases.
- Updated HTML meta tags, PWA manifest colors (`#25293c` / `#7367f0`), and replaced internal backend strings with vendor-neutral enterprise SaaS copy.
- Synchronized the `starter` branch with the new idiomatic structure and eliminated all dead links.

### Fixed

- Stacked `Visible Columns` checkboxes cleanly in a vertical flex column inside `VDataTable` popovers.
- Removed leftover `backdrop-filter` blur on `ThemePopover` for consistent solid card surfaces.

### Added

- Commercial repository hygiene files: `.env.example`, `.editorconfig`, `.nvmrc`, `CHANGELOG.md`, `CONTRIBUTING.md`, GitHub issue & PR templates, and `format:check` / `check:all` scripts.

## [2.0.0] - 2026-12-01

### Added

- Standalone SvelteKit + Svelte 5 Runes + Tailwind CSS v4 admin dashboard with 48 reusable UI components and 30+ routes.
- TanStack Table v9, Floating UI viewport-aware overlays, AutoAnimate micro-interactions, Native View Transitions, self-hosted `Public Sans Variable` font, Zod v4 validation, Dayjs formatting, and keyboard shortcuts (`⌘K`, `B`, `T`, `?`, `Esc`).
- Clean `starter` branch for new projects, GitHub Actions CI, and automated GitHub Releases.
