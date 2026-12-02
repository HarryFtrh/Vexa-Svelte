<script lang="ts">
  import { ChevronLeft, ChevronRight } from '@lucide/svelte';

  let {
    page = $bindable(1),
    totalPages,
    showing,
    totalItems
  }: {
    page: number;
    totalPages: number;
    showing?: number;
    totalItems?: number;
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
</script>

<div class="text-secondary flex flex-wrap items-center justify-between gap-2 text-xs">
  <div class="flex items-center gap-2">
    {#if showing !== undefined && totalItems !== undefined}
      <span class="tabular-nums">
        Showing <strong class="text-foreground">{showing}</strong> of
        <strong class="text-foreground">{totalItems}</strong> entries
      </span>
    {:else}
      <span class="font-mono-num text-[11px]">Page {page} / {totalPages}</span>
    {/if}
  </div>

  <div class="flex items-center gap-1.5">
    <button
      type="button"
      aria-label="Previous page"
      class="vexa-btn-press vexa-focus-ring hover:border-border-strong border-border bg-card flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border transition-colors disabled:cursor-not-allowed disabled:opacity-35"
      style="box-shadow: var(--shadow-xs)"
      disabled={page <= 1}
      onclick={() => (page -= 1)}
    >
      <ChevronLeft size={14} />
    </button>

    <div class="border-border bg-subtle flex items-center gap-0.5 rounded-lg border p-0.5">
      {#each pageItems as item, idx (`${item}-${idx}`)}
        {#if item === '...'}
          <span class="text-muted px-1.5 text-[11px] select-none">&hellip;</span>
        {:else}
          <button
            type="button"
            class="vexa-btn-press vexa-focus-ring font-mono-num h-6 min-w-6 cursor-pointer rounded-md px-2 text-[11px] font-semibold transition-all"
            style={page === item
              ? 'background: var(--primary-gradient); color: var(--primary-foreground); box-shadow: var(--shadow-primary);'
              : 'color: var(--text-secondary);'}
            onclick={() => (page = item)}
          >
            {item}
          </button>
        {/if}
      {/each}
    </div>

    <button
      type="button"
      aria-label="Next page"
      class="vexa-btn-press vexa-focus-ring hover:border-border-strong border-border bg-card flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border transition-colors disabled:cursor-not-allowed disabled:opacity-35"
      style="box-shadow: var(--shadow-xs)"
      disabled={page >= totalPages}
      onclick={() => (page += 1)}
    >
      <ChevronRight size={14} />
    </button>
  </div>
</div>
