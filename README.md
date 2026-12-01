# Vexa Dashboard — Svelte 5 (Starter Kit)

![CI](https://github.com/HarryFtrh/Vexa-Svelte/actions/workflows/ci.yml/badge.svg)
![Svelte 5](https://img.shields.io/badge/Svelte-5-ff3e00?logo=svelte&logoColor=white)
![SvelteKit](https://img.shields.io/badge/SvelteKit-3-ff3e00?logo=svelte&logoColor=white)
![Vite 8](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06b6d4?logo=tailwindcss&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?logo=typescript&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

Clean, lean **Starter Kit** branch of **Vexa Svelte 5** — includes all **51 reusable Svelte 5 Runes UI components**, Theme Studio (Light / Dark / Semi-Dark + View Transitions + Dynamic Font Switcher), TanStack Table v9, Floating UI, AutoAnimate, Focus Trap, Command Palette (`⌘K`), Dual-Mode SDK, and Zod v4 Login validation, with all demo routes and demo datasets stripped out so you can start building immediately.

> Want the full 30+ page showcase? Switch to the [`main`](https://github.com/HarryFtrh/Vexa-Svelte) branch.
> Looking for Vue 3 Starter Kit? Check out [`vexa-vue` (`starter`)](https://github.com/HarryFtrh/vexa-vue/tree/starter).

---

## Quick Start

```bash
git clone -b starter https://github.com/HarryFtrh/Vexa-Svelte.git my-app
cd my-app
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5174` in your browser. Leave `VITE_API_BASE_URL` empty in `.env` for mock mode, or point it to your REST API.

---

## Included Routes

- `/dashboard` — Clean starter dashboard canvas
- `/settings` — Theme & Appearance Studio
- `/auth/login` — Sign-in page with inline Zod v4 validation
- `+error.svelte` — Error / 404 page

---

## Project Structure

```text
src/
├── app.css              # Tailwind CSS v4 + modular stylesheet imports
├── app.html
├── styles/              # Modular CSS: tokens.css, components.css, motion.css
├── lib/
│   ├── components/
│   │   ├── layout/      # DashboardShell, SidebarNav, CommandPalette, ThemePopover, TopbarMenus
│   │   └── ui/          # 51 reusable Svelte 5 UI components (primitives, navigation, overlays, widgets, shells)
│   ├── data/            # navigation.ts, types.ts, starter-seed.ts (minimal seed)
│   ├── sdk/             # Dual-mode API client (client.ts, enterprise.ts), RBAC ability, export, schemas
│   ├── stores/          # Svelte 5 rune stores (theme, toast, dialog, tenant, ability)
│   └── utils/           # theme.ts, i18n.ts (+ i18n/dictionary & lexicon), echarts, floating, focusTrap, validation
└── routes/              # dashboard, settings, auth/login, +error.svelte
```

---

## Available Scripts

| Command             | Description                                                 |
| ------------------- | ----------------------------------------------------------- |
| `npm run dev`       | Start Vite dev server on `http://localhost:5174`            |
| `npm run build`     | Static production build to `build/`                         |
| `npm run preview`   | Preview production build on `http://localhost:4174`         |
| `npm run check:all` | Run `format:check`, `lint`, `check`, and `test` in one pass |

---

## Keyboard Shortcuts

| Shortcut        | Action                                       |
| --------------- | -------------------------------------------- |
| `⌘K` / `Ctrl+K` | Open Command Palette                         |
| `B`             | Toggle Sidebar Collapse                      |
| `T`             | Cycle Theme (`Light` / `Dark` / `Semi-Dark`) |
| `?`             | Open Keyboard Shortcuts Cheatsheet           |
| `Esc`           | Close active modal, drawer, or popover       |

---

## License

MIT — see [LICENSE](LICENSE) and [SECURITY.md](SECURITY.md).
