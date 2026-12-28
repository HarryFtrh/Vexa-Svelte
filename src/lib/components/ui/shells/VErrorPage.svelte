<script lang="ts">
  import type { Snippet } from 'svelte';
  import { Command, Moon, Sun } from '@lucide/svelte';
  import { themeStore } from '#lib/stores/theme.svelte';
  import { withBase } from '#lib/utils/paths';

  let {
    code,
    title,
    description,
    actionLabel = 'Back to dashboard',
    actionTo = '/dashboards/analytics',
    children,
    actions,
    footer
  }: {
    code: string;
    badge?: string;
    title: string;
    description: string;
    illustration?: string;
    illustrationAlt?: string;
    tone?: 'primary' | 'warning' | 'danger';
    actionLabel?: string;
    actionTo?: string;
    icon?: Snippet;
    children?: Snippet;
    actions?: Snippet;
    footer?: Snippet;
  } = $props();

  let isDark = $derived(themeStore.config.mode === 'dark');
</script>

<div
  class="bg-body text-foreground relative flex min-h-dvh flex-col items-center justify-center px-6 pt-16 pb-10 sm:pt-10"
>
  <a
    href={withBase('/dashboards/analytics')}
    class="vexa-focus-ring absolute top-5 left-6 inline-flex items-center gap-2 rounded-lg"
  >
    <span class="bg-primary text-primary-foreground grid h-7 w-7 place-items-center rounded-lg">
      <Command size={15} />
    </span>
    <span class="text-[15px] font-bold tracking-tight">Vexa</span>
  </a>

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

  <div class="vexa-page-enter w-full max-w-[440px] space-y-5 text-center">
    <p class="font-mono-num text-muted text-[56px] leading-none font-bold tracking-tight opacity-55">
      {code}
    </p>

    <div>
      <h1 class="text-[22px] font-semibold tracking-tight">{title}</h1>
      <p class="text-secondary mt-1.5 text-[13px] leading-relaxed">{description}</p>
    </div>

    {#if children}
      {@render children()}
    {/if}

    {#if actionLabel || actions}
      <div class="flex flex-wrap justify-center gap-2.5">
        {#if actionLabel}
          <a
            href={withBase(actionTo)}
            class="vexa-btn-primary vexa-btn-press vexa-focus-ring inline-flex h-10 items-center justify-center rounded-lg px-4 text-[13px] font-semibold"
          >
            {actionLabel}
          </a>
        {/if}
        {#if actions}
          {@render actions()}
        {/if}
      </div>
    {/if}

    {#if footer}
      <div class="text-primary text-xs font-medium">
        {@render footer()}
      </div>
    {/if}
  </div>
</div>
