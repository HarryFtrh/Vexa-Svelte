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
      class="flex flex-col items-start gap-2 rounded-[var(--radius-md)] border border-[var(--danger)]/30 bg-[var(--danger-soft)] p-4"
    >
      <div class="flex items-center gap-2 text-sm font-semibold text-[var(--danger)]">
        <AlertTriangle class="h-4 w-4" />
        <span>{fallbackTitle}</span>
      </div>
      <p class="font-mono text-xs text-[var(--text-muted)]">
        {error instanceof Error ? error.message : String(error)}
      </p>
      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-color)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--primary)]"
        onclick={reset}
      >
        <RotateCcw class="h-3.5 w-3.5" />
        Reload Section
      </button>
    </div>
  {/snippet}
</svelte:boundary>
