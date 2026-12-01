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

  let iconStyle = $derived(
    hero
      ? 'background: var(--primary-gradient); color: var(--primary-foreground); box-shadow: var(--shadow-primary);'
      : `background-color: var(--${tone}-soft); color: var(--${tone}); border: 1px solid color-mix(in srgb, var(--${tone}) 26%, transparent);`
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
  <div class="flex items-center justify-between gap-2">
    <div class="flex min-w-0 items-center gap-2">
      {#if icon}
        <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md" style={iconStyle}>
          {@render icon()}
        </span>
      {/if}
      <span class="truncate text-xs font-medium" style="color: var(--text-secondary)">{label}</span>
    </div>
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
  </div>
  <p class="font-mono-num mt-3.5 text-2xl font-bold tracking-tight">{value}</p>
  {#if subtitle}
    <p class="mt-1 text-[11px]" style="color: var(--text-muted)">{subtitle}</p>
  {/if}
</div>
