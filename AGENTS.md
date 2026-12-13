# Vexa Svelte — AI Agent Instructions

This repository is the **Vexa Svelte 5 + SvelteKit Enterprise Admin Dashboard** template (Svelte 5 Runes · SvelteKit Static · Vite 8 · Tailwind CSS v4 · CASL 7 · TanStack Table/Query/Virtual · ECharts 6 · Zod 4).

## Before Building Anything

Read **`.agents/skills/vexa-template/SKILL.md`** first — it contains the full inventory of all **65 `V*` UI components**, Svelte 5 rune stores, `@casl/ability` RBAC rules, SDK/ERP utilities, and recipes so you never reinvent existing building blocks.

## Golden Rules

1. **Reuse `V*` components first**: Import from `#lib/components/ui` instead of writing raw HTML inputs, modals, tables, tabs, or alerts.
2. **Subpath-safe routing**: Always wrap internal `href`, `goto()`, and static asset URLs with `withBase()` and compare `page.url.pathname` via `stripBase()` from `#lib/utils/paths`.
3. **Use semantic CSS tokens only**: Never hardcode hex colors or `bg-white`/`text-gray-*`; use `bg-body`, `bg-card`, `bg-subtle`, `text-foreground`, `text-secondary`, `text-muted`, `border-border`, `bg-primary-gradient`, `text-primary`.
4. **Feedback conventions**: Use `VButton state` / `VStatusBar` / `VAlert` for inline save feedback, `dialog.confirm()` (`#lib/stores/dialog.svelte`) for destructive confirmations, and `toast` (`#lib/stores/toast.svelte`) for brief notices.
5. **RBAC**: Check permissions via `abilityStore.can(...)` (`#lib/stores/ability.svelte`) and register guarded routes in `ROUTE_PERMISSIONS` (`src/lib/sdk/ability.ts`).
6. **Money math**: Always use `#lib/utils/decimal` (`decimal.js`), never native floats.
7. **Verify before finishing**: Run `npm run format && npm run check:all && npm run build`.
