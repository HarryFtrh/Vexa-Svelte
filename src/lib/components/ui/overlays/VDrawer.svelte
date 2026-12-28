<script lang="ts">
  import type { Snippet } from 'svelte';
  import { X } from '@lucide/svelte';
  import { trapFocus } from '#lib/utils/focusTrap';
  import { portal } from '#lib/utils/portal';

  let {
    open = $bindable(false),
    title,
    description = '',
    side = 'right',
    size = 'md',
    children,
    footer
  }: {
    open: boolean;
    title: string;
    description?: string;
    side?: 'right' | 'left';
    size?: 'sm' | 'md' | 'lg';
    children: Snippet;
    footer?: Snippet;
  } = $props();

  const instanceId = `vdrawer-${Math.random().toString(36).slice(2, 9)}`;
  const titleId = `${instanceId}-title`;
  const descId = `${instanceId}-desc`;
  let panelEl = $state<HTMLElement | null>(null);
  let widthClass = $derived(
    size === 'sm' ? 'w-[min(92vw,20rem)]' : size === 'lg' ? 'w-[min(92vw,36rem)]' : 'w-[min(92vw,28rem)]'
  );

  const close = () => {
    open = false;
  };

  $effect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKeyDown);
    const release = panelEl ? trapFocus(panelEl) : undefined;
    return () => {
      release?.();
      window.removeEventListener('keydown', onKeyDown);
    };
  });
</script>

{#if open}
  <div
    {@attach portal()}
    role="dialog"
    aria-modal="true"
    aria-labelledby={titleId}
    aria-describedby={description ? descId : undefined}
    class="fixed inset-0 z-[60] flex {side === 'right' ? 'justify-end' : 'justify-start'}"
  >
    <button
      type="button"
      aria-label="Close backdrop"
      class="vexa-backdrop-in fixed inset-0 cursor-default bg-black/45 backdrop-blur-[2px]"
      onclick={close}
    ></button>
    <aside
      bind:this={panelEl}
      tabindex="-1"
      class="relative z-10 flex h-dvh flex-col shadow-2xl focus:outline-none {widthClass} {side === 'left'
        ? 'vexa-drawer-in-left border-r'
        : 'vexa-drawer-in border-l'} bg-card border-border text-foreground"
    >
      <div class="border-border flex items-start justify-between gap-3 border-b px-5 py-4">
        <div class="min-w-0">
          <h3 id={titleId} class="text-sm font-semibold tracking-tight">{title}</h3>
          {#if description}
            <p id={descId} class="text-muted mt-0.5 text-xs">{description}</p>
          {/if}
        </div>
        <button
          type="button"
          class="text-muted hover:bg-subtle hover:text-foreground flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors"
          aria-label="Close drawer"
          onclick={close}
        >
          <X size={16} />
        </button>
      </div>

      <div class="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
        {@render children()}
      </div>

      {#if footer}
        <div
          class="vexa-safe-bottom border-border bg-subtle flex shrink-0 flex-wrap items-center justify-end gap-2 border-t px-5 py-3.5"
        >
          {@render footer()}
        </div>
      {/if}
    </aside>
  </div>
{/if}
