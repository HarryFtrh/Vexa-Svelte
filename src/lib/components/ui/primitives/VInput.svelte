<script lang="ts">
  import type { Snippet } from 'svelte';
  import { Mask } from 'maska';
  import { Eye, EyeOff } from '@lucide/svelte';

  let {
    value = $bindable<string | number>(''),
    label = '',
    type = 'text',
    placeholder = '',
    hint = '',
    error = '',
    mask = '',
    required = false,
    disabled = false,
    floating = false,
    id = '',
    labelRight
  }: {
    value: string | number;
    label?: string;
    type?: string;
    placeholder?: string;
    hint?: string;
    error?: string | string[];
    mask?: string;
    required?: boolean;
    disabled?: boolean;
    floating?: boolean;
    id?: string;
    labelRight?: Snippet;
  } = $props();

  let showPassword = $state(false);
  let errorMessage = $derived(Array.isArray(error) ? (error[0] ?? '') : error);
  let resolvedType = $derived(type === 'password' ? (showPassword ? 'text' : 'password') : type);
  let useFloating = $derived(floating && Boolean(label));
  let masker = $derived(mask ? new Mask({ mask }) : null);

  const handleInput = (e: Event) => {
    const input = e.currentTarget as HTMLInputElement;
    const nextVal = masker ? masker.masked(input.value) : input.value;
    if (input.value !== nextVal) input.value = nextVal;
    value = nextVal;
  };
</script>

<div>
  {#if (!useFloating && label) || labelRight}
    <div class="mb-1.5 flex items-center justify-between gap-2">
      {#if !useFloating && label}
        <label for={id || undefined} class="block text-xs font-semibold">
          {label}
          {#if required}<span style="color: var(--danger)">*</span>{/if}
        </label>
      {:else}
        <span></span>
      {/if}
      {#if labelRight}
        {@render labelRight()}
      {/if}
    </div>
  {/if}
  <div class="relative">
    <input
      id={id || undefined}
      {value}
      oninput={handleInput}
      type={resolvedType}
      placeholder={useFloating ? ' ' : placeholder}
      {required}
      {disabled}
      data-error={errorMessage ? 'true' : undefined}
      class="vexa-input w-full px-3 text-xs disabled:cursor-not-allowed disabled:opacity-50 {useFloating
        ? 'py-2.5'
        : 'py-2'} {type === 'password' ? 'pr-9' : ''}"
      style={errorMessage ? 'border-color: var(--danger); box-shadow: 0 0 0 3px var(--danger-soft);' : ''}
    />
    {#if useFloating}
      <label for={id || undefined} class="vexa-floating-label">
        {label}
        {#if required}<span style="color: var(--danger)">*</span>{/if}
      </label>
    {/if}
    {#if type === 'password'}
      <button
        type="button"
        class="vexa-table-row vexa-focus-ring absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded p-1"
        style="color: var(--text-muted)"
        title={showPassword ? 'Hide password' : 'Show password'}
        onclick={() => (showPassword = !showPassword)}
      >
        {#if showPassword}
          <EyeOff size={14} />
        {:else}
          <Eye size={14} />
        {/if}
      </button>
    {/if}
  </div>
  {#if errorMessage}
    <p class="mt-1 text-[11px] font-medium" style="color: var(--danger)">{errorMessage}</p>
  {:else if hint}
    <p class="mt-1 text-[11px]" style="color: var(--text-muted)">{hint}</p>
  {/if}
</div>
