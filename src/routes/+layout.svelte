<script lang="ts">
  import '@fontsource-variable/public-sans';
  import '../app.css';
  import { onMount, type Snippet } from 'svelte';
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { startAutoTranslate } from '#lib/utils/theme';
  import { loadLocale, ROUTE_PERMISSIONS } from '#lib/sdk';
  import DashboardShell from '#lib/components/layout/DashboardShell.svelte';
  import VDialogHost from '#lib/components/ui/overlays/VDialogHost.svelte';
  import VNetworkBanner from '#lib/components/ui/overlays/VNetworkBanner.svelte';
  import VToaster from '#lib/components/ui/overlays/VToaster.svelte';
  import { themeStore } from '#lib/stores/theme.svelte';
  import { abilityStore } from '#lib/stores/ability.svelte';

  let { children }: { children: Snippet } = $props();

  onMount(() => startAutoTranslate(loadLocale()));

  $effect(() => {
    themeStore.sync();
  });

  $effect(() => {
    const required = ROUTE_PERMISSIONS[page.url.pathname];
    if (required && !abilityStore.can(required)) {
      goto('/errors/403');
    }
  });

  let isBlank = $derived(page.url.pathname.startsWith('/auth/') || page.url.pathname.startsWith('/errors/'));
</script>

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
