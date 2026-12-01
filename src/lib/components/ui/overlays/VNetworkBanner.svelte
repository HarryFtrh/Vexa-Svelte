<script lang="ts">
  import { onMount } from 'svelte';
  import { Wifi, WifiOff } from '@lucide/svelte';

  let isOffline = $state(false);
  let reconnected = $state(false);

  onMount(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    isOffline = !navigator.onLine;

    const handleOffline = () => {
      isOffline = true;
      reconnected = false;
    };
    const handleOnline = () => {
      if (!isOffline) return;
      isOffline = false;
      reconnected = true;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        reconnected = false;
      }, 3000);
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
      if (timer) clearTimeout(timer);
    };
  });
</script>

{#if isOffline || reconnected}
  <div
    role="status"
    class="vexa-no-print fixed bottom-4 left-1/2 z-[65] flex -translate-x-1/2 items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium shadow-lg"
    style={isOffline
      ? 'background-color: var(--bg-card); border-color: var(--warning); color: var(--warning)'
      : 'background-color: var(--bg-card); border-color: var(--success); color: var(--success)'}
  >
    {#if isOffline}
      <WifiOff size={14} />
      <span>You are offline — changes are cached locally until connection returns.</span>
    {:else}
      <Wifi size={14} />
      <span>Connection restored — workspace synced.</span>
    {/if}
  </div>
{/if}
