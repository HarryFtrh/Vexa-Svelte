<script lang="ts">
  import type { Snippet } from 'svelte';
  import { AlertTriangle, RotateCcw } from '@lucide/svelte';

  let {
    fallbackTitle = 'This section encountered an error',
    children
  }: {
    fallbackTitle?: string;
    children: Snippet;
  } = $props();
</script>

<svelte:boundary>
  {@render children()}
  {#snippet failed(error, reset)}
    <div
      class="border-danger/30 bg-danger-soft flex flex-col items-start gap-2 rounded-[var(--radius-md)] border p-4"
    >
      <div class="text-danger flex items-center gap-2 text-sm font-semibold">
        <AlertTriangle class="h-4 w-4" />
        <span>{fallbackTitle}</span>
      </div>
      <p class="text-muted font-mono text-xs">
        {error instanceof Error ? error.message : String(error)}
      </p>
      <button
        type="button"
        class="border-border bg-card text-foreground hover:border-primary inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-medium"
        onclick={reset}
      >
        <RotateCcw class="h-3.5 w-3.5" />
        Reload Section
      </button>
    </div>
  {/snippet}
</svelte:boundary>
