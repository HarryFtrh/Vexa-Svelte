<script module lang="ts">
  export interface AsyncSelectOption {
    value: string;
    label: string;
    subtitle?: string;
  }
</script>

<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import { ChevronDown, Loader2, Search, X } from '@lucide/svelte';

  let {
    value = $bindable<string | null>(null),
    onSearch,
    label = '',
    placeholder = 'Search records…',
    initialLabel = '',
    debounceMs = 250,
    error = '',
    required = false,
    disabled = false,
    floating = true,
    onselect
  }: {
    value?: string | null;
    onSearch: (query: string) => Promise<AsyncSelectOption[]>;
    label?: string;
    placeholder?: string;
    initialLabel?: string;
    debounceMs?: number;
    error?: string;
    required?: boolean;
    disabled?: boolean;
    floating?: boolean;
    onselect?: (option: AsyncSelectOption | null) => void;
  } = $props();

  const controlId = $props.id();
  let rootEl = $state<HTMLDivElement | null>(null);
  let open = $state(false);
  let focused = $state(false);
  let query = $state('');
  let selectedLabel = $state('');
  let cleared = $state(false);
  let options = $state<AsyncSelectOption[]>([]);
  let loading = $state(false);
  let activeIndex = $state(0);
  let timer: ReturnType<typeof setTimeout> | null = null;

  let shownLabel = $derived(cleared ? selectedLabel : selectedLabel || initialLabel);
  let useFloating = $derived(floating && Boolean(label));
  let isFloated = $derived(open || Boolean(shownLabel || value));
  let isFocused = $derived(open || focused);

  async function runSearch(term: string) {
    loading = true;
    try {
      options = await onSearch(term);
      activeIndex = 0;
    } finally {
      loading = false;
    }
  }

  function scheduleSearch(term: string) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      void runSearch(term);
    }, debounceMs);
  }

  function openMenu() {
    if (disabled) return;
    open = true;
    void runSearch(query);
  }

  function selectOption(opt: AsyncSelectOption) {
    cleared = false;
    selectedLabel = opt.label;
    query = '';
    open = false;
    value = opt.value;
    onselect?.(opt);
  }

  function clearSelection() {
    cleared = true;
    selectedLabel = '';
    query = '';
    value = null;
    onselect?.(null);
  }

  function onKeydown(e: KeyboardEvent) {
    if (!open) return;
    if (e.key === 'Escape') {
      open = false;
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeIndex = Math.min(options.length - 1, activeIndex + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeIndex = Math.max(0, activeIndex - 1);
    } else if (e.key === 'Enter' && options[activeIndex]) {
      e.preventDefault();
      selectOption(options[activeIndex]);
    }
  }

  function onDocumentPointerDown(e: PointerEvent) {
    if (!open || !rootEl) return;
    if (!rootEl.contains(e.target as Node)) {
      open = false;
    }
  }

  onMount(() => {
    if (typeof document !== 'undefined') {
      document.addEventListener('pointerdown', onDocumentPointerDown);
    }
  });

  onDestroy(() => {
    if (timer) clearTimeout(timer);
    if (typeof document !== 'undefined') {
      document.removeEventListener('pointerdown', onDocumentPointerDown);
    }
  });
</script>

<div
  bind:this={rootEl}
  class="relative flex flex-col gap-1.5"
  role="combobox"
  aria-expanded={open}
  aria-controls="async-select-list"
  tabindex="-1"
  onkeydown={onKeydown}
>
  {#if !useFloating && label}
    <span class="text-foreground text-xs font-medium">
      {label}
      {#if required}<span class="text-danger">*</span>{/if}
    </span>
  {/if}
  <div class="relative">
    <div
      class="bg-input rounded-control flex items-center justify-between gap-2 border px-3 text-xs transition-colors {useFloating
        ? 'py-2.5'
        : 'py-2'} {error
        ? 'border-danger ring-danger-soft ring-3'
        : isFocused
          ? 'border-primary ring-primary/30 ring-3'
          : 'border-border focus-within:border-primary'}"
    >
      <button
        id={controlId}
        type="button"
        {disabled}
        class="flex flex-1 items-center justify-between text-left outline-none disabled:opacity-50"
        onclick={() => (open ? (open = false) : openMenu())}
        onfocus={() => (focused = true)}
        onblur={() => (focused = false)}
      >
        <span class={shownLabel ? 'text-foreground' : 'text-muted'}>
          {#if shownLabel}
            {shownLabel}
          {:else if useFloating && !isFloated}
            &nbsp;
          {:else}
            {placeholder}
          {/if}
        </span>
      </button>
      {#if value && !disabled}
        <button
          type="button"
          aria-label="Clear selection"
          class="text-muted hover:text-foreground"
          onclick={(e) => {
            e.stopPropagation();
            clearSelection();
          }}
        >
          <X class="h-3.5 w-3.5" />
        </button>
      {/if}
      <ChevronDown class="text-muted h-4 w-4" />
    </div>
    {#if useFloating}
      <label
        for={controlId}
        class="vexa-floating-label"
        data-floated={isFloated ? 'true' : 'false'}
        data-focused={isFocused ? 'true' : 'false'}
        data-error={error ? 'true' : 'false'}
      >
        {label}
        {#if required}<span class="text-danger">*</span>{/if}
      </label>
    {/if}
  </div>

  {#if open}
    <div
      id="async-select-list"
      class="border-border bg-card rounded-panel absolute top-full z-40 mt-1 w-full border p-2 shadow-lg"
    >
      <div class="border-border bg-input rounded-control mb-2 flex items-center gap-2 border px-2.5 py-1.5">
        <Search class="text-muted h-3.5 w-3.5" />
        <input
          bind:value={query}
          type="text"
          {placeholder}
          class="text-foreground w-full bg-transparent text-xs outline-none"
          oninput={() => scheduleSearch(query)}
        />
        {#if loading}
          <Loader2 class="text-primary h-3.5 w-3.5 animate-spin" />
        {/if}
      </div>

      <div class="max-h-56 overflow-y-auto">
        {#if !loading && options.length === 0}
          <div class="text-muted px-2.5 py-4 text-center text-xs">No matching records</div>
        {/if}
        {#each options as opt, idx (opt.value)}
          <button
            type="button"
            class="rounded-control flex w-full flex-col px-2.5 py-2 text-left text-xs transition-colors {idx ===
            activeIndex
              ? 'bg-primary/12 text-primary'
              : 'text-foreground hover:bg-subtle'}"
            onclick={() => selectOption(opt)}
          >
            <span class="font-medium">{opt.label}</span>
            {#if opt.subtitle}
              <span class="text-muted text-[11px]">{opt.subtitle}</span>
            {/if}
          </button>
        {/each}
      </div>
    </div>
  {/if}

  {#if error}
    <p class="text-danger text-xs">{error}</p>
  {/if}
</div>
