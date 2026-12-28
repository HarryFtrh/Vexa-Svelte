<script lang="ts">
  import type { Snippet } from 'svelte';
  import { Command, Moon, Sun } from '@lucide/svelte';
  import { themeStore } from '#lib/stores/theme.svelte';

  let {
    title,
    subtitle = '',
    brandLabel = 'Vexa',
    headline = 'Billing, analytics, and your team in one workspace.',
    caption = 'Used by finance and operations teams across Indonesia.',
    maxWidth = 'sm',
    logoIcon,
    children,
    footer
  }: {
    title: string;
    subtitle?: string;
    brandLabel?: string;
    illustration?: string;
    headline?: string;
    caption?: string;
    maxWidth?: 'sm' | 'md';
    logoIcon?: Snippet;
    children: Snippet;
    footer?: Snippet;
  } = $props();

  let isDark = $derived(themeStore.config.mode === 'dark');

  const previewMetrics = [
    { label: 'Revenue', value: '$84.2k' },
    { label: 'Invoices', value: '1,284' },
    { label: 'Overdue', value: '$3.1k' }
  ];

  const previewBars = [38, 52, 44, 68, 58, 80, 72, 92, 66, 84];
</script>

<div class="text-foreground grid min-h-screen md:grid-cols-2">
  <!-- Left Product Preview Panel -->
  <div class="border-border bg-body hidden flex-col justify-between border-r p-8 md:flex lg:p-10">
    <div class="flex items-center gap-2">
      <div class="bg-primary text-primary-foreground grid h-7 w-7 place-items-center rounded-lg">
        {#if logoIcon}
          {@render logoIcon()}
        {:else}
          <Command size={15} />
        {/if}
      </div>
      <span class="text-[15px] font-bold tracking-tight">{brandLabel}</span>
    </div>

    <div class="flex justify-center" aria-hidden="true">
      <div class="bg-card border-border shadow-surface w-full max-w-md overflow-hidden rounded-xl border">
        <div class="border-border flex items-center justify-between border-b px-4 py-2.5 text-xs">
          <span class="font-semibold">Analytics</span>
          <span class="text-muted">Last 30 days</span>
        </div>
        <div class="grid grid-cols-3 gap-3 p-4">
          {#each previewMetrics as metric (metric.label)}
            <div class="border-border rounded-lg border p-2.5">
              <p class="text-muted text-xs">{metric.label}</p>
              <p class="font-mono-num mt-1 text-[15px] font-bold">{metric.value}</p>
            </div>
          {/each}
        </div>
        <div class="flex h-24 items-end gap-1.5 px-4 pb-4">
          {#each previewBars as height, i (i)}
            <div
              class="bg-primary flex-1 rounded-t {i === 7 ? 'opacity-100' : 'opacity-35'}"
              style="height: {height}%"
            ></div>
          {/each}
        </div>
      </div>
    </div>

    <div>
      <p class="text-[17px] font-semibold tracking-tight">{headline}</p>
      {#if caption}
        <p class="text-muted mt-1.5 text-xs">{caption}</p>
      {/if}
    </div>
  </div>

  <!-- Right Auth Form Panel -->
  <div class="bg-card relative flex items-center justify-center px-6 py-10">
    <button
      type="button"
      class="vexa-btn-press vexa-focus-ring text-muted hover:bg-subtle hover:text-foreground absolute top-5 right-5 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors"
      aria-label="Toggle color theme"
      title={`Theme: ${themeStore.config.mode}`}
      onclick={() => themeStore.cycleMode()}
    >
      {#if isDark}
        <Sun size={17} />
      {:else}
        <Moon size={17} />
      {/if}
    </button>

    <div class="vexa-page-enter w-full {maxWidth === 'md' ? 'max-w-[400px]' : 'max-w-[360px]'}">
      <!-- Mobile Brand Mark -->
      <div class="mb-8 flex items-center gap-2 md:hidden">
        <div class="bg-primary text-primary-foreground grid h-7 w-7 place-items-center rounded-lg">
          {#if logoIcon}
            {@render logoIcon()}
          {:else}
            <Command size={15} />
          {/if}
        </div>
        <span class="text-[15px] font-bold tracking-tight">{brandLabel}</span>
      </div>

      <div>
        <h1 class="text-[22px] font-semibold tracking-tight">{title}</h1>
        {#if subtitle}
          <p class="text-secondary mt-1 text-[13px]">{subtitle}</p>
        {/if}
      </div>

      <div class="mt-6 space-y-5">
        {@render children()}
      </div>

      {#if footer}
        <div class="text-secondary mt-6 text-center text-xs">
          {@render footer()}
        </div>
      {/if}
    </div>
  </div>
</div>
