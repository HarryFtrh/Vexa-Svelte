<script lang="ts">
  import { Check, ChevronDown, Search } from '@lucide/svelte';
  import { attachFloating } from '#lib/utils/floating';

  type SelectOption = string | number | { value: string | number; label: string };

  let {
    value = $bindable<string | number>(''),
    options,
    label = '',
    placeholder = 'Select option...',
    error = '',
    required = false,
    disabled = false,
    searchable = false,
    floating = true,
    id = '',
    onchange
  }: {
    value: string | number;
    options: SelectOption[];
    label?: string;
    placeholder?: string;
    error?: string | string[];
    required?: boolean;
    disabled?: boolean;
    searchable?: boolean;
    floating?: boolean;
    id?: string;
    onchange?: (val: string) => void;
  } = $props();

  const fallbackId = $props.id();
  let controlId = $derived(id || fallbackId);
  let open = $state(false);
  let focused = $state(false);
  let query = $state('');
  let rootEl = $state<HTMLElement | null>(null);
  let triggerEl = $state<HTMLElement | null>(null);
  let listEl = $state<HTMLElement | null>(null);

  $effect(() => {
    if (!open || !triggerEl || !listEl) return;
    return attachFloating(triggerEl, listEl, {
      placement: 'bottom-start',
      offsetPx: 6,
      matchWidth: true
    });
  });

  let normalized = $derived(
    options.map((opt) => (typeof opt === 'object' ? opt : { value: opt, label: String(opt) }))
  );

  let filtered = $derived.by(() => {
    const q = query.trim().toLowerCase();
    if (!q) return normalized;
    return normalized.filter((opt) => opt.label.toLowerCase().includes(q));
  });

  let selectedOption = $derived(normalized.find((opt) => String(opt.value) === String(value)));
  let errorMessage = $derived(Array.isArray(error) ? (error[0] ?? '') : error);
  let useFloating = $derived(floating && Boolean(label));
  let isFloated = $derived(open || Boolean(selectedOption));
  let isFocused = $derived(open || focused);

  const toggle = () => {
    if (disabled) return;
    open = !open;
    if (!open) query = '';
  };

  const selectOpt = (val: string | number) => {
    const str = String(val);
    value = str;
    open = false;
    query = '';
    onchange?.(str);
  };

  $effect(() => {
    const onOutside = (e: MouseEvent) => {
      if (rootEl && !rootEl.contains(e.target as Node)) {
        open = false;
        query = '';
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        open = false;
        query = '';
      }
    };
    window.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  });
</script>

<div bind:this={rootEl} class="relative">
  {#if !useFloating && label}
    <label for={controlId} class="mb-1.5 block text-xs font-semibold">
      {label}
      {#if required}<span class="text-danger">*</span>{/if}
    </label>
  {/if}
  <div class="relative">
    <button
      bind:this={triggerEl}
      id={controlId}
      type="button"
      role="combobox"
      aria-controls={id ? `${id}-listbox` : undefined}
      aria-expanded={open}
      aria-haspopup="listbox"
      {disabled}
      class="vexa-input vexa-focus-ring flex w-full cursor-pointer items-center justify-between gap-2 px-3 text-left text-xs disabled:cursor-not-allowed disabled:opacity-50 {useFloating
        ? 'py-2.5'
        : 'py-2'} {errorMessage
        ? 'border-danger ring-danger-soft ring-3'
        : open
          ? 'border-primary ring-primary/30 ring-3'
          : ''}"
      onclick={toggle}
      onfocus={() => (focused = true)}
      onblur={() => (focused = false)}
    >
      <span class="truncate {selectedOption ? 'text-foreground' : 'text-muted'}">
        {#if selectedOption}
          {selectedOption.label}
        {:else if useFloating && !isFloated}
          &nbsp;
        {:else}
          {placeholder}
        {/if}
      </span>
      <ChevronDown
        size={14}
        class="shrink-0 transition-transform duration-150 {open ? 'rotate-180' : ''} text-muted"
      />
    </button>
    {#if useFloating}
      <label
        for={controlId}
        class="vexa-floating-label"
        data-floated={isFloated ? 'true' : 'false'}
        data-focused={isFocused ? 'true' : 'false'}
        data-error={errorMessage ? 'true' : 'false'}
      >
        {label}
        {#if required}<span class="text-danger">*</span>{/if}
      </label>
    {/if}
  </div>

  {#if open}
    <div
      bind:this={listEl}
      id={id ? `${id}-listbox` : undefined}
      role="listbox"
      class="vexa-dropdown-in bg-card shadow-popover fixed z-50 overflow-hidden rounded-lg p-1"
    >
      {#if searchable}
        <div class="border-border relative mb-1 border-b p-1 pb-1.5">
          <Search size={12} class="text-muted pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" />
          <input
            bind:value={query}
            type="text"
            placeholder="Search..."
            class="vexa-input w-full py-1 pr-2 pl-7 text-[11px]"
            onclick={(e) => e.stopPropagation()}
          />
        </div>
      {/if}
      <div class="max-h-56 overflow-y-auto">
        {#each filtered as opt (String(opt.value))}
          <button
            type="button"
            role="option"
            aria-selected={String(opt.value) === String(value)}
            class="flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors {String(
              opt.value
            ) === String(value)
              ? 'bg-primary-soft text-primary font-semibold'
              : 'text-foreground hover:bg-subtle'}"
            onclick={() => selectOpt(opt.value)}
          >
            <span class="truncate">{opt.label}</span>
            {#if String(opt.value) === String(value)}
              <Check size={13} class="shrink-0" />
            {/if}
          </button>
        {:else}
          <p class="text-muted px-2.5 py-3 text-center text-[11px]">No matching option</p>
        {/each}
      </div>
    </div>
  {/if}

  {#if errorMessage}
    <p class="text-danger mt-1 text-[11px] font-medium">{errorMessage}</p>
  {/if}
</div>
