<script lang="ts">
  import type { Snippet } from 'svelte';
  import { X } from '@lucide/svelte';
  import { trapFocus } from '#lib/utils/focusTrap';

  let {
    open = $bindable(false),
    title,
    description,
    size,
    maxWidth = '520px',
    children,
    footer
  }: {
    open: boolean;
    title: string;
    description?: string;
    size?: 'sm' | 'md' | 'lg';
    maxWidth?: string;
    children: Snippet;
    footer?: Snippet;
  } = $props();

  let panelEl = $state<HTMLElement | null>(null);

  $effect(() => {
    if (!open || !panelEl) return;
    return trapFocus(panelEl);
  });

  let resolvedWidth = $derived(
    size === 'sm' ? '420px' : size === 'lg' ? '680px' : size === 'md' ? '520px' : maxWidth
  );

  const close = () => {
    open = false;
  };
</script>

<svelte:window onkeydown={(e) => open && e.key === 'Escape' && close()} />

{#if open}
  <div
    role="dialog"
    aria-modal="true"
    tabindex="-1"
    class="vexa-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
    onclick={(e) => e.target === e.currentTarget && close()}
    onkeydown={(e) => e.key === 'Escape' && close()}
  >
    <div
      bind:this={panelEl}
      class="vexa-modal-in w-[92vw] overflow-hidden rounded-xl focus:outline-none"
      style="max-width: {resolvedWidth}; background-color: var(--bg-card); color: var(--text-primary); border: 1px solid var(--border-color); box-shadow: var(--shadow-dropdown);"
    >
      <div
        class="flex items-start justify-between gap-4 border-b px-5 py-4"
        style="border-color: var(--border-color)"
      >
        <div>
          <h3 class="text-sm font-semibold tracking-tight">{title}</h3>
          {#if description}
            <p class="mt-0.5 text-xs" style="color: var(--text-muted)">{description}</p>
          {/if}
        </div>
        <button
          type="button"
          aria-label="Close dialog"
          class="vexa-table-row vexa-focus-ring flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md"
          style="color: var(--text-muted)"
          onclick={close}
        >
          <X size={15} />
        </button>
      </div>
      <div class="px-5 py-4">
        {@render children()}
      </div>
      {#if footer}
        <div
          class="flex items-center justify-end gap-2 border-t px-5 py-3.5"
          style="border-color: var(--border-color); background-color: var(--bg-subtle)"
        >
          {@render footer()}
        </div>
      {/if}
    </div>
  </div>
{/if}
