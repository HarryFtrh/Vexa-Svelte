<script lang="ts">
  import autoAnimate from '@formkit/auto-animate';
  import { toastStore, type ToastVariant } from '#lib/stores/toast.svelte';
  import { CheckCircle2, Info, AlertTriangle, XCircle, Bell, X } from '@lucide/svelte';

  const colorOf = (v: ToastVariant) => {
    if (v === 'success') return 'var(--success)';
    if (v === 'info') return 'var(--info)';
    if (v === 'warning') return 'var(--warning)';
    if (v === 'error') return 'var(--danger)';
    return 'var(--text-primary)';
  };
</script>

<div
  use:autoAnimate={{ duration: 180 }}
  class="pointer-events-none fixed right-4 bottom-4 left-4 z-[100] flex flex-col gap-2 sm:right-5 sm:bottom-5 sm:left-auto sm:w-[340px]"
>
  {#each toastStore.items as item (item.id)}
    <div
      role="status"
      aria-live="polite"
      class="vexa-toast-in pointer-events-auto flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs"
      style="background-color: var(--bg-card); color: var(--text-primary); border-color: var(--border-color); box-shadow: 0 8px 24px -4px rgba(0, 0, 0, 0.22)"
    >
      <span class="mt-0.5 shrink-0" style="color: {colorOf(item.variant)}">
        {#if item.variant === 'success'}
          <CheckCircle2 size={16} strokeWidth={2} />
        {:else if item.variant === 'info'}
          <Info size={16} strokeWidth={2} />
        {:else if item.variant === 'warning'}
          <AlertTriangle size={16} strokeWidth={2} />
        {:else if item.variant === 'error'}
          <XCircle size={16} strokeWidth={2} />
        {:else}
          <Bell size={16} strokeWidth={2} />
        {/if}
      </span>

      <div class="min-w-0 flex-1">
        <p class="text-[13px] leading-snug font-medium">{item.title}</p>
        {#if item.description}
          <p class="mt-0.5 text-[12px] leading-relaxed" style="color: var(--text-secondary)">
            {item.description}
          </p>
        {/if}
        {#if item.action}
          <button
            type="button"
            class="mt-2 inline-flex cursor-pointer rounded-md border px-2 py-0.5 text-[11px] font-medium transition hover:opacity-80"
            style="border-color: var(--border-color); background-color: var(--bg-subtle)"
            onclick={() => {
              item.action?.onClick();
              toastStore.dismiss(item.id);
            }}
          >
            {item.action.label}
          </button>
        {/if}
      </div>

      <button
        type="button"
        aria-label="Dismiss"
        class="-mr-1 shrink-0 cursor-pointer rounded-md p-1 opacity-50 transition hover:opacity-100"
        style="color: var(--text-secondary)"
        onclick={() => toastStore.dismiss(item.id)}
      >
        <X size={14} />
      </button>
    </div>
  {/each}
</div>
