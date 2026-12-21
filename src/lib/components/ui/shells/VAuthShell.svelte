<script lang="ts">
  import type { Snippet } from 'svelte';
  import { Command, Moon, ShieldCheck, Sun } from '@lucide/svelte';
  import { withBase } from '#lib/utils/paths';
  import { themeStore } from '#lib/stores/theme.svelte';

  let {
    title,
    subtitle = '',
    brandLabel = 'Vexa',
    illustration = '/illustrations/auth-showcase.webp',
    headline = 'Calm control for complex operations.',
    caption = 'Analytics, billing, and team management in one clean workspace.',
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

<div class="bg-body text-foreground grid min-h-screen grid-cols-1 lg:grid-cols-12">
  <!-- Editorial Showcase Left Panel -->
  <div
    class="vexa-auth-mesh border-border/80 relative hidden flex-col justify-between overflow-hidden border-r p-10 lg:col-span-7 lg:flex xl:p-14"
  >
    <div class="relative z-10 flex items-center justify-between">
      <div class="flex items-center gap-2.5">
        <div
          class="bg-primary-gradient text-primary-foreground shadow-brand flex h-9 w-9 items-center justify-center rounded-xl"
        >
          {#if logoIcon}
            {@render logoIcon()}
          {:else}
            <Command size={17} />
          {/if}
        </div>
        <span class="text-base font-bold tracking-tight">{brandLabel}</span>
        <span
          class="border-border/80 bg-card/80 text-secondary rounded-full border px-2.5 py-0.5 text-[11px] font-medium backdrop-blur-sm"
        >
          Enterprise Suite
        </span>
      </div>
      <span class="text-muted font-mono text-[11px]">Workspace Console</span>
    </div>

    <div class="relative z-10 mx-auto my-auto w-full max-w-lg space-y-7 py-8">
      <div class="relative">
        <div
          class="bg-card/75 overflow-hidden rounded-2xl border border-white/15 p-2 shadow-2xl backdrop-blur-md"
        >
          <img src={withBase(illustration)} alt={title} class="aspect-[4/3] w-full rounded-xl object-cover" />
        </div>

        <!-- Floating Trust / Metric Pills -->
        <div
          class="border-border/80 bg-card/90 text-foreground absolute -top-3.5 right-4 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-semibold shadow-lg backdrop-blur-md"
        >
          <span class="bg-success h-2 w-2 rounded-full"></span>
          <span>99.99% Uptime SLA</span>
        </div>

        <div
          class="border-border/80 bg-card/90 text-foreground absolute -bottom-3.5 left-4 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold shadow-lg backdrop-blur-md"
        >
          <ShieldCheck size={13} class="text-primary" />
          <span>SOC 2 &middot; RBAC Ready</span>
        </div>
      </div>

      <div class="space-y-2 pt-2">
        <h2 class="text-2xl leading-snug font-bold tracking-tight xl:text-3xl">{headline}</h2>
        <p class="text-secondary text-sm leading-relaxed">{caption}</p>
      </div>
    </div>

    <div class="text-muted relative z-10 flex items-center justify-between text-[11px]">
      <span>&copy; 2026 Vexa Systems</span>
      <span class="font-mono">SOC 2 Type II &middot; SSO Ready</span>
    </div>
  </div>

  <!-- Right Auth Form Panel -->
  <div class="bg-card relative flex items-center justify-center p-6 sm:p-12 lg:col-span-5">
    <button
      type="button"
      class="vexa-focus-ring text-secondary hover:bg-subtle hover:text-foreground absolute top-5 right-5 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors"
      aria-label="Toggle color theme"
      title={`Theme: ${themeStore.config.mode} (click to switch)`}
      onclick={() => themeStore.cycleMode()}
    >
      {#if isDark}
        <Sun size={17} />
      {:else}
        <Moon size={17} />
      {/if}
    </button>

    <div class="vexa-page-enter w-full space-y-6 {maxWidth === 'md' ? 'max-w-md' : 'max-w-[400px]'}">
      <div class="flex items-center gap-2.5 lg:hidden">
        <div
          class="bg-primary-gradient text-primary-foreground shadow-brand flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
        >
          {#if logoIcon}
            {@render logoIcon()}
          {:else}
            <Command size={17} />
          {/if}
        </div>
        <span class="text-base font-bold tracking-tight">{brandLabel}</span>
      </div>

      <div>
        <h1 class="text-2xl font-bold tracking-tight">{title}</h1>
        {#if subtitle}
          <p class="text-secondary mt-1.5 text-[13px] leading-relaxed">{subtitle}</p>
        {/if}
      </div>

      {@render children()}

      {#if footer}
        <div class="text-secondary pt-1 text-center text-xs">
          {@render footer()}
        </div>
      {/if}
    </div>
  </div>
</div>
