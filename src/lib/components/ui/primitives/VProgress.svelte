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

  const strokeToneClass: Record<ProgressTone, string> = {
    primary: 'stroke-primary',
    success: 'stroke-success',
    warning: 'stroke-warning',
    danger: 'stroke-danger',
    info: 'stroke-info'
  };

  const textToneClass: Record<ProgressTone, string> = {
    primary: 'text-primary',
    success: 'text-success',
    warning: 'text-warning',
    danger: 'text-danger',
    info: 'text-info'
  };

  const bgToneClass: Record<ProgressTone, string> = {
    primary: 'bg-primary',
    success: 'bg-success',
    warning: 'bg-warning',
    danger: 'bg-danger',
    info: 'bg-info'
  };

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
          class="stroke-subtle"
          cx={ringSize / 2}
          cy={ringSize / 2}
          r={radius}
          fill="none"
          stroke-width={strokeWidth}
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
          class="transition-[stroke-dashoffset] duration-300 {strokeToneClass[tone]}"
        />
      </svg>
      {#if showValue && !indeterminate}
        <span class="font-mono-num text-foreground absolute text-[11px] font-semibold">
          {pct}%
        </span>
      {/if}
    </div>
    {#if label}
      <span class="text-secondary text-[11px] font-medium">{label}</span>
    {/if}
  </div>
{:else}
  <div class="w-full">
    {#if label || (showValue && !indeterminate)}
      <div class="mb-1.5 flex items-center justify-between text-xs">
        {#if label}
          <span class="text-secondary font-medium">{label}</span>
        {/if}
        {#if showValue && !indeterminate && !normalizedSegments.length}
          <span class="font-mono-num text-[11px] font-semibold {textToneClass[tone]}">{pct}%</span>
        {/if}
      </div>
    {/if}

    <div
      class="relative w-full overflow-hidden rounded-full {heightClass} bg-subtle"
      role="progressbar"
      aria-valuenow={indeterminate ? undefined : pct}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      {#if normalizedSegments.length}
        <div class="flex h-full w-full gap-[2px]">
          {#each normalizedSegments as seg, idx (`${seg.label ?? seg.tone}-${idx}`)}
            <div
              class="h-full transition-all duration-300 first:rounded-l-full last:rounded-r-full {bgToneClass[
                seg.tone
              ]}"
              style="width: {seg.widthPct}%"
              title={seg.label ? `${seg.label}: ${seg.value}%` : undefined}
            ></div>
          {/each}
        </div>
      {:else if indeterminate}
        <div class="vexa-progress-indeterminate h-full rounded-full {bgToneClass[tone]}"></div>
      {:else}
        <div
          class="h-full rounded-full transition-all duration-300 {tone === 'primary'
            ? 'vexa-progress-fill'
            : bgToneClass[tone]}"
          style="width: {pct}%"
        ></div>
      {/if}
    </div>

    {#if normalizedSegments.some((s) => s.label)}
      <div class="text-muted mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
        {#each normalizedSegments as seg, idx (`leg-${idx}`)}
          <span class="inline-flex items-center gap-1.5">
            <span class="h-2 w-2 rounded-full {bgToneClass[seg.tone]}"></span>
            <span>{seg.label}</span>
            <span class="font-mono-num text-secondary font-medium">{seg.value}%</span>
          </span>
        {/each}
      </div>
    {/if}
  </div>
{/if}
