<script lang="ts">
  import type { Snippet } from 'svelte';
  import { Check, Loader2, X } from '@lucide/svelte';
  import { cn } from '#lib/utils/cn';

  let {
    variant = 'primary',
    size = 'sm',
    type = 'button',
    loading = false,
    state = 'idle',
    stateLabel = '',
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
    state?: 'idle' | 'loading' | 'success' | 'error';
    stateLabel?: string;
    disabled?: boolean;
    block?: boolean;
    class?: string;
    onclick?: (e: MouseEvent) => void;
    children: Snippet;
  } = $props();

  let isLoading = $derived(loading || state === 'loading');

  let sizeClass = $derived(
    size === 'xs'
      ? 'h-7 px-2.5 text-2xs gap-1'
      : size === 'md'
        ? 'h-9 px-4 text-xs gap-1.5'
        : size === 'lg'
          ? 'h-11 px-5 text-sm gap-2'
          : 'h-8 px-3.5 text-xs gap-1.5'
  );

  let radiusClass = $derived(size === 'lg' ? 'rounded-xl' : 'rounded-lg');

  let variantClass = $derived(
    state === 'success'
      ? 'border border-success/30 bg-success-soft text-success'
      : state === 'error'
        ? 'border border-danger/30 bg-danger-soft text-danger'
        : variant === 'primary'
          ? 'vexa-btn-primary'
          : variant === 'secondary'
            ? 'border border-border/90 bg-card text-foreground shadow-subtle hover:bg-subtle hover:border-border-strong'
            : variant === 'danger'
              ? 'border border-danger/28 bg-danger-soft text-danger hover:opacity-85'
              : 'text-secondary hover:bg-subtle hover:text-foreground'
  );
</script>

<button
  {type}
  disabled={disabled || isLoading}
  class={cn(
    'vexa-btn-press vexa-focus-ring inline-flex cursor-pointer items-center justify-center font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-50',
    radiusClass,
    sizeClass,
    variantClass,
    block && 'w-full',
    className
  )}
  {onclick}
>
  {#if isLoading}
    <Loader2 size={13} class="animate-spin" />
  {:else if state === 'success'}
    <Check size={13} strokeWidth={2.5} />
  {:else if state === 'error'}
    <X size={13} strokeWidth={2.5} />
  {/if}
  {#if state !== 'idle' && stateLabel}
    {stateLabel}
  {:else}
    {@render children()}
  {/if}
</button>
