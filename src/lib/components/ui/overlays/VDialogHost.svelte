<script lang="ts">
  import { dialogStore } from '#lib/stores/dialog.svelte';
  import { trapFocus } from '#lib/utils/focusTrap';
  import { portal } from '#lib/utils/portal';
  import VButton from '../primitives/VButton.svelte';
  import { AlertTriangle, Check, HelpCircle, Info, Loader2, X } from '@lucide/svelte';

  let active = $derived(dialogStore.queue[0] ?? null);
  let inputValue = $state('');
  let verifyInput = $state('');
  let panelEl = $state<HTMLElement | null>(null);

  $effect(() => {
    const entry = active;
    inputValue = entry?.defaultValue ?? '';
    verifyInput = '';
    if (!entry) return;
    const autoTimer =
      entry.timer && entry.timer > 0 ? setTimeout(() => dialogStore.cancelActive(), entry.timer) : null;
    const release = panelEl ? trapFocus(panelEl) : undefined;
    return () => {
      if (autoTimer) clearTimeout(autoTimer);
      release?.();
    };
  });

  let isConfirmDisabled = $derived.by(() => {
    if (!active || dialogStore.loading) return true;
    if (active.requireText && verifyInput.trim() !== active.requireText) return true;
    if (active.mode === 'prompt' && !inputValue.trim()) return true;
    return false;
  });

  let iconMeta = $derived.by(() => {
    const tone = active?.tone ?? 'primary';
    if (tone === 'success') {
      return { icon: Check, ringClass: 'bg-success-soft text-success ring-success/25' };
    }
    if (tone === 'danger') {
      return { icon: X, ringClass: 'bg-danger-soft text-danger ring-danger/25' };
    }
    if (tone === 'warning') {
      return { icon: AlertTriangle, ringClass: 'bg-warning-soft text-warning ring-warning/25' };
    }
    if (tone === 'info') {
      return { icon: Info, ringClass: 'bg-info-soft text-info ring-info/25' };
    }
    return { icon: HelpCircle, ringClass: 'bg-primary-soft text-primary ring-primary/25' };
  });

  const handleSubmit = () => {
    if (isConfirmDisabled) return;
    dialogStore.confirmActive(inputValue);
  };

  const handleKeydown = (e: KeyboardEvent) => {
    if (!active) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      dialogStore.cancelActive();
    }
  };
</script>

<svelte:window onkeydown={handleKeydown} />

{#if active}
  {@const IconComp = iconMeta.icon}
  <div
    use:portal
    class="vexa-backdrop-in fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[3px]"
    role="alertdialog"
    aria-modal="true"
    aria-labelledby="vexa-dialog-title-{active.id}"
    tabindex="-1"
    onclick={(e) => {
      if (e.target === e.currentTarget) dialogStore.cancelActive();
    }}
    onkeydown={(e) => {
      if (e.key === 'Escape') dialogStore.cancelActive();
    }}
  >
    <div
      bind:this={panelEl}
      tabindex="-1"
      class="vexa-modal-in bg-card border-border shadow-popover relative w-full max-w-[400px] overflow-hidden rounded-2xl border px-6 pt-7 pb-6 text-center focus:outline-none"
    >
      <button
        type="button"
        disabled={dialogStore.loading}
        class="text-muted hover:text-foreground absolute top-3.5 right-3.5 cursor-pointer rounded-lg p-1.5 transition disabled:opacity-40"
        aria-label="Close dialog"
        onclick={() => dialogStore.cancelActive()}
      >
        <X size={15} />
      </button>

      <!-- Centered SweetAlert-Style Icon Emblem -->
      <div
        class="vexa-swal-icon mx-auto flex h-16 w-16 items-center justify-center rounded-full ring-8 {iconMeta.ringClass}"
      >
        <IconComp size={30} strokeWidth={2.25} />
      </div>

      <h3
        id="vexa-dialog-title-{active.id}"
        class="text-foreground mt-5 text-lg leading-snug font-bold tracking-tight"
      >
        {active.title}
      </h3>

      {#if active.description}
        <p class="text-secondary mt-2 text-sm leading-relaxed">
          {active.description}
        </p>
      {/if}

      {#if active.mode === 'prompt'}
        <div class="mt-5 space-y-1.5 text-left">
          {#if active.inputLabel}
            <label for="vexa-dialog-prompt-{active.id}" class="text-secondary block text-xs font-medium">
              {active.inputLabel}
            </label>
          {/if}
          <input
            id="vexa-dialog-prompt-{active.id}"
            bind:value={inputValue}
            type="text"
            placeholder={active.placeholder ?? 'Type your response...'}
            class="vexa-focus-ring bg-subtle border-border text-foreground w-full rounded-lg border px-3 py-2.5 text-sm transition outline-none"
            onkeydown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSubmit();
              }
            }}
          />
        </div>
      {/if}

      {#if active.requireText}
        <div class="mt-5 space-y-2 text-left">
          <p class="text-secondary text-center text-xs">
            Type
            <code
              class="bg-subtle border-border text-foreground rounded border px-1.5 py-0.5 font-mono text-[11px] font-semibold"
            >
              {active.requireText}
            </code>
            to confirm:
          </p>
          <input
            bind:value={verifyInput}
            type="text"
            placeholder={active.requireText}
            class="vexa-focus-ring bg-subtle border-border text-foreground w-full rounded-lg border px-3 py-2 text-center font-mono text-xs transition outline-none"
            onkeydown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSubmit();
              }
            }}
          />
        </div>
      {/if}

      {#if dialogStore.error}
        <div class="bg-danger-soft text-danger border-danger/30 mt-4 rounded-lg border px-3 py-2 text-xs">
          {dialogStore.error}
        </div>
      {/if}

      <!-- Centered Action Buttons -->
      <div class="mt-6 flex items-center justify-center gap-2.5">
        {#if active.mode !== 'alert'}
          <VButton
            variant="secondary"
            size="md"
            class="min-w-[104px]"
            disabled={dialogStore.loading}
            onclick={() => dialogStore.cancelActive()}
          >
            {active.cancelText}
          </VButton>
        {/if}
        <VButton
          variant={active.tone === 'danger' ? 'danger' : 'primary'}
          size="md"
          class="min-w-[116px]"
          disabled={isConfirmDisabled}
          onclick={handleSubmit}
        >
          {#if dialogStore.loading}
            <Loader2 size={14} class="animate-spin" />
          {/if}
          {active.confirmText}
        </VButton>
      </div>
    </div>
  </div>
{/if}
