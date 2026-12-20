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
    error = '',
    required = false,
    disabled = false,
    floating = true,
    id = ''
  }: {
    value?: number;
    label?: string;
    min?: number;
    max?: number;
    step?: number;
    prefix?: string;
    suffix?: string;
    error?: string;
    required?: boolean;
    disabled?: boolean;
    floating?: boolean;
    id?: string;
  } = $props();

  const fallbackId = $props.id();
  let inputId = $derived(id || fallbackId);
  let focused = $state(false);
  let useFloating = $derived(floating && Boolean(label));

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
  {#if !useFloating && label}
    <label for={inputId} class="text-secondary block text-xs font-medium">
      {label}
      {#if required}<span class="text-danger">*</span>{/if}
    </label>
  {/if}
  <div class="relative">
    <div
      class="bg-card flex items-center overflow-hidden rounded-lg border transition-colors {error
        ? 'border-danger ring-danger-soft ring-3'
        : focused
          ? 'border-primary ring-primary/30 ring-3'
          : 'border-border'}"
    >
      <button
        type="button"
        disabled={disabled || value <= min}
        class="border-border text-secondary flex w-8 shrink-0 cursor-pointer items-center justify-center self-stretch border-r transition hover:opacity-75 disabled:cursor-not-allowed disabled:opacity-35"
        aria-label="Decrease"
        onclick={dec}
      >
        <Minus size={13} />
      </button>
      <div class="flex flex-1 items-center gap-1 px-2.5">
        {#if prefix}
          <span class="text-muted font-mono text-xs">{prefix}</span>
        {/if}
        <input
          id={inputId}
          type="number"
          bind:value
          {min}
          {max}
          {step}
          {required}
          {disabled}
          onfocus={() => (focused = true)}
          onblur={() => (focused = false)}
          class="font-mono-num text-foreground w-full bg-transparent text-center text-xs font-semibold outline-none {useFloating
            ? 'py-2.5'
            : 'py-2'}"
        />
        {#if suffix}
          <span class="text-muted font-mono text-xs">{suffix}</span>
        {/if}
      </div>
      <button
        type="button"
        disabled={disabled || value >= max}
        class="border-border text-secondary flex w-8 shrink-0 cursor-pointer items-center justify-center self-stretch border-l transition hover:opacity-75 disabled:cursor-not-allowed disabled:opacity-35"
        aria-label="Increase"
        onclick={inc}
      >
        <Plus size={13} />
      </button>
    </div>
    {#if useFloating}
      <label
        for={inputId}
        class="vexa-floating-label"
        data-floated="true"
        data-focused={focused ? 'true' : 'false'}
        data-error={error ? 'true' : 'false'}
      >
        {label}
        {#if required}<span class="text-danger">*</span>{/if}
      </label>
    {/if}
  </div>
  {#if error}
    <p class="text-danger text-[11px] font-medium">{error}</p>
  {/if}
</div>
