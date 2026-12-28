<script lang="ts">
  import type { Snippet } from 'svelte';

  let {
    label,
    value,
    subtitle = '',
    delta = '',
    trend = 'up',
    hero = false,
    tone = 'primary',
    sparkline,
    icon
  }: {
    label: string;
    value: string | number;
    subtitle?: string;
    delta?: string;
    trend?: 'up' | 'down';
    hero?: boolean;
    tone?: 'primary' | 'success' | 'warning' | 'danger' | 'info';
    sparkline?: number[];
    icon?: Snippet;
  } = $props();

  const toneIconClass: Record<'primary' | 'success' | 'warning' | 'danger' | 'info', string> = {
    primary: 'bg-primary-soft text-primary',
    success: 'bg-success-soft text-success',
    warning: 'bg-warning-soft text-warning',
    danger: 'bg-danger-soft text-danger',
    info: 'bg-info-soft text-info'
  };

  let iconClass = $derived(
    hero ? 'bg-primary-gradient text-primary-foreground shadow-brand' : toneIconClass[tone]
  );

  let sparkPath = $derived.by(() => {
    if (sparkline && sparkline.length >= 2) {
      const min = Math.min(...sparkline);
      const max = Math.max(...sparkline);
      const span = max - min || 1;
      const stepX = 68 / (sparkline.length - 1);
      return sparkline
        .map((v, i) => {
          const x = (2 + i * stepX).toFixed(1);
          const y = (max === min ? 14 : 24 - ((v - min) / span) * 20).toFixed(1);
          return `${i === 0 ? 'M' : 'L'}${x} ${y}`;
        })
        .join(' ');
    }
    if (!/^[+-]/.test(delta.trim())) return '';
    const base = trend === 'down' ? [6, 9, 8, 15, 13, 20, 24] : [22, 19, 21, 13, 15, 7, 4];
    const offset = (label.length % 3) - 1;
    return base
      .map((y, i) => {
        const jitter = i === 0 || i === base.length - 1 ? 0 : offset * (i % 2 === 0 ? 1.5 : -1.5);
        const clampedY = Math.max(4, Math.min(24, y + jitter));
        const x = (2 + (i * 68) / (base.length - 1)).toFixed(1);
        return `${i === 0 ? 'M' : 'L'}${x} ${clampedY.toFixed(1)}`;
      })
      .join(' ');
  });
</script>

<div class={hero ? 'vexa-card-hero p-5' : 'vexa-card-interactive p-5'}>
  <div class="flex items-center justify-between gap-3">
    <span class="text-secondary truncate text-xs font-medium">{label}</span>
    {#if icon}
      <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg {iconClass}">
        {@render icon()}
      </span>
    {/if}
  </div>
  <div class="mt-3 flex items-end justify-between gap-3">
    <div class="min-w-0">
      <p class="font-mono-num text-foreground text-2xl leading-none font-bold tracking-tight">
        {value}
      </p>
      {#if delta || subtitle}
        <div class="mt-2 flex items-center gap-1.5 text-xs">
          {#if delta}
            <span
              class="font-mono-num shrink-0 font-semibold {trend === 'down' ? 'text-danger' : 'text-success'}"
            >
              {delta}
            </span>
          {/if}
          {#if subtitle}
            <span class="text-muted truncate">{subtitle}</span>
          {/if}
        </div>
      {/if}
    </div>
    {#if sparkPath}
      <svg width="72" height="28" viewBox="0 0 72 28" fill="none" class="shrink-0" aria-hidden="true">
        <path
          d={sparkPath}
          stroke={trend === 'down' ? 'var(--danger)' : 'var(--success)'}
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    {/if}
  </div>
</div>
