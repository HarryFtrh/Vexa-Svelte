const RAW_BASE = (import.meta.env.VITE_BASE_PATH as string | undefined) || '';

/** Normalized base path with no trailing slash (e.g. `''` or `'/Vexa-Svelte'`). */
export const APP_BASE = RAW_BASE.endsWith('/') ? RAW_BASE.slice(0, -1) : RAW_BASE;

/** Prefix an absolute app route or static asset path with `APP_BASE`. */
export function withBase(path: string): string {
  if (!path || !path.startsWith('/')) return path;
  if (APP_BASE && (path === APP_BASE || path.startsWith(`${APP_BASE}/`))) return path;
  return `${APP_BASE}${path}`;
}

/** Strip `APP_BASE` from a `pathname` so route matching works identically at `/` and `/subpath`. */
export function stripBase(pathname: string): string {
  if (APP_BASE && (pathname === APP_BASE || pathname.startsWith(`${APP_BASE}/`))) {
    const rest = pathname.slice(APP_BASE.length);
    return rest.startsWith('/') ? rest : `/${rest}`;
  }
  return pathname || '/';
}
