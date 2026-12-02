<script module lang="ts">
  export interface AsyncSelectOption {
    value: string;
    label: string;
    subtitle?: string;
  }
</script>

<script lang="ts">
  import { onDestroy } from 'svelte';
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

  let open = $state(false);
  let query = $state('');
  let selectedLabel = $state('');
  let options = $state<AsyncSelectOption[]>([]);
  let loading = $state(false);
  let activeIndex = $state(0);
  let timer: ReturnType<typeof setTimeout> | null = null;

  let shownLabel = $derived(selectedLabel || initialLabel);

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
    selectedLabel = opt.label;
    query = '';
    open = false;
    value = opt.value;
    onselect?.(opt);
  }

  function clearSelection() {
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

  onDestroy(() => {
    if (timer) clearTimeout(timer);
  });
</script>

<div
  class="relative flex flex-col gap-1.5"
  role="combobox"
  aria-expanded={open}
  aria-controls="async-select-list"
  tabindex="-1"
  onkeydown={onKeydown}
>
  {#if label}
    <span class="text-xs font-medium text-[var(--foreground)]">{label}</span>
  {/if}
  <div
    class="flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border bg-[var(--background)] px-3 py-2 text-sm transition-colors {error
      ? 'border-[var(--destructive)]'
      : 'border-[var(--border)] focus-within:border-[var(--primary)]'}"
  >
    <button
      type="button"
      {disabled}
      class="flex flex-1 items-center justify-between text-left outline-none disabled:opacity-50"
      onclick={() => (open ? (open = false) : openMenu())}
    >
      <span class={shownLabel ? 'text-[var(--foreground)]' : 'text-[var(--muted-foreground)]'}>
        {shownLabel || placeholder}
      </span>
    </button>
    {#if value && !disabled}
      <button
        type="button"
        aria-label="Clear selection"
        class="text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
        onclick={(e) => {
          e.stopPropagation();
          clearSelection();
        }}
      >
        <X class="h-3.5 w-3.5" />
      </button>
    {/if}
    <ChevronDown class="h-4 w-4 text-[var(--muted-foreground)]" />
  </div>

  {#if open}
    <div
      id="async-select-list"
      class="absolute top-full z-40 mt-1 w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-2 shadow-lg"
    >
      <div
        class="mb-2 flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--background)] px-2.5 py-1.5"
      >
        <Search class="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
        <input
          bind:value={query}
          type="text"
          {placeholder}
          class="w-full bg-transparent text-xs text-[var(--foreground)] outline-none"
          oninput={() => scheduleSearch(query)}
        />
        {#if loading}
          <Loader2 class="h-3.5 w-3.5 animate-spin text-[var(--primary)]" />
        {/if}
      </div>

      <div class="max-h-56 overflow-y-auto">
        {#if !loading && options.length === 0}
          <div class="px-2.5 py-4 text-center text-xs text-[var(--muted-foreground)]">
            No matching records
          </div>
        {/if}
        {#each options as opt, idx (opt.value)}
          <button
            type="button"
            class="flex w-full flex-col rounded-[var(--radius-sm)] px-2.5 py-2 text-left text-xs transition-colors {idx ===
            activeIndex
              ? 'bg-[var(--primary)]/12 text-[var(--primary)]'
              : 'text-[var(--foreground)] hover:bg-[var(--muted)]'}"
            onclick={() => selectOption(opt)}
          >
            <span class="font-medium">{opt.label}</span>
            {#if opt.subtitle}
              <span class="text-[11px] text-[var(--muted-foreground)]">{opt.subtitle}</span>
            {/if}
          </button>
        {/each}
      </div>
    </div>
  {/if}

  {#if error}
    <p class="text-xs text-[var(--destructive)]">{error}</p>
  {/if}
</div>
