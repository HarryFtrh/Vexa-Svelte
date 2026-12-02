<script lang="ts">
  import type { Snippet } from 'svelte';
  import { CheckCircle2, Info, AlertTriangle, XCircle, X } from '@lucide/svelte';
  import { cn } from '#lib/utils/cn';

  let {
    variant = 'info',
    title = '',
    description = '',
    dismissible = false,
    class: className = '',
    children
  }: {
    variant?: 'info' | 'success' | 'warning' | 'danger';
    title?: string;
    description?: string;
    dismissible?: boolean;
    class?: string;
    children?: Snippet;
  } = $props();

  const VARIANT_CLASSES: Record<'info' | 'success' | 'warning' | 'danger', string> = {
    info: 'border-info/28 bg-info-soft text-info',
    success: 'border-success/28 bg-success-soft text-success',
    warning: 'border-warning/28 bg-warning-soft text-warning',
    danger: 'border-danger/28 bg-danger-soft text-danger'
  };

  let dismissed = $state(false);
</script>

{#if !dismissed}
  <div
    role="alert"
    class={cn(
      'flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs',
      VARIANT_CLASSES[variant],
      className
    )}
  >
    <span class="mt-0.5 shrink-0">
      {#if variant === 'success'}
        <CheckCircle2 size={15} />
      {:else if variant === 'warning'}
        <AlertTriangle size={15} />
      {:else if variant === 'danger'}
        <XCircle size={15} />
      {:else}
        <Info size={15} />
      {/if}
    </span>
    <div class="min-w-0 flex-1">
      {#if title}
        <p class="font-semibold">{title}</p>
      {/if}
      {#if description}
        <p class="opacity-90 {title ? 'mt-0.5' : ''}">{description}</p>
      {/if}
      {#if children}
        {@render children()}
      {/if}
    </div>
    {#if dismissible}
      <button
        type="button"
        aria-label="Dismiss alert"
        class="cursor-pointer rounded p-0.5 opacity-75 transition hover:opacity-100"
        onclick={() => (dismissed = true)}
      >
        <X size={13} />
      </button>
    {/if}
  </div>
{/if}
