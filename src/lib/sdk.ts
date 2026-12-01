import { goto } from '$app/navigation';
import { createVexaClient, loadLocale } from '@vexa/sdk';
import { tenantStore } from './stores/tenant.svelte';

export const vexaClient = createVexaClient({
  baseUrl: import.meta.env.VITE_API_URL || '',
  apiPrefix: import.meta.env.VITE_API_PREFIX,
  authPrefix: import.meta.env.VITE_AUTH_PREFIX,
  getTenant: () => ({ ...tenantStore.context }),
  getToken: () => (typeof window !== 'undefined' ? window.localStorage.getItem('vexa-auth-token') : null),
  getLocale: () => loadLocale(),
  onHttpError: (status) => {
    if (typeof window === 'undefined') return;
    const currentPath = window.location.pathname;
    if (status === 401 && !currentPath.startsWith('/auth/')) {
      goto(`/auth/login?redirect=${encodeURIComponent(currentPath)}`);
    } else if (status === 403 && currentPath !== '/errors/403') {
      goto('/errors/403');
    } else if (status === 503 && currentPath !== '/errors/503') {
      goto('/errors/503');
    }
  }
});
