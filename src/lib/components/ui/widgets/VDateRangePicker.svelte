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
    <span class="text-foreground text-xs font-medium">{label}</span>
  {/if}
  <div class="flex flex-wrap items-center gap-2">
    <div
      class="border-border bg-input flex max-w-full flex-wrap items-center gap-2 rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-xs"
    >
      <Calendar class="text-muted h-3.5 w-3.5 shrink-0" />
      <input
        value={value.start}
        type="date"
        aria-label="Start date"
        class="text-foreground min-w-0 bg-transparent font-mono text-xs outline-none"
        oninput={(e) => updateRange({ ...value, start: e.currentTarget.value })}
      />
      <span class="text-muted">–</span>
      <input
        value={value.end}
        type="date"
        aria-label="End date"
        class="text-foreground min-w-0 bg-transparent font-mono text-xs outline-none"
        oninput={(e) => updateRange({ ...value, end: e.currentTarget.value })}
      />
    </div>

    {#if showPresets}
      <div class="flex flex-wrap items-center gap-1">
        {#each presets as p (p.key)}
          <button
            type="button"
            class="border-border bg-subtle text-foreground hover:border-primary hover:text-primary rounded-[var(--radius-sm)] border px-2 py-1 text-[11px] font-medium transition-colors"
            onclick={() => applyPreset(p.key)}
          >
            {p.label}
          </button>
        {/each}
      </div>
    {/if}
  </div>
</div>
