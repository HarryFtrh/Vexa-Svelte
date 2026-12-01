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
    <span class="block text-xs font-medium" style="color: var(--text-secondary)">{label}</span>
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
            class="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium"
            style="background-color: var(--primary-soft); color: var(--primary)"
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
        <span class="px-0.5" style="color: var(--text-muted)">{placeholder}</span>
      {/if}
    </div>
    <ChevronDown
      size={14}
      class="shrink-0 transition-transform {open ? 'rotate-180' : ''}"
      style="color: var(--text-muted)"
    />
  </div>

  {#if open}
    <div
      bind:this={listEl}
      id="vexa-multiselect-list"
      role="listbox"
      class="vexa-dropdown-in fixed z-50 overflow-hidden rounded-lg border"
      style="background-color: var(--bg-card); border-color: var(--border-color); box-shadow: var(--shadow-dropdown)"
    >
      {#if searchable}
        <div class="flex items-center gap-2 border-b px-2.5 py-2" style="border-color: var(--border-color)">
          <Search size={13} style="color: var(--text-muted)" />
          <input
            bind:value={query}
            type="text"
            placeholder="Filter options..."
            class="w-full bg-transparent text-xs outline-none"
            style="color: var(--text-primary)"
          />
        </div>
      {/if}

      <div
        class="flex items-center justify-between border-b px-2.5 py-1.5 text-[11px]"
        style="border-color: var(--border-color); background-color: var(--bg-subtle)"
      >
        <span style="color: var(--text-muted)">{value.length} selected</span>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="cursor-pointer font-medium hover:underline"
            style="color: var(--primary)"
            onclick={() => (value = normalized.map((o) => o.value))}
          >
            Select all
          </button>
          <button
            type="button"
            class="cursor-pointer font-medium hover:underline"
            style="color: var(--text-muted)"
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
              <div class="truncate font-medium" style="color: var(--text-primary)">{opt.label}</div>
              {#if opt.description}
                <div class="truncate text-[11px]" style="color: var(--text-muted)">{opt.description}</div>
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
          <p class="px-3 py-4 text-center text-xs" style="color: var(--text-muted)">No matching options</p>
        {/if}
      </div>
    </div>
  {/if}

  {#if error}
    <p class="text-[11px]" style="color: var(--danger)">{error}</p>
  {/if}
</div>
