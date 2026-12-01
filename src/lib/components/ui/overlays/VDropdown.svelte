<script lang="ts">
  import type { Snippet } from 'svelte';
  import { MoreHorizontal } from '@lucide/svelte';
  import { attachFloating } from '#lib/utils/floating';

  export interface VDropdownItem {
    label: string;
    description?: string;
    danger?: boolean;
    divider?: boolean;
    disabled?: boolean;
    onClick?: () => void;
  }

  let {
    items,
    align = 'right',
    label = '',
    trigger
  }: {
    items: VDropdownItem[];
    align?: 'left' | 'right';
    label?: string;
    trigger?: Snippet<[boolean]>;
  } = $props();

  let open = $state(false);
  let rootEl = $state<HTMLElement | null>(null);
  let triggerEl = $state<HTMLElement | null>(null);
  let menuEl = $state<HTMLElement | null>(null);

  $effect(() => {
    if (!open || !triggerEl || !menuEl) return;
    return attachFloating(triggerEl, menuEl, {
      placement: align === 'right' ? 'bottom-end' : 'bottom-start',
      offsetPx: 6
    });
  });

  $effect(() => {
    const onOutside = (e: MouseEvent) => {
      if (rootEl && !rootEl.contains(e.target as Node)) open = false;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') open = false;
    };
    window.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  });

  const triggerItem = (item: VDropdownItem) => {
    if (item.disabled) return;
    open = false;
    item.onClick?.();
  };
</script>

<div bind:this={rootEl} class="relative inline-block">
  <div bind:this={triggerEl} class="inline-block">
    {#if trigger}
      <div
        role="button"
        tabindex="0"
        onclick={() => (open = !open)}
        onkeydown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            open = !open;
          }
        }}
      >
        {@render trigger(open)}
      </div>
    {:else}
      <button
        type="button"
        class="vexa-table-row inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold"
        style="border-color: var(--border-color); background-color: var(--bg-card)"
        aria-expanded={open}
        aria-haspopup="menu"
        onclick={() => (open = !open)}
      >
        {#if label}<span>{label}</span>{/if}
        <MoreHorizontal size={14} />
      </button>
    {/if}
  </div>

  {#if open}
    <div
      bind:this={menuEl}
      role="menu"
      class="vexa-dropdown-in fixed z-50 min-w-[190px] overflow-hidden rounded-lg p-1"
      style="background-color: var(--bg-card); box-shadow: var(--shadow-dropdown)"
    >
      {#each items as item, idx (`${item.label}-${idx}`)}
        {#if item.divider}
          <div class="my-1 border-t" style="border-color: var(--border-color)"></div>
        {/if}
        <button
          type="button"
          role="menuitem"
          disabled={item.disabled}
          class="vexa-table-row flex w-full cursor-pointer flex-col rounded-md px-2.5 py-1.5 text-left text-xs transition disabled:cursor-not-allowed disabled:opacity-45"
          style={item.danger ? 'color: var(--danger);' : 'color: var(--text-primary);'}
          onclick={() => triggerItem(item)}
        >
          <span class="font-medium">{item.label}</span>
          {#if item.description}
            <span class="text-[11px]" style="color: var(--text-muted)">{item.description}</span>
          {/if}
        </button>
      {/each}
    </div>
  {/if}
</div>
