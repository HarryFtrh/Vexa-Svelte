<script lang="ts">
  import type { Snippet } from 'svelte';

  let {
    variant = 'primary',
    solid = false,
    dot = false,
    children
  }: {
    variant?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
    solid?: boolean;
    dot?: boolean;
    children: Snippet;
  } = $props();

  let style = $derived(
    variant === 'neutral'
      ? 'background-color: var(--bg-subtle); color: var(--text-secondary); border: 1px solid var(--border-color);'
      : solid
        ? `background-color: var(--${variant}); color: var(--primary-foreground);`
        : `background-color: var(--${variant}-soft); color: var(--${variant}); border: 1px solid color-mix(in srgb, var(--${variant}) 24%, transparent);`
  );
</script>

<span
  class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] leading-4 font-medium whitespace-nowrap"
  {style}
>
  {#if dot}
    <span class="h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-85"></span>
  {/if}
  {@render children()}
</span>
