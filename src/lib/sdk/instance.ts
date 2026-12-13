import { goto } from '$app/navigation';
import { createVexaClient, loadLocale } from './index';
import { tenantStore } from '../stores/tenant.svelte';
import { stripBase, withBase } from '../utils/paths';

export const vexaClient = createVexaClient({
  baseUrl: import.meta.env.VITE_API_URL || '',
  apiPrefix: import.meta.env.VITE_API_PREFIX,
  authPrefix: import.meta.env.VITE_AUTH_PREFIX,
  getTenant: () => ({ ...tenantStore.context }),
  getToken: () => (typeof window !== 'undefined' ? window.localStorage.getItem('vexa-auth-token') : null),
  getLocale: () => loadLocale(),
  onHttpError: (status) => {
    if (typeof window === 'undefined') return;
    const currentPath = stripBase(window.location.pathname);
    if (status === 401 && !currentPath.startsWith('/auth/')) {
      goto(withBase(`/auth/login?redirect=${encodeURIComponent(currentPath)}`));
    } else if (status === 403 && currentPath !== '/errors/403') {
      goto(withBase('/errors/403'));
    } else if (status === 503 && currentPath !== '/errors/503') {
      goto(withBase('/errors/503'));
    }
  }
});
