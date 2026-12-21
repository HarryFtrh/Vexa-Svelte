<script lang="ts">
  import '@fontsource-variable/public-sans';
  import '../app.css';
  import { onMount, type Snippet } from 'svelte';
  import { QueryClient, QueryClientProvider } from '@tanstack/svelte-query';
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { startAutoTranslate } from '#lib/utils/theme';
  import { stripBase, withBase } from '#lib/utils/paths';
  import { loadLocale } from '#lib/sdk/client';
  import { ROUTE_PERMISSIONS } from '#lib/sdk/ability';
  import DashboardShell from '#lib/components/layout/DashboardShell.svelte';
  import VDialogHost from '#lib/components/ui/overlays/VDialogHost.svelte';
  import VNetworkBanner from '#lib/components/ui/overlays/VNetworkBanner.svelte';
  import VToaster from '#lib/components/ui/overlays/VToaster.svelte';
  import { themeStore } from '#lib/stores/theme.svelte';
  import { abilityStore } from '#lib/stores/ability.svelte';

  let { children }: { children: Snippet } = $props();

  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: 1,
        refetchOnWindowFocus: false
      }
    }
  });

  onMount(() => {
    if (import.meta.env.PROD && typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register(withBase('/sw.js')).catch(() => {});
    }
    return startAutoTranslate(loadLocale());
  });

  $effect(() => {
    themeStore.sync();
  });

  let currentPath = $derived(stripBase(page.url.pathname));

  $effect(() => {
    const required = ROUTE_PERMISSIONS[currentPath];
    if (required && !abilityStore.can(required)) {
      goto(withBase('/errors/403'));
    }
  });

  let isBlank = $derived(currentPath.startsWith('/auth/') || currentPath.startsWith('/errors/'));
</script>

<QueryClientProvider client={queryClient}>
  {#if isBlank}
    {@render children()}
  {:else}
    <DashboardShell>
      {@render children()}
    </DashboardShell>
  {/if}

  <VToaster />
  <VDialogHost />
  <VNetworkBanner />
</QueryClientProvider>
