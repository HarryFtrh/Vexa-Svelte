<script lang="ts">
  import type { Snippet } from 'svelte';
  import { X } from '@lucide/svelte';
  import { trapFocus } from '#lib/utils/focusTrap';
  import { portal } from '#lib/utils/portal';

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

  const instanceId = `vmodal-${Math.random().toString(36).slice(2, 9)}`;
  const titleId = `${instanceId}-title`;
  const descId = `${instanceId}-desc`;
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
    {@attach portal()}
    role="dialog"
    aria-modal="true"
    aria-labelledby={titleId}
    aria-describedby={description ? descId : undefined}
    tabindex="-1"
    class="vexa-backdrop-in fixed inset-0 z-[60] flex items-center justify-center bg-black/45 p-3 backdrop-blur-[2px] sm:p-4"
    onclick={(e) => e.target === e.currentTarget && close()}
    onkeydown={(e) => e.key === 'Escape' && close()}
  >
    <div
      bind:this={panelEl}
      tabindex="-1"
      class="vexa-modal-in bg-card text-foreground border-border shadow-popover flex max-h-[90dvh] w-[92vw] flex-col overflow-hidden rounded-xl border focus:outline-none"
      style="max-width: {resolvedWidth}"
    >
      <div class="border-border flex shrink-0 items-start justify-between gap-4 border-b px-5 py-4">
        <div class="min-w-0">
          <h3 id={titleId} class="text-sm font-semibold tracking-tight">{title}</h3>
          {#if description}
            <p id={descId} class="text-muted mt-0.5 text-xs">{description}</p>
          {/if}
        </div>
        <button
          type="button"
          aria-label="Close dialog"
          class="text-muted hover:bg-subtle hover:text-foreground vexa-focus-ring flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors"
          onclick={close}
        >
          <X size={16} />
        </button>
      </div>
      <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
        {@render children()}
      </div>
      {#if footer}
        <div
          class="border-border bg-subtle flex shrink-0 flex-wrap items-center justify-end gap-2 border-t px-5 py-3.5"
        >
          {@render footer()}
        </div>
      {/if}
    </div>
  </div>
{/if}
