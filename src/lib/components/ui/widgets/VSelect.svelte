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
    disabled = false,
    searchable = false,
    id = '',
    onchange
  }: {
    value: string | number;
    options: SelectOption[];
    label?: string;
    placeholder?: string;
    error?: string | string[];
    disabled?: boolean;
    searchable?: boolean;
    id?: string;
    onchange?: (val: string) => void;
  } = $props();

  let open = $state(false);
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
  {#if label}
    <label for={id || undefined} class="mb-1.5 block text-xs font-semibold">{label}</label>
  {/if}
  <button
    bind:this={triggerEl}
    id={id || undefined}
    type="button"
    role="combobox"
    aria-controls={id ? `${id}-listbox` : undefined}
    aria-expanded={open}
    aria-haspopup="listbox"
    {disabled}
    class="vexa-input vexa-focus-ring flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left text-xs disabled:cursor-not-allowed disabled:opacity-50"
    style={errorMessage
      ? 'border-color: var(--danger); box-shadow: 0 0 0 3px var(--danger-soft);'
      : open
        ? 'border-color: var(--primary); box-shadow: 0 0 0 3px var(--primary-ring);'
        : ''}
    onclick={toggle}
  >
    <span class="truncate" style="color: {selectedOption ? 'var(--text-primary)' : 'var(--text-muted)'}">
      {selectedOption ? selectedOption.label : placeholder}
    </span>
    <ChevronDown
      size={14}
      class="shrink-0 transition-transform duration-150 {open ? 'rotate-180' : ''}"
      style="color: var(--text-muted)"
    />
  </button>

  {#if open}
    <div
      bind:this={listEl}
      id={id ? `${id}-listbox` : undefined}
      role="listbox"
      class="vexa-dropdown-in fixed z-50 overflow-hidden rounded-lg p-1"
      style="background-color: var(--bg-card); box-shadow: var(--shadow-dropdown)"
    >
      {#if searchable}
        <div class="relative mb-1 border-b p-1 pb-1.5" style="border-color: var(--border-color)">
          <Search
            size={12}
            class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
            style="color: var(--text-muted)"
          />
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
          {@const selected = String(opt.value) === String(value)}
          <button
            type="button"
            role="option"
            aria-selected={selected}
            class="vexa-table-row flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition"
            style={selected
              ? 'background-color: var(--primary-soft); color: var(--primary); font-weight: 600;'
              : 'color: var(--text-primary);'}
            onclick={() => selectOpt(opt.value)}
          >
            <span class="truncate">{opt.label}</span>
            {#if selected}
              <Check size={13} class="shrink-0" />
            {/if}
          </button>
        {:else}
          <p class="px-2.5 py-3 text-center text-[11px]" style="color: var(--text-muted)">
            No matching option
          </p>
        {/each}
      </div>
    </div>
  {/if}

  {#if errorMessage}
    <p class="mt-1 text-[11px] font-medium" style="color: var(--danger)">{errorMessage}</p>
  {/if}
</div>
