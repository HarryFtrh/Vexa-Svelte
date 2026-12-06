<script lang="ts">
  import { dialogStore } from '#lib/stores/dialog.svelte';
  import { trapFocus } from '#lib/utils/focusTrap';
  import VButton from '../primitives/VButton.svelte';
  import { AlertTriangle, CheckCircle2, HelpCircle, Info, Loader2, ShieldAlert, X } from '@lucide/svelte';

  let active = $derived(dialogStore.queue[0] ?? null);
  let inputValue = $state('');
  let verifyInput = $state('');
  let panelEl = $state<HTMLElement | null>(null);

  $effect(() => {
    const entry = active;
    inputValue = entry?.defaultValue ?? '';
    verifyInput = '';
    if (!entry || !panelEl) return;
    return trapFocus(panelEl);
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
      return { icon: CheckCircle2, barClass: 'bg-success', badgeClass: 'bg-success-soft text-success' };
    }
    if (tone === 'danger') {
      return { icon: ShieldAlert, barClass: 'bg-danger', badgeClass: 'bg-danger-soft text-danger' };
    }
    if (tone === 'warning') {
      return { icon: AlertTriangle, barClass: 'bg-warning', badgeClass: 'bg-warning-soft text-warning' };
    }
    if (tone === 'info') {
      return { icon: Info, barClass: 'bg-info', badgeClass: 'bg-info-soft text-info' };
    }
    return { icon: HelpCircle, barClass: 'bg-primary', badgeClass: 'bg-primary-soft text-primary' };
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
    class="vexa-backdrop-in fixed inset-0 z-[70] flex items-center justify-center bg-black/45 p-4 backdrop-blur-[3px]"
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
      class="vexa-modal-in bg-card border-border shadow-popover w-full max-w-md overflow-hidden rounded-xl border focus:outline-none"
    >
      <div class="h-[2px] w-full {iconMeta.barClass}"></div>

      <div class="p-5">
        <div class="flex items-start gap-3.5">
          <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg {iconMeta.badgeClass}">
            <IconComp size={20} strokeWidth={1.9} />
          </div>

          <div class="min-w-0 flex-1 pt-0.5">
            <div class="flex items-start justify-between gap-2">
              <h3
                id="vexa-dialog-title-{active.id}"
                class="text-foreground text-[15px] leading-snug font-semibold tracking-tight"
              >
                {active.title}
              </h3>
              <button
                type="button"
                disabled={dialogStore.loading}
                class="text-muted cursor-pointer rounded-md p-1 transition hover:opacity-75 disabled:opacity-40"
                aria-label="Close dialog"
                onclick={() => dialogStore.cancelActive()}
              >
                <X size={15} />
              </button>
            </div>
            {#if active.description}
              <p class="text-secondary mt-1.5 text-xs leading-relaxed">
                {active.description}
              </p>
            {/if}
          </div>
        </div>

        {#if active.mode === 'prompt'}
          <div class="mt-4 space-y-1.5">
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
              class="vexa-focus-ring bg-subtle border-border text-foreground w-full rounded-lg border px-3 py-2 text-xs transition outline-none"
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
          <div class="mt-4 space-y-1.5">
            <p class="text-secondary text-xs">
              Type
              <code
                class="bg-subtle border-border text-foreground rounded border px-1.5 py-0.5 font-mono text-[11px] font-semibold"
              >
                {active.requireText}
              </code>
              to confirm this action:
            </p>
            <input
              bind:value={verifyInput}
              type="text"
              placeholder={active.requireText}
              class="vexa-focus-ring bg-subtle border-border text-foreground w-full rounded-lg border px-3 py-2 font-mono text-xs transition outline-none"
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
          <div class="bg-danger-soft text-danger border-danger/30 mt-3.5 rounded-lg border px-3 py-2 text-xs">
            {dialogStore.error}
          </div>
        {/if}
      </div>

      <div class="bg-subtle border-border flex items-center justify-end gap-2 border-t px-5 py-3">
        {#if active.mode !== 'alert'}
          <VButton
            variant="secondary"
            size="sm"
            disabled={dialogStore.loading}
            onclick={() => dialogStore.cancelActive()}
          >
            {active.cancelText}
          </VButton>
        {/if}
        <VButton
          variant={active.tone === 'danger' ? 'danger' : 'primary'}
          size="sm"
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
