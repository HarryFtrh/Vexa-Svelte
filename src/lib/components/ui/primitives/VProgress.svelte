<script lang="ts">
  type ProgressTone = 'primary' | 'success' | 'warning' | 'danger' | 'info';

  interface ProgressSegment {
    value: number;
    tone?: ProgressTone;
    label?: string;
  }

  let {
    value = 0,
    max = 100,
    label = '',
    showValue = false,
    tone = 'primary',
    size = 'sm',
    variant = 'linear',
    indeterminate = false,
    segments,
    ringSize = 64,
    strokeWidth = 6
  }: {
    value?: number;
    max?: number;
    label?: string;
    showValue?: boolean;
    tone?: ProgressTone;
    size?: 'sm' | 'md' | 'lg';
    variant?: 'linear' | 'circular';
    indeterminate?: boolean;
    segments?: ProgressSegment[];
    ringSize?: number;
    strokeWidth?: number;
  } = $props();

  let pct = $derived(Math.round(Math.min(100, Math.max(0, (value / (max > 0 ? max : 100)) * 100))));
  let heightClass = $derived(size === 'lg' ? 'h-3' : size === 'md' ? 'h-2' : 'h-1.5');

  let normalizedSegments = $derived.by(() => {
    if (!segments?.length) return [];
    const total = max > 0 ? max : 100;
    return segments.map((s) => ({
      ...s,
      tone: (s.tone ?? 'primary') as ProgressTone,
      widthPct: Math.min(100, Math.max(0, (s.value / total) * 100))
    }));
  });

  let radius = $derived((ringSize - strokeWidth) / 2);
  let circumference = $derived(2 * Math.PI * radius);
  let dashOffset = $derived(circumference * (1 - pct / 100));
</script>

{#if variant === 'circular'}
  <div class="inline-flex flex-col items-center gap-1.5">
    <div
      class="relative inline-flex items-center justify-center"
      style="width: {ringSize}px; height: {ringSize}px"
      role="progressbar"
      aria-valuenow={indeterminate ? undefined : pct}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <svg
        width={ringSize}
        height={ringSize}
        viewBox="0 0 {ringSize} {ringSize}"
        class="-rotate-90 {indeterminate ? 'animate-spin' : ''}"
      >
        <circle
          cx={ringSize / 2}
          cy={ringSize / 2}
          r={radius}
          fill="none"
          stroke-width={strokeWidth}
          style="stroke: var(--bg-subtle)"
        />
        <circle
          cx={ringSize / 2}
          cy={ringSize / 2}
          r={radius}
          fill="none"
          stroke-linecap="round"
          stroke-width={strokeWidth}
          stroke-dasharray={circumference}
          stroke-dashoffset={indeterminate ? circumference * 0.72 : dashOffset}
          class="transition-[stroke-dashoffset] duration-300"
          style="stroke: var(--{tone})"
        />
      </svg>
      {#if showValue && !indeterminate}
        <span class="font-mono-num absolute text-[11px] font-semibold" style="color: var(--text-primary)">
          {pct}%
        </span>
      {/if}
    </div>
    {#if label}
      <span class="text-[11px] font-medium" style="color: var(--text-secondary)">{label}</span>
    {/if}
  </div>
{:else}
  <div class="w-full">
    {#if label || (showValue && !indeterminate)}
      <div class="mb-1.5 flex items-center justify-between text-xs">
        {#if label}
          <span class="font-medium" style="color: var(--text-secondary)">{label}</span>
        {/if}
        {#if showValue && !indeterminate && !normalizedSegments.length}
          <span class="font-mono-num text-[11px] font-semibold" style="color: var(--{tone})">{pct}%</span>
        {/if}
      </div>
    {/if}

    <div
      class="relative w-full overflow-hidden rounded-full {heightClass}"
      style="background-color: var(--bg-subtle)"
      role="progressbar"
      aria-valuenow={indeterminate ? undefined : pct}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      {#if normalizedSegments.length}
        <div class="flex h-full w-full gap-[2px]">
          {#each normalizedSegments as seg, idx (`${seg.label ?? seg.tone}-${idx}`)}
            <div
              class="h-full transition-all duration-300 first:rounded-l-full last:rounded-r-full"
              style="width: {seg.widthPct}%; background-color: var(--{seg.tone})"
              title={seg.label ? `${seg.label}: ${seg.value}%` : undefined}
            ></div>
          {/each}
        </div>
      {:else if indeterminate}
        <div
          class="vexa-progress-indeterminate h-full rounded-full"
          style="background-color: var(--{tone})"
        ></div>
      {:else}
        <div
          class="h-full rounded-full transition-all duration-300 {tone === 'primary'
            ? 'vexa-progress-fill'
            : ''}"
          style="width: {pct}%; {tone !== 'primary' ? `background-color: var(--${tone});` : ''}"
        ></div>
      {/if}
    </div>

    {#if normalizedSegments.some((s) => s.label)}
      <div
        class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]"
        style="color: var(--text-muted)"
      >
        {#each normalizedSegments as seg, idx (`leg-${idx}`)}
          <span class="inline-flex items-center gap-1.5">
            <span class="h-2 w-2 rounded-full" style="background-color: var(--{seg.tone})"></span>
            <span>{seg.label}</span>
            <span class="font-mono-num font-medium" style="color: var(--text-secondary)">{seg.value}%</span>
          </span>
        {/each}
      </div>
    {/if}
  </div>
{/if}
