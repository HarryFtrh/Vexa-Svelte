<script lang="ts">
  import { Check, Copy } from '@lucide/svelte';

  let {
    value,
    label = '',
    copiedLabel = 'Copied',
    size = 'xs',
    variant = 'secondary',
    oncopied
  }: {
    value: string;
    label?: string;
    copiedLabel?: string;
    size?: 'xs' | 'sm';
    variant?: 'secondary' | 'ghost';
    oncopied?: (value: string) => void;
  } = $props();

  let copied = $state(false);
  let timer: ReturnType<typeof setTimeout> | null = null;

  const copy = async () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(value);
    }
    copied = true;
    oncopied?.(value);
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      copied = false;
    }, 1800);
  };
</script>

<button
  type="button"
  class="vexa-btn-press vexa-focus-ring vexa-table-row inline-flex cursor-pointer items-center gap-1.5 rounded-md font-semibold {size ===
  'xs'
    ? 'px-2 py-1 text-[11px]'
    : 'px-3 py-1.5 text-xs'} {variant === 'secondary' ? 'border' : ''}"
  style={variant === 'secondary'
    ? `border-color: ${copied ? 'color-mix(in srgb, var(--success) 45%, var(--border-color))' : 'var(--border-color)'}; background-color: var(--bg-card); color: ${copied ? 'var(--success)' : 'var(--text-primary)'}; box-shadow: var(--shadow-xs);`
    : `color: ${copied ? 'var(--success)' : 'var(--text-secondary)'};`}
  title={copied ? copiedLabel : label || 'Copy to clipboard'}
  onclick={copy}
>
  {#if copied}
    <Check size={size === 'xs' ? 12 : 13} />
  {:else}
    <Copy size={size === 'xs' ? 12 : 13} />
  {/if}
  {#if label || copied}
    <span>{copied ? copiedLabel : label}</span>
  {/if}
</button>
