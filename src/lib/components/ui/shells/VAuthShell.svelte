<script lang="ts">
  import type { Snippet } from 'svelte';
  import { Command, Moon, Sun } from '@lucide/svelte';
  import { themeStore } from '#lib/stores/theme.svelte';

  let {
    title,
    subtitle = '',
    brandLabel = 'Vexa',
    headline = 'Billing, analytics, and your team in one calm workspace.',
    caption = 'Built for finance and operations teams who value speed and clarity.',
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

<div class="text-foreground grid min-h-dvh md:grid-cols-2">
  <!-- Left Editorial Panel -->
  <aside
    class="hidden flex-col justify-between border-r border-white/10 bg-[#181b28] p-10 text-[#eef0fa] md:flex lg:p-14"
  >
    <div class="flex items-center gap-2.5">
      <div class="bg-primary text-primary-foreground grid h-8 w-8 place-items-center rounded-lg">
        {#if logoIcon}
          {@render logoIcon()}
        {:else}
          <Command size={16} />
        {/if}
      </div>
      <span class="text-base font-bold tracking-tight text-white">{brandLabel}</span>
    </div>

    <div class="max-w-md space-y-4">
      <blockquote class="text-2xl leading-snug font-semibold tracking-tight text-white lg:text-[28px]">
        &ldquo;{headline}&rdquo;
      </blockquote>
      {#if caption}
        <p class="text-sm leading-relaxed text-white/60">{caption}</p>
      {/if}
    </div>

    <p class="text-xs text-white/40">&copy; 2026 {brandLabel}</p>
  </aside>

  <!-- Right Auth Form Panel -->
  <main class="bg-card relative flex items-center justify-center px-6 pt-16 pb-10 md:pt-10">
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
  </main>
</div>
