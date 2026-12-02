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
    disabled = false,
    onselect
  }: {
    value?: string | null;
    onSearch: (query: string) => Promise<AsyncSelectOption[]>;
    label?: string;
    placeholder?: string;
    initialLabel?: string;
    debounceMs?: number;
    error?: string;
    disabled?: boolean;
    onselect?: (option: AsyncSelectOption | null) => void;
  } = $props();

  let rootEl = $state<HTMLDivElement | null>(null);
  let open = $state(false);
  let query = $state('');
  let selectedLabel = $state('');
  let cleared = $state(false);
  let options = $state<AsyncSelectOption[]>([]);
  let loading = $state(false);
  let activeIndex = $state(0);
  let timer: ReturnType<typeof setTimeout> | null = null;

  let shownLabel = $derived(cleared ? selectedLabel : selectedLabel || initialLabel);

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
  {#if label}
    <span class="text-xs font-medium text-[var(--text-primary)]">{label}</span>
  {/if}
  <div
    class="flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border bg-[var(--bg-input)] px-3 py-2 text-sm transition-colors {error
      ? 'border-[var(--danger)]'
      : 'border-[var(--border-color)] focus-within:border-[var(--primary)]'}"
  >
    <button
      type="button"
      {disabled}
      class="flex flex-1 items-center justify-between text-left outline-none disabled:opacity-50"
      onclick={() => (open ? (open = false) : openMenu())}
    >
      <span class={shownLabel ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}>
        {shownLabel || placeholder}
      </span>
    </button>
    {#if value && !disabled}
      <button
        type="button"
        aria-label="Clear selection"
        class="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        onclick={(e) => {
          e.stopPropagation();
          clearSelection();
        }}
      >
        <X class="h-3.5 w-3.5" />
      </button>
    {/if}
    <ChevronDown class="h-4 w-4 text-[var(--text-muted)]" />
  </div>

  {#if open}
    <div
      id="async-select-list"
      class="absolute top-full z-40 mt-1 w-full rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-card)] p-2 shadow-lg"
    >
      <div
        class="mb-2 flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-color)] bg-[var(--bg-input)] px-2.5 py-1.5"
      >
        <Search class="h-3.5 w-3.5 text-[var(--text-muted)]" />
        <input
          bind:value={query}
          type="text"
          {placeholder}
          class="w-full bg-transparent text-xs text-[var(--text-primary)] outline-none"
          oninput={() => scheduleSearch(query)}
        />
        {#if loading}
          <Loader2 class="h-3.5 w-3.5 animate-spin text-[var(--primary)]" />
        {/if}
      </div>

      <div class="max-h-56 overflow-y-auto">
        {#if !loading && options.length === 0}
          <div class="px-2.5 py-4 text-center text-xs text-[var(--text-muted)]">No matching records</div>
        {/if}
        {#each options as opt, idx (opt.value)}
          <button
            type="button"
            class="flex w-full flex-col rounded-[var(--radius-sm)] px-2.5 py-2 text-left text-xs transition-colors {idx ===
            activeIndex
              ? 'bg-[var(--primary)]/12 text-[var(--primary)]'
              : 'text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'}"
            onclick={() => selectOption(opt)}
          >
            <span class="font-medium">{opt.label}</span>
            {#if opt.subtitle}
              <span class="text-[11px] text-[var(--text-muted)]">{opt.subtitle}</span>
            {/if}
          </button>
        {/each}
      </div>
    </div>
  {/if}

  {#if error}
    <p class="text-xs text-[var(--danger)]">{error}</p>
  {/if}
</div>
