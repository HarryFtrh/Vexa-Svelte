<script lang="ts">
  import type { Snippet } from 'svelte';
  import { Loader2 } from '@lucide/svelte';

  let {
    variant = 'primary',
    size = 'sm',
    type = 'button',
    loading = false,
    disabled = false,
    block = false,
    class: className = '',
    onclick,
    children
  }: {
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
    size?: 'xs' | 'sm' | 'md' | 'lg';
    type?: 'button' | 'submit' | 'reset';
    loading?: boolean;
    disabled?: boolean;
    block?: boolean;
    class?: string;
    onclick?: (e: MouseEvent) => void;
    children: Snippet;
  } = $props();

  let sizeClass = $derived(
    size === 'xs'
      ? 'px-2.5 py-1 text-[11px] gap-1'
      : size === 'md'
        ? 'px-4 py-2 text-xs gap-1.5'
        : size === 'lg'
          ? 'px-4 py-2.5 text-sm gap-2'
          : 'px-3.5 py-1.5 text-xs gap-1.5'
  );

  let variantClass = $derived(
    variant === 'primary'
      ? 'vexa-btn-primary'
      : variant === 'secondary'
        ? 'vexa-table-row border'
        : variant === 'danger'
          ? 'border hover:opacity-85'
          : 'vexa-table-row'
  );

  let variantStyle = $derived(
    variant === 'secondary'
      ? 'border-color: var(--border-color); background-color: var(--bg-card); color: var(--text-primary); box-shadow: var(--shadow-xs);'
      : variant === 'danger'
        ? 'border-color: color-mix(in srgb, var(--danger) 28%, transparent); background-color: var(--danger-soft); color: var(--danger);'
        : variant === 'ghost'
          ? 'color: var(--text-secondary);'
          : ''
  );
</script>

<button
  {type}
  disabled={disabled || loading}
  class="vexa-btn-press vexa-focus-ring inline-flex cursor-pointer items-center justify-center rounded-md font-semibold disabled:cursor-not-allowed disabled:opacity-50 {sizeClass} {variantClass} {block
    ? 'w-full'
    : ''} {className}"
  style={variantStyle}
  {onclick}
>
  {#if loading}
    <Loader2 size={13} class="animate-spin" />
  {/if}
  {@render children()}
</button>
