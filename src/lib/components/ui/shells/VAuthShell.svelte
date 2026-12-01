<script lang="ts">
  import type { Snippet } from 'svelte';
  import { Command } from '@lucide/svelte';

  let {
    title,
    subtitle = '',
    brandLabel = 'Vexa Studio',
    maxWidth = 'md',
    logoIcon,
    children,
    footer
  }: {
    title: string;
    subtitle?: string;
    brandLabel?: string;
    maxWidth?: 'sm' | 'md';
    logoIcon?: Snippet;
    children: Snippet;
    footer?: Snippet;
  } = $props();
</script>

<div
  class="flex min-h-screen items-center justify-center p-6"
  style="
    background-color: var(--bg-body);
    color: var(--text-primary);
    background-image: radial-gradient(circle, color-mix(in srgb, var(--border-strong) 40%, transparent) 1px, transparent 1px);
    background-size: 24px 24px;
  "
>
  <div class="vexa-page-enter vexa-card w-full space-y-6 p-8 {maxWidth === 'sm' ? 'max-w-sm' : 'max-w-md'}">
    <div class="flex items-center gap-2.5">
      <div
        class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
        style="background: var(--primary); color: var(--primary-foreground); box-shadow: var(--shadow-primary)"
      >
        {#if logoIcon}
          {@render logoIcon()}
        {:else}
          <Command size={18} />
        {/if}
      </div>
      <span class="text-base font-bold tracking-tight">{brandLabel}</span>
    </div>

    <div>
      <h1 class="text-xl font-bold tracking-tight">{title}</h1>
      {#if subtitle}
        <p class="mt-1 text-xs leading-relaxed" style="color: var(--text-muted)">{subtitle}</p>
      {/if}
    </div>

    {@render children()}

    {#if footer}
      <div class="pt-1 text-center text-xs" style="color: var(--text-secondary)">
        {@render footer()}
      </div>
    {/if}
  </div>
</div>
