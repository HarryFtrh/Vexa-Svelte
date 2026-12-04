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

  const instanceId = `vpopover-${Math.random().toString(36).slice(2, 9)}`;
  const titleId = `${instanceId}-title`;

  const focusTrigger = () => {
    const el = triggerEl?.querySelector<HTMLElement>('button, [tabindex]:not([tabindex="-1"])');
    el?.focus();
  };

  onMount(() => {
    const onOutside = (e: MouseEvent) => {
      if (open && rootEl && !rootEl.contains(e.target as Node)) open = false;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        e.preventDefault();
        open = false;
        focusTrigger();
      }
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
    aria-expanded={open}
    aria-haspopup="dialog"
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
      role="dialog"
      aria-labelledby={title ? titleId : undefined}
      aria-label={title ? undefined : 'Popover'}
      class="vexa-dropdown-in bg-card border-border shadow-popover fixed z-50 overflow-hidden rounded-xl border"
      style="width: {width}"
    >
      {#if title}
        <div
          id={titleId}
          class="border-border text-muted border-b px-3.5 py-2 text-[11px] font-semibold tracking-wider uppercase"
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
