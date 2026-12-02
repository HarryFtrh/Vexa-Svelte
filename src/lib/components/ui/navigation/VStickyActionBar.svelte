<script lang="ts">
  import { onDestroy, onMount, type Snippet } from 'svelte';
  import { Save } from '@lucide/svelte';

  let {
    dirty = false,
    saving = false,
    saveLabel = 'Save Document',
    statusText = '',
    enableShortcut = true,
    onsave,
    oncancel,
    left,
    actions
  }: {
    dirty?: boolean;
    saving?: boolean;
    saveLabel?: string;
    statusText?: string;
    enableShortcut?: boolean;
    onsave?: () => void;
    oncancel?: () => void;
    left?: Snippet;
    actions?: Snippet;
  } = $props();

  function onKeydown(e: KeyboardEvent) {
    if (!enableShortcut || saving) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      onsave?.();
    }
  }

  onMount(() => {
    if (typeof window !== 'undefined') window.addEventListener('keydown', onKeydown);
  });

  onDestroy(() => {
    if (typeof window !== 'undefined') window.removeEventListener('keydown', onKeydown);
  });
</script>

<div
  class="no-print sticky bottom-0 z-30 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-card)]/95 px-4 py-3 shadow-lg backdrop-blur"
>
  <div class="flex items-center gap-2 text-xs">
    <span class="h-2 w-2 rounded-full {dirty ? 'bg-[var(--warning)]' : 'bg-[var(--success)]'}"></span>
    <span class="text-[var(--text-muted)]">
      {statusText || (dirty ? 'Unsaved changes — press Ctrl+S to save' : 'All changes saved')}
    </span>
  </div>

  <div class="flex flex-wrap items-center gap-2">
    {#if left}
      {@render left()}
    {/if}
    <button
      type="button"
      class="rounded-[var(--radius-sm)] border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
      onclick={() => oncancel?.()}
    >
      Cancel
    </button>
    {#if actions}
      {@render actions()}
    {:else}
      <button
        type="button"
        disabled={saving}
        class="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--primary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--primary-foreground)] transition-opacity hover:opacity-90 disabled:opacity-50"
        onclick={() => onsave?.()}
      >
        <Save class="h-3.5 w-3.5" />
        <span>{saving ? 'Saving…' : saveLabel}</span>
      </button>
    {/if}
  </div>
</div>
