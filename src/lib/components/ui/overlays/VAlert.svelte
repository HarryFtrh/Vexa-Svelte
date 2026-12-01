<script lang="ts">
  import type { Snippet } from 'svelte';
  import { CheckCircle2, Info, AlertTriangle, XCircle, X } from '@lucide/svelte';

  let {
    variant = 'info',
    title = '',
    description = '',
    dismissible = false,
    children
  }: {
    variant?: 'info' | 'success' | 'warning' | 'danger';
    title?: string;
    description?: string;
    dismissible?: boolean;
    children?: Snippet;
  } = $props();

  let dismissed = $state(false);
</script>

{#if !dismissed}
  <div
    role="alert"
    class="flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs"
    style="background-color: var(--{variant}-soft); border-color: color-mix(in srgb, var(--{variant}) 28%, transparent); color: var(--{variant})"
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
