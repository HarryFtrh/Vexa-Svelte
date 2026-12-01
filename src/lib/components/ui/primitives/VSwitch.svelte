<script lang="ts">
  let {
    checked = $bindable(false),
    label = '',
    ariaLabel = 'Toggle switch',
    disabled = false,
    onchange
  }: {
    checked: boolean;
    label?: string;
    ariaLabel?: string;
    disabled?: boolean;
    onchange?: (checked: boolean) => void;
  } = $props();
</script>

<button
  type="button"
  role="switch"
  aria-checked={checked}
  aria-label={label || ariaLabel}
  {disabled}
  class="vexa-focus-ring inline-flex cursor-pointer items-center gap-2 rounded-full disabled:cursor-not-allowed disabled:opacity-50"
  onclick={() => {
    checked = !checked;
    onchange?.(checked);
  }}
>
  <span
    class="relative inline-flex h-5 w-9 shrink-0 rounded-full p-0.5 transition-all duration-200"
    style={checked
      ? 'background: var(--primary-gradient); box-shadow: var(--shadow-primary);'
      : 'background-color: var(--border-strong); box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.14);'}
  >
    <span
      class="h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 [transition-timing-function:cubic-bezier(0.34,1.56,0.64,1)] {checked
        ? 'translate-x-4'
        : 'translate-x-0'}"
    ></span>
  </span>
  {#if label}
    <span class="text-xs font-medium" style="color: var(--text-primary)">{label}</span>
  {/if}
</button>
