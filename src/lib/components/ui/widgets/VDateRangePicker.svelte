<script module lang="ts">
  export interface DateRangeValue {
    start: string;
    end: string;
  }
</script>

<script lang="ts">
  import { nowInTimezone } from '#lib/utils/datetime';
  import VDatePicker from './VDatePicker.svelte';

  let {
    value = $bindable<DateRangeValue>({ start: '', end: '' }),
    label = '',
    showPresets = true,
    required = false,
    error = '',
    floating = true,
    onchange
  }: {
    value?: DateRangeValue;
    label?: string;
    showPresets?: boolean;
    required?: boolean;
    error?: string;
    floating?: boolean;
    onchange?: (range: DateRangeValue) => void;
  } = $props();

  let useFloating = $derived(floating && Boolean(label));

  type PresetKey = 'today' | '7d' | 'this_month' | 'last_month' | 'quarter' | 'ytd';

  function updateRange(next: DateRangeValue) {
    value = next;
    onchange?.(next);
  }

  function getPresetRange(preset: PresetKey): DateRangeValue {
    const today = nowInTimezone();
    const fmt = 'YYYY-MM-DD';
    if (preset === 'today') {
      const d = today.format(fmt);
      return { start: d, end: d };
    }
    if (preset === '7d') {
      return { start: today.subtract(6, 'day').format(fmt), end: today.format(fmt) };
    }
    if (preset === 'this_month') {
      return { start: today.startOf('month').format(fmt), end: today.endOf('month').format(fmt) };
    }
    if (preset === 'last_month') {
      const prev = today.subtract(1, 'month');
      return { start: prev.startOf('month').format(fmt), end: prev.endOf('month').format(fmt) };
    }
    if (preset === 'quarter') {
      const qStartMonth = Math.floor(today.month() / 3) * 3;
      const start = today.month(qStartMonth).startOf('month');
      return { start: start.format(fmt), end: start.add(2, 'month').endOf('month').format(fmt) };
    }
    return { start: today.startOf('year').format(fmt), end: today.format(fmt) };
  }

  function applyPreset(preset: PresetKey) {
    updateRange(getPresetRange(preset));
  }

  function isPresetActive(preset: PresetKey): boolean {
    const r = getPresetRange(preset);
    return value.start === r.start && value.end === r.end;
  }

  const presets: { key: PresetKey; label: string }[] = [
    { key: 'today', label: 'Today' },
    { key: '7d', label: '7 Days' },
    { key: 'this_month', label: 'This Month' },
    { key: 'last_month', label: 'Last Month' },
    { key: 'quarter', label: 'Quarter' },
    { key: 'ytd', label: 'YTD' }
  ];
</script>

<div class="flex flex-col gap-2">
  {#if !useFloating && label}
    <span class="text-foreground text-xs font-medium">
      {label}
      {#if required}<span class="text-danger">*</span>{/if}
    </span>
  {/if}
  <div class="flex flex-wrap items-center gap-2">
    <VDatePicker
      mode="range"
      label={useFloating ? label : ''}
      {floating}
      {required}
      {error}
      bind:value={
        () => value,
        (next) => {
          if (typeof next === 'string') {
            updateRange({ start: next, end: next });
          } else {
            updateRange(next);
          }
        }
      }
      placeholder="Select date range..."
    />

    {#if showPresets}
      <div class="flex flex-wrap items-center gap-1">
        {#each presets as p (p.key)}
          <button
            type="button"
            class="rounded-control text-2xs cursor-pointer border px-2.5 py-1.5 font-medium transition-colors {isPresetActive(
              p.key
            )
              ? 'border-primary bg-primary-soft text-primary'
              : 'border-border bg-subtle text-foreground hover:border-primary hover:text-primary'}"
            onclick={() => applyPreset(p.key)}
          >
            {p.label}
          </button>
        {/each}
      </div>
    {/if}
  </div>
</div>
