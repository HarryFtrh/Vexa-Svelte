<script lang="ts">
  import { Minus, Plus } from '@lucide/svelte';

  let {
    value = $bindable(0),
    label = '',
    min = 0,
    max = Number.MAX_SAFE_INTEGER,
    step = 1,
    prefix = '',
    suffix = '',
    disabled = false
  }: {
    value?: number;
    label?: string;
    min?: number;
    max?: number;
    step?: number;
    prefix?: string;
    suffix?: string;
    disabled?: boolean;
  } = $props();

  const clamp = (n: number) => Math.min(max, Math.max(min, n));

  const dec = () => {
    if (disabled) return;
    value = clamp(Number((value - step).toFixed(4)));
  };

  const inc = () => {
    if (disabled) return;
    value = clamp(Number((value + step).toFixed(4)));
  };
</script>

<div class="space-y-1.5">
  {#if label}
    <span class="block text-xs font-medium" style="color: var(--text-secondary)">{label}</span>
  {/if}
  <div
    class="flex items-center overflow-hidden rounded-lg border"
    style="border-color: var(--border-color); background-color: var(--bg-card)"
  >
    <button
      type="button"
      disabled={disabled || value <= min}
      class="flex h-9 w-8 shrink-0 cursor-pointer items-center justify-center border-r transition hover:opacity-75 disabled:cursor-not-allowed disabled:opacity-35"
      style="border-color: var(--border-color); color: var(--text-secondary)"
      aria-label="Decrease"
      onclick={dec}
    >
      <Minus size={13} />
    </button>
    <div class="flex flex-1 items-center gap-1 px-2.5">
      {#if prefix}
        <span class="font-mono text-xs" style="color: var(--text-muted)">{prefix}</span>
      {/if}
      <input
        type="number"
        bind:value
        {min}
        {max}
        {step}
        {disabled}
        class="font-mono-num w-full bg-transparent text-center text-xs font-semibold outline-none"
        style="color: var(--text-primary)"
      />
      {#if suffix}
        <span class="font-mono text-xs" style="color: var(--text-muted)">{suffix}</span>
      {/if}
    </div>
    <button
      type="button"
      disabled={disabled || value >= max}
      class="flex h-9 w-8 shrink-0 cursor-pointer items-center justify-center border-l transition hover:opacity-75 disabled:cursor-not-allowed disabled:opacity-35"
      style="border-color: var(--border-color); color: var(--text-secondary)"
      aria-label="Increase"
      onclick={inc}
    >
      <Plus size={13} />
    </button>
  </div>
</div>
