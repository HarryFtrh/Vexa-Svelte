# Vexa Dashboard — Svelte 5 (Starter Kit)

![CI](https://github.com/HarryFtrh/Vexa-Svelte/actions/workflows/ci.yml/badge.svg)
![Svelte 5](https://img.shields.io/badge/Svelte-5-ff3e00?logo=svelte&logoColor=white)
![SvelteKit](https://img.shields.io/badge/SvelteKit-3-ff3e00?logo=svelte&logoColor=white)
![Vite 8](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06b6d4?logo=tailwindcss&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?logo=typescript&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

Clean **Starter Kit** branch of **Vexa Svelte 5** — all 48 reusable Svelte 5 Runes UI components, Theme Studio (Light / Dark / Semi-Dark + View Transitions + Dynamic Font Switcher), TanStack Table v9, Floating UI, AutoAnimate, Focus Trap, Command Palette (`⌘K`), and Zod v4 Login validation included, with all demo routes stripped out so you can start building immediately.

> Want the full 30+ page showcase? Switch to the [`main`](https://github.com/HarryFtrh/Vexa-Svelte) branch.
> Looking for Vue 3 Starter Kit? Check out [`vexa-vue` (`starter`)](https://github.com/HarryFtrh/vexa-vue/tree/starter).

## Quick Start

```bash
git clone -b starter https://github.com/HarryFtrh/Vexa-Svelte.git my-app
cd my-app
npm install
npm run dev
```

## Included Routes

- `/dashboard` — Clean starter dashboard canvas
- `/settings` — Theme & Appearance Studio
- `/auth/login` — Sign-in page with inline Zod v4 validation
- `+error.svelte` — Error / 404 page

## Scripts

- `npm run dev` — Start Vite dev server (`http://localhost:5174`)
- `npm run build` — Static production build to `build/`
- `npm run check:all` — Run Prettier check, ESLint, `svelte-check`, and Vitest
