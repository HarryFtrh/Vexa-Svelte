<script module lang="ts">
  export interface DateRangeValue {
    start: string;
    end: string;
  }
</script>

<script lang="ts">
  import { Calendar } from '@lucide/svelte';
  import { nowInTimezone } from '#lib/utils/datetime';

  let {
    value = $bindable<DateRangeValue>({ start: '', end: '' }),
    label = '',
    showPresets = true,
    onchange
  }: {
    value?: DateRangeValue;
    label?: string;
    showPresets?: boolean;
    onchange?: (range: DateRangeValue) => void;
  } = $props();

  function updateRange(next: DateRangeValue) {
    value = next;
    onchange?.(next);
  }

  function applyPreset(preset: 'today' | '7d' | 'this_month' | 'last_month' | 'quarter' | 'ytd') {
    const today = nowInTimezone();
    const fmt = 'YYYY-MM-DD';
    if (preset === 'today') {
      const d = today.format(fmt);
      updateRange({ start: d, end: d });
    } else if (preset === '7d') {
      updateRange({ start: today.subtract(6, 'day').format(fmt), end: today.format(fmt) });
    } else if (preset === 'this_month') {
      updateRange({ start: today.startOf('month').format(fmt), end: today.endOf('month').format(fmt) });
    } else if (preset === 'last_month') {
      const prev = today.subtract(1, 'month');
      updateRange({ start: prev.startOf('month').format(fmt), end: prev.endOf('month').format(fmt) });
    } else if (preset === 'quarter') {
      const qStartMonth = Math.floor(today.month() / 3) * 3;
      const start = today.month(qStartMonth).startOf('month');
      updateRange({ start: start.format(fmt), end: start.add(2, 'month').endOf('month').format(fmt) });
    } else {
      updateRange({ start: today.startOf('year').format(fmt), end: today.format(fmt) });
    }
  }

  const presets: { key: 'today' | '7d' | 'this_month' | 'last_month' | 'quarter' | 'ytd'; label: string }[] =
    [
      { key: 'today', label: 'Today' },
      { key: '7d', label: '7 Days' },
      { key: 'this_month', label: 'This Month' },
      { key: 'last_month', label: 'Last Month' },
      { key: 'quarter', label: 'Quarter' },
      { key: 'ytd', label: 'YTD' }
    ];
</script>

<div class="flex flex-col gap-2">
  {#if label}
    <span class="text-xs font-medium text-[var(--text-primary)]">{label}</span>
  {/if}
  <div class="flex flex-wrap items-center gap-2">
    <div
      class="flex max-w-full flex-wrap items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-color)] bg-[var(--bg-input)] px-2.5 py-1.5 text-xs"
    >
      <Calendar class="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
      <input
        value={value.start}
        type="date"
        aria-label="Start date"
        class="min-w-0 bg-transparent font-mono text-xs text-[var(--text-primary)] outline-none"
        oninput={(e) => updateRange({ ...value, start: e.currentTarget.value })}
      />
      <span class="text-[var(--text-muted)]">–</span>
      <input
        value={value.end}
        type="date"
        aria-label="End date"
        class="min-w-0 bg-transparent font-mono text-xs text-[var(--text-primary)] outline-none"
        oninput={(e) => updateRange({ ...value, end: e.currentTarget.value })}
      />
    </div>

    {#if showPresets}
      <div class="flex flex-wrap items-center gap-1">
        {#each presets as p (p.key)}
          <button
            type="button"
            class="rounded-[var(--radius-sm)] border border-[var(--border-color)] bg-[var(--bg-subtle)] px-2 py-1 text-[11px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
            onclick={() => applyPreset(p.key)}
          >
            {p.label}
          </button>
        {/each}
      </div>
    {/if}
  </div>
</div>
