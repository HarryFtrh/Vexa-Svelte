<script lang="ts">
  import { onMount } from 'svelte';
  import { Calendar, ChevronLeft, ChevronRight, X } from '@lucide/svelte';
  import type { DateRangeValue } from '#lib/utils/theme';
  import { attachFloating } from '#lib/utils/floating';

  type PickerMode = 'single' | 'range' | 'month' | 'year';
  type PanelView = 'days' | 'months' | 'years';

  let {
    mode = 'single',
    value = $bindable<string | DateRangeValue>(''),
    label = '',
    placeholder = 'Select date...',
    error = '',
    required = false,
    floating = true
  }: {
    mode?: PickerMode;
    value?: string | DateRangeValue;
    label?: string;
    placeholder?: string;
    error?: string;
    required?: boolean;
    floating?: boolean;
  } = $props();

  const controlId = $props.id();
  let rootEl: HTMLDivElement | undefined = $state();
  let triggerEl: HTMLDivElement | undefined = $state();
  let panelEl: HTMLDivElement | undefined = $state();
  let open = $state(false);
  let focused = $state(false);

  $effect(() => {
    if (!open || !triggerEl || !panelEl) return;
    return attachFloating(triggerEl, panelEl, { placement: 'bottom-start', offsetPx: 8 });
  });
  let hoverIso = $state('');

  const now = new Date();
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  let viewYear = $state(now.getFullYear());
  let viewMonth = $state(now.getMonth());
  let panel = $state<PanelView>('days');

  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December'
  ];

  const toIso = (y: number, m: number, d: number) =>
    `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

  const formatDisplay = (iso: string) => {
    if (!iso) return '';
    if (mode === 'year') return iso;
    if (mode === 'month') {
      const [y, m] = iso.split('-').map(Number);
      return `${monthNames[m - 1]?.slice(0, 3)} ${y}`;
    }
    const [y, m, d] = iso.split('-').map(Number);
    return `${String(d).padStart(2, '0')} ${monthNames[m - 1]?.slice(0, 3)} ${y}`;
  };

  let currentRange = $derived<DateRangeValue>(
    mode === 'range' && typeof value === 'object' && value ? value : { start: '', end: '' }
  );

  let visualRange = $derived.by(() => {
    const { start, end } = currentRange;
    if (start && end) return { start, end, isPreview: false };
    if (start && hoverIso) {
      return hoverIso < start
        ? { start: hoverIso, end: start, isPreview: true }
        : { start, end: hoverIso, isPreview: true };
    }
    return { start, end: '', isPreview: false };
  });

  let dayCount = $derived.by(() => {
    const { start, end } = visualRange;
    if (!start || !end) return 0;
    const a = new Date(`${start}T00:00:00`).getTime();
    const b = new Date(`${end}T00:00:00`).getTime();
    return Math.round(Math.abs(b - a) / 86400000) + 1;
  });

  let displayText = $derived.by(() => {
    if (mode !== 'range') return typeof value === 'string' && value ? formatDisplay(value) : '';
    const { start, end } = currentRange;
    if (start && end) return `${formatDisplay(start)} — ${formatDisplay(end)}`;
    if (start) return `${formatDisplay(start)} — ...`;
    return '';
  });

  let useFloating = $derived(floating && Boolean(label));
  let isFloated = $derived(open || Boolean(displayText));
  let isFocused = $derived(open || focused);

  let yearDecadeStart = $derived(Math.floor(viewYear / 12) * 12);
  let yearGrid = $derived(Array.from({ length: 12 }, (_, i) => yearDecadeStart + i));

  let calendarCells = $derived.by(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ day: number | null; iso: string }> = [];
    for (let i = 0; i < firstDay; i++) cells.push({ day: null, iso: '' });
    for (let d = 1; d <= daysInMonth; d++) cells.push({ day: d, iso: toIso(viewYear, viewMonth, d) });
    return cells;
  });

  const syncViewToValue = () => {
    const iso = mode === 'range' ? currentRange.start : typeof value === 'string' ? value : '';
    if (!iso) return;
    const parts = iso.split('-').map(Number);
    if (parts[0]) viewYear = parts[0];
    if (parts[1]) viewMonth = parts[1] - 1;
  };

  const toggleOpen = () => {
    open = !open;
    hoverIso = '';
    if (open) {
      syncViewToValue();
      panel = mode === 'year' ? 'years' : mode === 'month' ? 'months' : 'days';
    }
  };

  const prevNav = () => {
    if (panel === 'years') viewYear -= 12;
    else if (panel === 'months') viewYear -= 1;
    else if (viewMonth === 0) {
      viewMonth = 11;
      viewYear -= 1;
    } else viewMonth -= 1;
  };

  const nextNav = () => {
    if (panel === 'years') viewYear += 12;
    else if (panel === 'months') viewYear += 1;
    else if (viewMonth === 11) {
      viewMonth = 0;
      viewYear += 1;
    } else viewMonth += 1;
  };

  const isRangeStart = (iso: string) => mode === 'range' && Boolean(iso) && visualRange.start === iso;
  const isRangeEnd = (iso: string) => mode === 'range' && Boolean(iso) && visualRange.end === iso;
  const isInRange = (iso: string) => {
    if (!iso || mode !== 'range') return false;
    const { start, end } = visualRange;
    if (!start || !end) return false;
    return iso > start && iso < end;
  };

  const getDayClass = (iso: string) => {
    if (!iso) return 'invisible';
    if (mode !== 'range') {
      return value === iso
        ? 'rounded-md bg-primary text-primary-foreground font-bold'
        : 'rounded-md text-foreground hover:bg-subtle';
    }
    const s = isRangeStart(iso);
    const e = isRangeEnd(iso);
    const mid = isInRange(iso);
    const radiusClass =
      s && e
        ? 'rounded-md'
        : s && visualRange.end
          ? 'rounded-l-md rounded-r-none'
          : e && visualRange.start
            ? 'rounded-r-md rounded-l-none'
            : mid
              ? 'rounded-none'
              : 'rounded-md';
    if (s || e) {
      const op = visualRange.isPreview && hoverIso === iso ? 'opacity-85' : '';
      return `${radiusClass} bg-primary text-primary-foreground font-bold ${op}`;
    }
    if (mid) {
      return `${radiusClass} bg-primary-soft text-primary font-semibold`;
    }
    return `${radiusClass} text-foreground hover:bg-subtle`;
  };

  const pickDay = (iso: string) => {
    if (!iso) return;
    if (mode === 'single') {
      value = iso;
      open = false;
      return;
    }
    const { start, end } = currentRange;
    if (!start || (start && end)) {
      value = { start: iso, end: '' };
      hoverIso = iso;
    } else if (iso < start) {
      value = { start: iso, end: start };
      hoverIso = '';
      open = false;
    } else {
      value = { start, end: iso };
      hoverIso = '';
      open = false;
    }
  };

  const pickMonth = (monthIdx: number) => {
    viewMonth = monthIdx;
    if (mode === 'month') {
      value = `${viewYear}-${String(monthIdx + 1).padStart(2, '0')}`;
      open = false;
      return;
    }
    panel = 'days';
  };

  const pickYear = (year: number) => {
    viewYear = year;
    if (mode === 'year') {
      value = String(year);
      open = false;
      return;
    }
    panel = 'months';
  };

  const applyPreset = (days: number | 'month') => {
    const end = new Date();
    const start =
      days === 'month'
        ? new Date(end.getFullYear(), end.getMonth(), 1)
        : new Date(end.getFullYear(), end.getMonth(), end.getDate() - days);
    const sIso = toIso(start.getFullYear(), start.getMonth(), start.getDate());
    const eIso = toIso(end.getFullYear(), end.getMonth(), end.getDate());
    if (mode === 'range') value = { start: sIso, end: eIso };
    else if (mode === 'month') value = `${end.getFullYear()}-${String(end.getMonth() + 1).padStart(2, '0')}`;
    else if (mode === 'year') value = String(end.getFullYear());
    else value = eIso;
    viewYear = end.getFullYear();
    viewMonth = end.getMonth();
    hoverIso = '';
    open = false;
  };

  const clearVal = (e?: Event) => {
    e?.stopPropagation();
    hoverIso = '';
    value = mode === 'range' ? { start: '', end: '' } : '';
  };

  onMount(() => {
    const handleOutside = (e: MouseEvent) => {
      if (rootEl && !rootEl.contains(e.target as Node)) {
        open = false;
        hoverIso = '';
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  });
</script>

<div bind:this={rootEl} class="relative inline-block w-full">
  {#if !useFloating && label}
    <label for={controlId} class="mb-1.5 block text-xs font-semibold">
      {label}
      {#if required}<span class="text-danger">*</span>{/if}
    </label>
  {/if}
  <div class="relative">
    <div
      bind:this={triggerEl}
      id={controlId}
      role="button"
      tabindex="0"
      class="vexa-input flex w-full cursor-pointer items-center justify-between gap-2 px-3 text-left text-xs {useFloating
        ? 'py-2.5'
        : 'py-2'} {error
        ? 'border-danger ring-danger-soft ring-3'
        : open
          ? 'border-primary ring-primary/30 ring-3'
          : ''}"
      onclick={toggleOpen}
      onfocus={() => (focused = true)}
      onblur={() => (focused = false)}
      onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && toggleOpen()}
    >
      <span class="flex items-center gap-2 truncate">
        <Calendar class="text-muted shrink-0" size={14} strokeWidth={1.75} />
        {#if displayText}
          <span class="font-mono font-medium">{displayText}</span>
        {:else if useFloating && !isFloated}
          <span>&nbsp;</span>
        {:else}
          <span class="text-muted">{placeholder}</span>
        {/if}
      </span>
      {#if displayText}
        <button
          type="button"
          aria-label="Clear date"
          class="text-muted cursor-pointer rounded p-0.5 hover:opacity-80"
          onclick={clearVal}
        >
          <X size={12} />
        </button>
      {/if}
    </div>
    {#if useFloating}
      <label
        for={controlId}
        class="vexa-floating-label"
        data-floated={isFloated ? 'true' : 'false'}
        data-focused={isFocused ? 'true' : 'false'}
        data-error={error ? 'true' : 'false'}
        style={!isFloated ? 'left: 34px' : undefined}
      >
        {label}
        {#if required}<span class="text-danger">*</span>{/if}
      </label>
    {/if}
  </div>
  {#if error}
    <p class="text-danger mt-1 text-[11px] font-medium">{error}</p>
  {/if}

  {#if open}
    <div
      bind:this={panelEl}
      class="vexa-modal-in bg-card shadow-popover border-border fixed z-50 w-72 max-w-[calc(100vw-1rem)] space-y-3 rounded-xl border p-3"
    >
      <div class="border-border flex flex-wrap gap-1 border-b pb-2.5">
        <button
          type="button"
          class="hover:bg-subtle/80 hover:text-foreground bg-subtle cursor-pointer rounded px-2 py-1 text-[11px] font-medium transition-colors"
          onclick={() => applyPreset(0)}
        >
          {mode === 'year' ? 'This Year' : mode === 'month' ? 'This Month' : 'Today'}
        </button>
        {#if mode === 'range'}
          <button
            type="button"
            class="hover:bg-subtle/80 hover:text-foreground bg-subtle cursor-pointer rounded px-2 py-1 text-[11px] font-medium transition-colors"
            onclick={() => applyPreset(6)}
          >
            7D
          </button>
          <button
            type="button"
            class="hover:bg-subtle/80 hover:text-foreground bg-subtle cursor-pointer rounded px-2 py-1 text-[11px] font-medium transition-colors"
            onclick={() => applyPreset(29)}
          >
            30D
          </button>
          <button
            type="button"
            class="hover:bg-subtle/80 hover:text-foreground bg-subtle cursor-pointer rounded px-2 py-1 text-[11px] font-medium transition-colors"
            onclick={() => applyPreset('month')}
          >
            This Month
          </button>
        {/if}
      </div>

      <div class="flex items-center justify-between gap-1">
        <button
          type="button"
          aria-label="Previous"
          class="bg-subtle cursor-pointer rounded-md p-1 transition hover:opacity-80"
          onclick={prevNav}
        >
          <ChevronLeft size={14} />
        </button>

        <div class="flex items-center gap-1">
          {#if panel === 'days'}
            <button
              type="button"
              class="bg-subtle cursor-pointer rounded-md px-2 py-1 text-xs font-semibold transition hover:opacity-80"
              onclick={() => (panel = 'months')}
            >
              {monthNames[viewMonth]}
            </button>
          {/if}
          <button
            type="button"
            class="bg-subtle cursor-pointer rounded-md px-2 py-1 font-mono text-xs font-semibold transition hover:opacity-80"
            onclick={() => (panel = panel === 'years' ? (mode === 'year' ? 'years' : 'months') : 'years')}
          >
            {panel === 'years' ? `${yearDecadeStart}–${yearDecadeStart + 11}` : viewYear}
          </button>
        </div>

        <button
          type="button"
          aria-label="Next"
          class="bg-subtle cursor-pointer rounded-md p-1 transition hover:opacity-80"
          onclick={nextNav}
        >
          <ChevronRight size={14} />
        </button>
      </div>

      {#if panel === 'years'}
        <div class="grid grid-cols-3 gap-1.5">
          {#each yearGrid as yr (yr)}
            <button
              type="button"
              class="cursor-pointer rounded-md py-2 font-mono text-xs transition {(mode === 'year' &&
                value === String(yr)) ||
              viewYear === yr
                ? 'bg-primary text-primary-foreground font-bold'
                : 'bg-subtle text-foreground font-medium'}"
              onclick={() => pickYear(yr)}
            >
              {yr}
            </button>
          {/each}
        </div>
      {:else if panel === 'months'}
        <div class="grid grid-cols-3 gap-1.5">
          {#each monthNames as mName, mIdx (mName)}
            <button
              type="button"
              class="cursor-pointer rounded-md py-2 text-xs transition {(mode === 'month' &&
                value === `${viewYear}-${String(mIdx + 1).padStart(2, '0')}`) ||
              (mode !== 'month' && viewMonth === mIdx)
                ? 'bg-primary text-primary-foreground font-bold'
                : 'bg-subtle text-foreground font-medium'}"
              onclick={() => pickMonth(mIdx)}
            >
              {mName.slice(0, 3)}
            </button>
          {/each}
        </div>
      {:else}
        <div class="text-muted grid grid-cols-7 text-center text-[10px] font-semibold">
          {#each ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as w}
            <span>{w}</span>
          {/each}
        </div>
        <div
          role="grid"
          tabindex="-1"
          class="grid grid-cols-7 gap-x-0 gap-y-1"
          onmouseleave={() => (hoverIso = '')}
        >
          {#each calendarCells as cell, idx (idx)}
            <button
              type="button"
              disabled={!cell.day}
              class="relative flex h-8 w-full cursor-pointer items-center justify-center font-mono text-xs transition-colors duration-100 disabled:cursor-default {getDayClass(
                cell.iso
              )}"
              onmouseenter={() => mode === 'range' && cell.iso && (hoverIso = cell.iso)}
              onclick={() => pickDay(cell.iso)}
            >
              {cell.day ?? ''}
              {#if cell.iso === todayIso && !isRangeStart(cell.iso) && !isRangeEnd(cell.iso) && value !== cell.iso}
                <span class="bg-primary absolute bottom-1 h-1 w-1 rounded-full"></span>
              {/if}
            </button>
          {/each}
        </div>

        {#if mode === 'range'}
          <div class="border-border text-muted flex items-center justify-between border-t pt-2 text-[11px]">
            {#if !currentRange.start}
              <span>Pick start date</span>
            {:else if !currentRange.end}
              <span>{dayCount > 1 ? `${dayCount} days preview` : 'Pick end date'}</span>
            {:else}
              <span class="text-secondary font-mono font-medium">
                {dayCount} day{dayCount > 1 ? 's' : ''} selected
              </span>
            {/if}
            {#if currentRange.start}
              <button
                type="button"
                class="text-primary cursor-pointer font-medium hover:underline"
                onclick={() => clearVal()}
              >
                Reset
              </button>
            {/if}
          </div>
        {/if}
      {/if}
    </div>
  {/if}
</div>
