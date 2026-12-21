<script lang="ts">
  import type { Snippet } from 'svelte';
  import VBadge from '#lib/components/ui/primitives/VBadge.svelte';
  import { ArrowUpRight, ArrowDownRight } from '@lucide/svelte';

  let {
    label,
    value,
    subtitle = '',
    delta = '',
    trend = 'up',
    hero = false,
    tone = 'primary',
    icon
  }: {
    label: string;
    value: string | number;
    subtitle?: string;
    delta?: string;
    trend?: 'up' | 'down';
    hero?: boolean;
    tone?: 'primary' | 'success' | 'warning' | 'danger' | 'info';
    icon?: Snippet;
  } = $props();

  const toneIconClass: Record<'primary' | 'success' | 'warning' | 'danger' | 'info', string> = {
    primary: 'bg-primary-soft text-primary border border-primary/25',
    success: 'bg-success-soft text-success border border-success/25',
    warning: 'bg-warning-soft text-warning border border-warning/25',
    danger: 'bg-danger-soft text-danger border border-danger/25',
    info: 'bg-info-soft text-info border border-info/25'
  };

  let iconClass = $derived(
    hero ? 'bg-primary-gradient text-primary-foreground shadow-brand' : toneIconClass[tone]
  );

  const onMove = (e: MouseEvent) => {
    const el = e.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
</script>

<div
  role="presentation"
  class={hero ? 'vexa-card-hero p-5' : 'vexa-card-interactive p-5'}
  onmousemove={onMove}
>
  <div class="flex items-start justify-between gap-3">
    <span class="text-secondary truncate text-xs font-medium">{label}</span>
    {#if icon}
      <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl {iconClass}">
        {@render icon()}
      </span>
    {/if}
  </div>
  <p class="font-mono-num text-foreground mt-4 text-[26px] leading-none font-bold tracking-tight">
    {value}
  </p>
  {#if delta || subtitle}
    <div class="mt-3 flex items-center justify-between gap-2">
      {#if delta}
        <VBadge variant={trend === 'down' ? 'danger' : 'success'}>
          <span class="inline-flex items-center gap-0.5">
            {#if trend === 'down'}
              <ArrowDownRight size={11} />
            {:else}
              <ArrowUpRight size={11} />
            {/if}
            {delta}
          </span>
        </VBadge>
      {/if}
      {#if subtitle}
        <p class="text-muted truncate text-[11px]">{subtitle}</p>
      {/if}
    </div>
  {/if}
</div>
