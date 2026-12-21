<script lang="ts">
  import { ChevronLeft, ChevronRight } from '@lucide/svelte';

  let {
    page = $bindable(1),
    totalPages,
    showing,
    totalItems,
    pageSize = $bindable<number | undefined>(undefined),
    pageSizeOptions,
    onPageSizeChange
  }: {
    page: number;
    totalPages: number;
    showing?: number;
    totalItems?: number;
    pageSize?: number;
    pageSizeOptions?: number[];
    onPageSizeChange?: (size: number) => void;
  } = $props();

  let pageItems = $derived.by(() => {
    const total = totalPages;
    const current = page;
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1) as (number | '...')[];
    const items: (number | '...')[] = [1];
    if (current > 3) items.push('...');
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);
    for (let i = start; i <= end; i += 1) items.push(i);
    if (current < total - 2) items.push('...');
    items.push(total);
    return items;
  });

  let hasRange = $derived(
    showing !== undefined && totalItems !== undefined && pageSize !== undefined && pageSize > 0
  );

  let rangeStart = $derived(
    !hasRange || !totalItems || totalItems === 0 ? 0 : (page - 1) * (pageSize as number) + 1
  );

  let rangeEnd = $derived(
    !hasRange || !totalItems || totalItems === 0 || !showing
      ? 0
      : Math.min(totalItems, rangeStart + showing - 1)
  );
</script>

<div class="text-secondary flex flex-wrap items-center justify-between gap-3 text-xs">
  <div class="flex flex-wrap items-center gap-3">
    {#if showing !== undefined && totalItems !== undefined}
      {#if hasRange}
        <span class="tabular-nums">
          Showing <strong class="text-foreground">{rangeStart}–{rangeEnd}</strong> of
          <strong class="text-foreground">{totalItems}</strong> entries
        </span>
      {:else}
        <span class="tabular-nums">
          Showing <strong class="text-foreground">{showing}</strong> of
          <strong class="text-foreground">{totalItems}</strong> entries
        </span>
      {/if}
    {:else}
      <span class="font-mono-num text-[11px]">Page {page} / {totalPages}</span>
    {/if}

    {#if pageSize && pageSize > 0 && pageSizeOptions && pageSizeOptions.length > 0}
      <select
        aria-label="Rows per page"
        value={pageSize}
        onchange={(e) => {
          const nextSize = Number((e.currentTarget as HTMLSelectElement).value);
          if (!Number.isNaN(nextSize) && nextSize > 0) {
            pageSize = nextSize;
            onPageSizeChange?.(nextSize);
          }
        }}
        class="vexa-focus-ring border-border/80 bg-card text-foreground h-8 cursor-pointer rounded-lg border px-2 text-xs font-medium"
      >
        {#each pageSizeOptions as opt (opt)}
          <option value={opt}>{opt} / page</option>
        {/each}
      </select>
    {/if}
  </div>

  <div class="flex items-center gap-1">
    <button
      type="button"
      aria-label="Previous page"
      class="vexa-btn-press vexa-focus-ring border-border/80 bg-card hover:bg-subtle flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition-colors disabled:cursor-not-allowed disabled:opacity-35"
      disabled={page <= 1}
      onclick={() => (page -= 1)}
    >
      <ChevronLeft size={14} />
    </button>

    {#each pageItems as item, idx (`${item}-${idx}`)}
      {#if item === '...'}
        <span class="text-muted flex h-8 min-w-6 items-center justify-center text-xs select-none">
          &hellip;
        </span>
      {:else}
        <button
          type="button"
          aria-current={page === item ? 'page' : undefined}
          class="vexa-btn-press vexa-focus-ring font-mono-num flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-lg px-2.5 text-xs font-semibold transition-all {page ===
          item
            ? 'bg-primary-gradient text-primary-foreground shadow-brand'
            : 'text-secondary hover:bg-subtle hover:text-foreground'}"
          onclick={() => (page = item)}
        >
          {item}
        </button>
      {/if}
    {/each}

    <button
      type="button"
      aria-label="Next page"
      class="vexa-btn-press vexa-focus-ring border-border/80 bg-card hover:bg-subtle flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition-colors disabled:cursor-not-allowed disabled:opacity-35"
      disabled={page >= totalPages}
      onclick={() => (page += 1)}
    >
      <ChevronRight size={14} />
    </button>
  </div>
</div>
