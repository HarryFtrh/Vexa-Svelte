<script lang="ts">
  import type { Snippet } from 'svelte';
  import { cn } from '#lib/utils/cn';

  let {
    variant = 'primary',
    solid = false,
    dot = false,
    class: className = '',
    children
  }: {
    variant?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
    solid?: boolean;
    dot?: boolean;
    class?: string;
    children: Snippet;
  } = $props();

  const SOLID_CLASSES: Record<string, string> = {
    primary: 'bg-primary text-primary-foreground',
    success: 'bg-success text-primary-foreground',
    warning: 'bg-warning text-primary-foreground',
    danger: 'bg-danger text-primary-foreground',
    info: 'bg-info text-primary-foreground'
  };

  const SOFT_CLASSES: Record<string, string> = {
    primary: 'border border-primary/24 bg-primary-soft text-primary',
    success: 'border border-success/24 bg-success-soft text-success',
    warning: 'border border-warning/24 bg-warning-soft text-warning',
    danger: 'border border-danger/24 bg-danger-soft text-danger',
    info: 'border border-info/24 bg-info-soft text-info'
  };

  let variantClass = $derived(
    variant === 'neutral'
      ? 'border border-border bg-subtle text-secondary'
      : solid
        ? (SOLID_CLASSES[variant] ?? SOLID_CLASSES.primary)
        : (SOFT_CLASSES[variant] ?? SOFT_CLASSES.primary)
  );
</script>

<span
  class={cn(
    'text-2xs inline-flex items-center gap-1 rounded-full px-2 py-0.5 leading-4 font-medium whitespace-nowrap',
    variantClass,
    className
  )}
>
  {#if dot}
    <span class="h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-85"></span>
  {/if}
  {@render children()}
</span>
