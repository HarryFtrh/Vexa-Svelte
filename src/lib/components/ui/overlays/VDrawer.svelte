<script lang="ts">
  import type { Snippet } from 'svelte';
  import { X } from '@lucide/svelte';
  import { trapFocus } from '#lib/utils/focusTrap';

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

  let panelEl = $state<HTMLElement | null>(null);
  let widthClass = $derived(size === 'sm' ? 'max-w-xs' : size === 'lg' ? 'max-w-xl' : 'max-w-md');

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
    role="dialog"
    aria-modal="true"
    class="fixed inset-0 z-50 flex {side === 'right' ? 'justify-end' : 'justify-start'}"
  >
    <button
      type="button"
      aria-label="Close backdrop"
      class="vexa-backdrop-in fixed inset-0 cursor-default bg-black/45 backdrop-blur-[2px]"
      onclick={close}
    ></button>
    <aside
      bind:this={panelEl}
      class="relative z-10 flex h-full w-full flex-col shadow-2xl {widthClass} {side === 'left'
        ? 'vexa-drawer-in-left border-r'
        : 'vexa-drawer-in border-l'}"
      style="background-color: var(--bg-card); border-color: var(--border-color); color: var(--text-primary)"
    >
      <div
        class="flex items-start justify-between gap-3 border-b px-5 py-4"
        style="border-color: var(--border-color)"
      >
        <div class="min-w-0">
          <h3 class="text-sm font-semibold tracking-tight">{title}</h3>
          {#if description}
            <p class="mt-0.5 text-xs" style="color: var(--text-muted)">{description}</p>
          {/if}
        </div>
        <button
          type="button"
          class="vexa-table-row flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md"
          style="color: var(--text-muted)"
          aria-label="Close drawer"
          onclick={close}
        >
          <X size={15} />
        </button>
      </div>

      <div class="flex-1 overflow-y-auto px-5 py-4">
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
    </aside>
  </div>
{/if}
