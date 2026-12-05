<script lang="ts">
  import type { Snippet } from 'svelte';
  import { Loader2 } from '@lucide/svelte';
  import { cn } from '#lib/utils/cn';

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
      ? 'px-2.5 py-1 text-2xs gap-1'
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
        ? 'vexa-table-row border border-border bg-card text-foreground shadow-subtle'
        : variant === 'danger'
          ? 'border border-danger/28 bg-danger-soft text-danger hover:opacity-85'
          : 'vexa-table-row text-secondary'
  );
</script>

<button
  {type}
  disabled={disabled || loading}
  class={cn(
    'vexa-btn-press vexa-focus-ring inline-flex cursor-pointer items-center justify-center rounded-md font-semibold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50',
    sizeClass,
    variantClass,
    block && 'w-full',
    className
  )}
  {onclick}
>
  {#if loading}
    <Loader2 size={13} class="animate-spin" />
  {/if}
  {@render children()}
</button>
