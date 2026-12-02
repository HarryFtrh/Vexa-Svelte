<script lang="ts">
  import { onMount } from 'svelte';
  import { Check, ChevronDown, Search, X } from '@lucide/svelte';
  import { attachFloating } from '#lib/utils/floating';

  interface MultiSelectOption {
    value: string;
    label: string;
    description?: string;
  }

  let {
    value = $bindable<string[]>([]),
    options,
    label = '',
    placeholder = 'Select items...',
    searchable = true,
    disabled = false,
    error = ''
  }: {
    value?: string[];
    options: Array<string | MultiSelectOption>;
    label?: string;
    placeholder?: string;
    searchable?: boolean;
    disabled?: boolean;
    error?: string;
  } = $props();

  let open = $state(false);
  let query = $state('');
  let rootEl: HTMLDivElement | null = $state(null);
  let triggerEl: HTMLDivElement | null = $state(null);
  let listEl: HTMLDivElement | null = $state(null);

  $effect(() => {
    if (!open || !triggerEl || !listEl) return;
    return attachFloating(triggerEl, listEl, {
      placement: 'bottom-start',
      offsetPx: 6,
      matchWidth: true
    });
  });

  let normalized = $derived<MultiSelectOption[]>(
    options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o))
  );

  let filtered = $derived.by(() => {
    const q = query.trim().toLowerCase();
    if (!q) return normalized;
    return normalized.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        o.value.toLowerCase().includes(q) ||
        (o.description && o.description.toLowerCase().includes(q))
    );
  });

  let selectedOptions = $derived(normalized.filter((o) => value.includes(o.value)));

  const toggleOption = (val: string) => {
    if (value.includes(val)) {
      value = value.filter((v) => v !== val);
    } else {
      value = [...value, val];
    }
  };

  const removeTag = (val: string) => {
    if (disabled) return;
    value = value.filter((v) => v !== val);
  };

  onMount(() => {
    const onOutside = (e: MouseEvent) => {
      if (open && rootEl && !rootEl.contains(e.target as Node)) open = false;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) open = false;
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  });
</script>

<div bind:this={rootEl} class="relative space-y-1.5">
  {#if label}
    <span class="text-secondary block text-xs font-medium">{label}</span>
  {/if}

  <div
    bind:this={triggerEl}
    role="combobox"
    aria-expanded={open}
    aria-controls="vexa-multiselect-list"
    aria-haspopup="listbox"
    tabindex={disabled ? -1 : 0}
    class="vexa-focus-ring flex min-h-[36px] w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition"
    style="background-color: var(--bg-card); border-color: {error
      ? 'var(--danger)'
      : open
        ? 'var(--primary)'
        : 'var(--border-color)'}; color: var(--text-primary); opacity: {disabled ? 0.5 : 1}"
    onclick={() => {
      if (!disabled) open = !open;
    }}
    onkeydown={(e) => {
      if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        open = !open;
      }
    }}
  >
    <div class="flex flex-1 flex-wrap items-center gap-1">
      {#if selectedOptions.length > 0}
        {#each selectedOptions as item (item.value)}
          <span
            class="bg-primary-soft text-primary inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium"
          >
            {item.label}
            <button
              type="button"
              class="cursor-pointer rounded hover:opacity-70"
              aria-label="Remove {item.label}"
              onclick={(e) => {
                e.stopPropagation();
                removeTag(item.value);
              }}
            >
              <X size={11} />
            </button>
          </span>
        {/each}
      {:else}
        <span class="text-muted px-0.5">{placeholder}</span>
      {/if}
    </div>
    <ChevronDown size={14} class="shrink-0 transition-transform {open ? 'rotate-180' : ''} text-muted" />
  </div>

  {#if open}
    <div
      bind:this={listEl}
      id="vexa-multiselect-list"
      role="listbox"
      class="vexa-dropdown-in bg-card border-border shadow-popover fixed z-50 overflow-hidden rounded-lg border"
    >
      {#if searchable}
        <div class="border-border flex items-center gap-2 border-b px-2.5 py-2">
          <Search class="text-muted" size={13} />
          <input
            bind:value={query}
            type="text"
            placeholder="Filter options..."
            class="text-foreground w-full bg-transparent text-xs outline-none"
          />
        </div>
      {/if}

      <div
        class="border-border bg-subtle flex items-center justify-between border-b px-2.5 py-1.5 text-[11px]"
      >
        <span class="text-muted">{value.length} selected</span>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="text-primary cursor-pointer font-medium hover:underline"
            onclick={() => (value = normalized.map((o) => o.value))}
          >
            Select all
          </button>
          <button
            type="button"
            class="text-muted cursor-pointer font-medium hover:underline"
            onclick={() => (value = [])}
          >
            Clear
          </button>
        </div>
      </div>

      <div class="max-h-52 overflow-y-auto p-1">
        {#each filtered as opt (opt.value)}
          <button
            type="button"
            role="option"
            aria-selected={value.includes(opt.value)}
            class="vexa-table-row flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition"
            onclick={() => toggleOption(opt.value)}
          >
            <div class="min-w-0">
              <div class="text-foreground truncate font-medium">{opt.label}</div>
              {#if opt.description}
                <div class="text-muted truncate text-[11px]">{opt.description}</div>
              {/if}
            </div>
            <span
              class="flex h-4 w-4 shrink-0 items-center justify-center rounded border transition"
              style={value.includes(opt.value)
                ? 'background-color: var(--primary); border-color: var(--primary); color: var(--primary-foreground)'
                : 'border-color: var(--border-strong)'}
            >
              {#if value.includes(opt.value)}
                <Check size={11} strokeWidth={2.5} />
              {/if}
            </span>
          </button>
        {/each}
        {#if filtered.length === 0}
          <p class="text-muted px-3 py-4 text-center text-xs">No matching options</p>
        {/if}
      </div>
    </div>
  {/if}

  {#if error}
    <p class="text-danger text-[11px]">{error}</p>
  {/if}
</div>
