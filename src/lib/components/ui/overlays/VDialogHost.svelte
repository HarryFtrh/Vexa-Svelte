<script lang="ts">
  import { dialogStore } from '#lib/stores/dialog.svelte';
  import VButton from '../primitives/VButton.svelte';
  import { AlertTriangle, CheckCircle2, HelpCircle, Info, Loader2, ShieldAlert, X } from '@lucide/svelte';

  let active = $derived(dialogStore.queue[0] ?? null);
  let inputValue = $state('');
  let verifyInput = $state('');

  $effect(() => {
    const entry = active;
    inputValue = entry?.defaultValue ?? '';
    verifyInput = '';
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
      return { icon: CheckCircle2, bg: 'var(--success-soft)', color: 'var(--success)' };
    }
    if (tone === 'danger') {
      return { icon: ShieldAlert, bg: 'var(--danger-soft)', color: 'var(--danger)' };
    }
    if (tone === 'warning') {
      return { icon: AlertTriangle, bg: 'var(--warning-soft)', color: 'var(--warning)' };
    }
    if (tone === 'info') {
      return { icon: Info, bg: 'var(--info-soft)', color: 'var(--info)' };
    }
    return { icon: HelpCircle, bg: 'var(--primary-soft)', color: 'var(--primary)' };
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
      class="vexa-modal-in w-full max-w-md overflow-hidden rounded-xl border"
      style="background-color: var(--bg-card); border-color: var(--border-color); box-shadow: var(--shadow-dropdown)"
    >
      <div class="h-[2px] w-full" style="background-color: {iconMeta.color}"></div>

      <div class="p-5">
        <div class="flex items-start gap-3.5">
          <div
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
            style="background-color: {iconMeta.bg}; color: {iconMeta.color}"
          >
            <IconComp size={20} strokeWidth={1.9} />
          </div>

          <div class="min-w-0 flex-1 pt-0.5">
            <div class="flex items-start justify-between gap-2">
              <h3
                id="vexa-dialog-title-{active.id}"
                class="text-[15px] leading-snug font-semibold tracking-tight"
                style="color: var(--text-primary)"
              >
                {active.title}
              </h3>
              <button
                type="button"
                disabled={dialogStore.loading}
                class="cursor-pointer rounded-md p-1 transition hover:opacity-75 disabled:opacity-40"
                style="color: var(--text-muted)"
                aria-label="Close dialog"
                onclick={() => dialogStore.cancelActive()}
              >
                <X size={15} />
              </button>
            </div>
            {#if active.description}
              <p class="mt-1.5 text-xs leading-relaxed" style="color: var(--text-secondary)">
                {active.description}
              </p>
            {/if}
          </div>
        </div>

        {#if active.mode === 'prompt'}
          <div class="mt-4 space-y-1.5">
            {#if active.inputLabel}
              <label
                for="vexa-dialog-prompt-{active.id}"
                class="block text-xs font-medium"
                style="color: var(--text-secondary)"
              >
                {active.inputLabel}
              </label>
            {/if}
            <input
              id="vexa-dialog-prompt-{active.id}"
              bind:value={inputValue}
              type="text"
              placeholder={active.placeholder ?? 'Type your response...'}
              class="vexa-focus-ring w-full rounded-lg border px-3 py-2 text-xs transition outline-none"
              style="background-color: var(--bg-subtle); border-color: var(--border-color); color: var(--text-primary)"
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
            <p class="text-xs" style="color: var(--text-secondary)">
              Type
              <code
                class="rounded border px-1.5 py-0.5 font-mono text-[11px] font-semibold"
                style="background-color: var(--bg-subtle); border-color: var(--border-color); color: var(--text-primary)"
              >
                {active.requireText}
              </code>
              to confirm this action:
            </p>
            <input
              bind:value={verifyInput}
              type="text"
              placeholder={active.requireText}
              class="vexa-focus-ring w-full rounded-lg border px-3 py-2 font-mono text-xs transition outline-none"
              style="background-color: var(--bg-subtle); border-color: var(--border-color); color: var(--text-primary)"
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
          <div
            class="mt-3.5 rounded-lg border px-3 py-2 text-xs"
            style="background-color: var(--danger-soft); border-color: color-mix(in srgb, var(--danger) 30%, transparent); color: var(--danger)"
          >
            {dialogStore.error}
          </div>
        {/if}
      </div>

      <div
        class="flex items-center justify-end gap-2 border-t px-5 py-3"
        style="background-color: var(--bg-subtle); border-color: var(--border-color)"
      >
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
