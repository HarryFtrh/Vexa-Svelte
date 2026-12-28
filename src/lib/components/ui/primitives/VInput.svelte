<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLInputAttributes } from 'svelte/elements';
  import { Mask } from 'maska';
  import { Eye, EyeOff } from '@lucide/svelte';
  import { EMAIL_REGEX } from '#lib/utils/validation';

  const URL_REGEX = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;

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
    floating = true,
    validateOnBlur = true,
    revealable = true,
    autocomplete = undefined,
    validator,
    onkeydown,
    onkeyup,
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
    validateOnBlur?: boolean;
    revealable?: boolean;
    autocomplete?: HTMLInputAttributes['autocomplete'];
    validator?: (value: string) => string | null | undefined;
    onkeydown?: (e: KeyboardEvent) => void;
    onkeyup?: (e: KeyboardEvent) => void;
    id?: string;
    labelRight?: Snippet;
  } = $props();

  let showPassword = $state(false);
  let touched = $state(false);
  let liveError = $state('');

  const computeLiveError = (raw: string): string => {
    if (!validateOnBlur) return '';
    const trimmed = raw.trim();
    if (required && !trimmed) return 'This field is required.';
    if (type === 'email' && trimmed && !EMAIL_REGEX.test(trimmed)) {
      return 'Please enter a valid email address.';
    }
    if (type === 'url' && trimmed && !URL_REGEX.test(trimmed)) {
      return 'Please enter a valid URL (https://...).';
    }
    if (validator) {
      return validator(raw) ?? '';
    }
    return '';
  };

  let externalError = $derived(Array.isArray(error) ? (error[0] ?? '') : error);
  let errorMessage = $derived(externalError || (validateOnBlur ? liveError : ''));
  let isRevealable = $derived(type === 'password' && revealable);
  let resolvedType = $derived(isRevealable ? (showPassword ? 'text' : 'password') : type);
  let useFloating = $derived(floating && Boolean(label));
  let masker = $derived(mask ? new Mask({ mask }) : null);

  const handleInput = (e: Event) => {
    const input = e.currentTarget as HTMLInputElement;
    const nextVal = masker ? masker.masked(input.value) : input.value;
    if (input.value !== nextVal) input.value = nextVal;
    if (touched || liveError) {
      liveError = computeLiveError(nextVal);
    }
    value = nextVal;
  };

  const handleBlur = (e: Event) => {
    touched = true;
    const input = e.currentTarget as HTMLInputElement;
    liveError = computeLiveError(input.value);
  };
</script>

<div>
  {#if (!useFloating && label) || labelRight}
    <div class="mb-1.5 flex items-center justify-between gap-2">
      {#if !useFloating && label}
        <label for={id || undefined} class="block text-xs font-semibold">
          {label}
          {#if required}<span class="text-danger">*</span>{/if}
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
      onblur={handleBlur}
      {onkeydown}
      {onkeyup}
      type={resolvedType}
      {autocomplete}
      placeholder={useFloating ? ' ' : placeholder}
      {required}
      {disabled}
      data-error={errorMessage ? 'true' : undefined}
      aria-invalid={errorMessage ? 'true' : undefined}
      class="vexa-input w-full px-3 text-xs disabled:cursor-not-allowed disabled:opacity-50 {useFloating
        ? 'py-2.5'
        : 'py-2'} {isRevealable ? 'pr-9' : ''} {errorMessage ? 'border-danger ring-danger-soft ring-3' : ''}"
    />
    {#if useFloating}
      <label for={id || undefined} class="vexa-floating-label">
        {label}
        {#if required}<span class="text-danger">*</span>{/if}
      </label>
    {/if}
    {#if isRevealable}
      <button
        type="button"
        class="vexa-focus-ring text-muted hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded p-1 transition-colors"
        aria-label={showPassword ? 'Hide password' : 'Show password'}
        title={showPassword ? 'Hide password' : 'Show password'}
        onclick={() => (showPassword = !showPassword)}
      >
        {#if showPassword}
          <EyeOff size={15} />
        {:else}
          <Eye size={15} />
        {/if}
      </button>
    {/if}
  </div>
  {#if errorMessage}
    <p class="text-danger mt-1 text-[11px] font-medium">{errorMessage}</p>
  {:else if hint}
    <p class="text-muted mt-1 text-[11px]">{hint}</p>
  {/if}
</div>
