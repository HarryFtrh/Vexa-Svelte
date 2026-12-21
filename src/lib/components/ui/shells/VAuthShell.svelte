<script lang="ts">
  import type { Snippet } from 'svelte';
  import { Command, Moon, Sun } from '@lucide/svelte';
  import { themeStore } from '#lib/stores/theme.svelte';

  let {
    title,
    subtitle = '',
    brandLabel = 'Vexa',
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
</script>

<div
  class="bg-body text-foreground relative flex min-h-screen flex-col items-center justify-center px-4 py-10 sm:px-6"
>
  <!-- Quiet Theme Switcher -->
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

  <div class="vexa-page-enter w-full {maxWidth === 'md' ? 'max-w-[440px]' : 'max-w-[400px]'}">
    <!-- Minimal Brand Mark -->
    <div class="mb-6 flex items-center justify-center gap-2.5">
      <div class="bg-primary text-primary-foreground flex h-8 w-8 items-center justify-center rounded-lg">
        {#if logoIcon}
          {@render logoIcon()}
        {:else}
          <Command size={16} />
        {/if}
      </div>
      <span class="text-base font-bold tracking-tight">{brandLabel}</span>
    </div>

    <!-- Clean Centered Auth Card -->
    <div class="vexa-card rounded-2xl p-6 sm:p-8">
      <div class="mb-6">
        <h1 class="text-xl font-semibold tracking-tight">{title}</h1>
        {#if subtitle}
          <p class="text-muted mt-1 text-[13px] leading-relaxed">{subtitle}</p>
        {/if}
      </div>

      <div class="space-y-5">
        {@render children()}
      </div>
    </div>

    <!-- Quiet Footer -->
    {#if footer}
      <div class="text-secondary mt-5 text-center text-xs">
        {@render footer()}
      </div>
    {/if}
    <p class="text-muted mt-6 text-center text-[11px]">&copy; 2026 {brandLabel}</p>
  </div>
</div>
