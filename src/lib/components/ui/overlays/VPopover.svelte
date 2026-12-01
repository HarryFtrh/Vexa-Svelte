<script lang="ts">
  import { onMount, type Snippet } from 'svelte';
  import { attachFloating } from '#lib/utils/floating';

  let {
    align = 'right',
    width = '16rem',
    title = '',
    trigger,
    children
  }: {
    align?: 'left' | 'right';
    width?: string;
    title?: string;
    trigger: Snippet<[{ open: boolean }]>;
    children: Snippet<[{ close: () => void }]>;
  } = $props();

  let open = $state(false);
  let rootEl: HTMLDivElement | null = $state(null);
  let triggerEl: HTMLDivElement | null = $state(null);
  let panelEl: HTMLDivElement | null = $state(null);

  const close = () => {
    open = false;
  };

  $effect(() => {
    if (!open || !triggerEl || !panelEl) return;
    return attachFloating(triggerEl, panelEl, {
      placement: align === 'left' ? 'bottom-start' : 'bottom-end',
      offsetPx: 8
    });
  });

  onMount(() => {
    const onOutside = (e: MouseEvent) => {
      if (open && rootEl && !rootEl.contains(e.target as Node)) open = false;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) open = false;
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  });
</script>

<div bind:this={rootEl} class="relative inline-flex">
  <div
    bind:this={triggerEl}
    class="inline-flex"
    role="presentation"
    onclick={() => (open = !open)}
    onkeydown={(e) => {
      if (e.key === 'Enter') open = !open;
    }}
  >
    {@render trigger({ open })}
  </div>

  {#if open}
    <div
      bind:this={panelEl}
      class="vexa-dropdown-in fixed z-50 overflow-hidden rounded-xl border"
      style="width: {width}; background-color: var(--bg-card); border-color: var(--border-color); box-shadow: var(--shadow-dropdown)"
    >
      {#if title}
        <div
          class="border-b px-3.5 py-2 text-[11px] font-semibold tracking-wider uppercase"
          style="border-color: var(--border-color); color: var(--text-muted)"
        >
          {title}
        </div>
      {/if}
      <div class="p-3">
        {@render children({ close })}
      </div>
    </div>
  {/if}
</div>
