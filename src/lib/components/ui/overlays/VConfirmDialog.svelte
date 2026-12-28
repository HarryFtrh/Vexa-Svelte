<script lang="ts">
  import VButton from '#lib/components/ui/primitives/VButton.svelte';
  import { trapFocus } from '#lib/utils/focusTrap';
  import { portal } from '#lib/utils/portal';
  import { AlertTriangle, HelpCircle, X } from '@lucide/svelte';

  let {
    open = $bindable(false),
    title,
    description = '',
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    variant = 'danger',
    loading = false,
    onConfirm
  }: {
    open: boolean;
    title: string;
    description?: string;
    confirmText?: string;
    cancelText?: string;
    variant?: 'danger' | 'primary';
    loading?: boolean;
    onConfirm: () => void;
  } = $props();

  const uid = $props.id();
  const titleId = `confirm-title-${uid}`;
  const descId = `confirm-desc-${uid}`;
  let panelEl = $state<HTMLElement | null>(null);

  const close = () => {
    if (loading) return;
    open = false;
  };

  $effect(() => {
    if (!open || !panelEl) return;
    return trapFocus(panelEl);
  });

  const handleKeydown = (e: KeyboardEvent) => {
    if (open && e.key === 'Escape') {
      e.preventDefault();
      close();
    }
  };
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
  <div
    {@attach portal()}
    role="alertdialog"
    aria-modal="true"
    aria-labelledby={titleId}
    aria-describedby={description ? descId : undefined}
    tabindex="-1"
    class="vexa-backdrop-in fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[3px]"
    onclick={(e) => e.target === e.currentTarget && close()}
    onkeydown={(e) => e.key === 'Escape' && close()}
  >
    <div
      bind:this={panelEl}
      tabindex="-1"
      class="vexa-modal-in bg-card border-border shadow-popover relative w-full max-w-[400px] overflow-hidden rounded-2xl border px-6 pt-7 pb-6 text-center focus:outline-none"
    >
      <button
        type="button"
        disabled={loading}
        aria-label="Close dialog"
        class="text-muted hover:text-foreground absolute top-3.5 right-3.5 cursor-pointer rounded-lg p-1.5 transition disabled:opacity-40"
        onclick={close}
      >
        <X size={15} />
      </button>

      <div
        class="vexa-swal-icon mx-auto flex h-16 w-16 items-center justify-center rounded-full ring-8 {variant ===
        'danger'
          ? 'bg-danger-soft text-danger ring-danger/25'
          : 'bg-primary-soft text-primary ring-primary/25'}"
      >
        {#if variant === 'danger'}
          <AlertTriangle size={30} strokeWidth={2.25} />
        {:else}
          <HelpCircle size={30} strokeWidth={2.25} />
        {/if}
      </div>

      <h3 id={titleId} class="text-foreground mt-5 text-lg leading-snug font-bold tracking-tight">
        {title}
      </h3>

      {#if description}
        <p id={descId} class="text-secondary mt-2 text-sm leading-relaxed">
          {description}
        </p>
      {/if}

      <div class="mt-6 flex items-center justify-center gap-2.5">
        <VButton variant="secondary" size="md" class="min-w-[104px]" disabled={loading} onclick={close}>
          {cancelText}
        </VButton>
        <VButton {variant} size="md" class="min-w-[116px]" {loading} onclick={onConfirm}>
          {confirmText}
        </VButton>
      </div>
    </div>
  </div>
{/if}
