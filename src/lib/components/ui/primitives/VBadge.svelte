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
    primary: 'bg-primary-soft text-primary',
    success: 'bg-success-soft text-success',
    warning: 'bg-warning-soft text-warning',
    danger: 'bg-danger-soft text-danger',
    info: 'bg-info-soft text-info'
  };

  let variantClass = $derived(
    variant === 'neutral'
      ? 'bg-subtle text-secondary'
      : solid
        ? (SOLID_CLASSES[variant] ?? SOLID_CLASSES.primary)
        : (SOFT_CLASSES[variant] ?? SOFT_CLASSES.primary)
  );
</script>

<span
  class={cn(
    'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] leading-4 font-medium whitespace-nowrap',
    variantClass,
    className
  )}
>
  {#if dot}
    <span class="h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-85"></span>
  {/if}
  {@render children()}
</span>
