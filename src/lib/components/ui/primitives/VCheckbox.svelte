<script lang="ts">
  import { Check } from '@lucide/svelte';

  let {
    checked = $bindable(false),
    label = '',
    description = '',
    disabled = false,
    onchange
  }: {
    checked: boolean;
    label?: string;
    description?: string;
    disabled?: boolean;
    onchange?: (checked: boolean) => void;
  } = $props();

  const toggle = () => {
    if (disabled) return;
    checked = !checked;
    onchange?.(checked);
  };
</script>

<label
  class="inline-flex items-start gap-2.5 select-none {disabled
    ? 'cursor-not-allowed opacity-50'
    : 'cursor-pointer'}"
>
  <button
    type="button"
    role="checkbox"
    aria-checked={checked}
    {disabled}
    class="vexa-btn-press vexa-focus-ring mt-0.5 flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-[5px] border disabled:cursor-not-allowed"
    style={checked
      ? 'background-color: var(--primary); border-color: var(--primary); color: var(--primary-foreground); box-shadow: var(--shadow-xs);'
      : 'background-color: var(--bg-input); border-color: var(--border-strong); box-shadow: var(--shadow-xs);'}
    onclick={toggle}
  >
    {#if checked}
      <Check size={11} strokeWidth={2.75} />
    {/if}
  </button>
  {#if label || description}
    <span class="min-w-0 leading-tight">
      {#if label}
        <span class="block text-xs font-medium" style="color: var(--text-primary)">{label}</span>
      {/if}
      {#if description}
        <span class="mt-0.5 block text-[11px]" style="color: var(--text-muted)">{description}</span>
      {/if}
    </span>
  {/if}
</label>
