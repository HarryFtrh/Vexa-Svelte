<script lang="ts">
  import type { Snippet } from 'svelte';
  import { attachFloating } from '#lib/utils/floating';

  let {
    text,
    side = 'top',
    disabled = false,
    children
  }: {
    text: string;
    side?: 'top' | 'bottom' | 'left' | 'right';
    disabled?: boolean;
    children: Snippet;
  } = $props();

  let visible = $state(false);
  let anchorEl = $state<HTMLElement | null>(null);
  let tipEl = $state<HTMLElement | null>(null);

  $effect(() => {
    if (!visible || disabled || !text || !anchorEl || !tipEl) return;
    return attachFloating(anchorEl, tipEl, { placement: side, offsetPx: 7 });
  });
</script>

<span
  bind:this={anchorEl}
  class="relative inline-flex"
  role="presentation"
  onmouseenter={() => (visible = true)}
  onmouseleave={() => (visible = false)}
  onfocusin={() => (visible = true)}
  onfocusout={() => (visible = false)}
>
  {@render children()}
  {#if visible && !disabled && text}
    <span
      bind:this={tipEl}
      role="tooltip"
      class="vexa-dropdown-in pointer-events-none fixed z-50 rounded-md px-2.5 py-1 text-[11px] font-medium whitespace-nowrap shadow-lg"
      style="background-color: var(--text-primary); color: var(--bg-card)"
    >
      {text}
    </span>
  {/if}
</span>
