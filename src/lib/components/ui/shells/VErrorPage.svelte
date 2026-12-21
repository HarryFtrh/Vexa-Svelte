<script lang="ts">
  import type { Snippet } from 'svelte';
  import { ArrowLeft, Command } from '@lucide/svelte';
  import { withBase } from '#lib/utils/paths';

  let {
    code,
    badge = '',
    title,
    description,
    illustration = '',
    illustrationAlt = '',
    tone = 'primary',
    actionLabel = 'Back to Dashboard',
    actionTo = '/dashboards/analytics',
    icon,
    children,
    actions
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
  } = $props();

  const toneClassMap: Record<'primary' | 'warning' | 'danger', string> = {
    primary: 'bg-primary-soft text-primary',
    warning: 'bg-warning-soft text-warning',
    danger: 'bg-danger-soft text-danger'
  };

  let toneClass = $derived(toneClassMap[tone]);
</script>

<div
  class="vexa-auth-mesh text-foreground flex min-h-screen flex-col items-center justify-center p-6 sm:p-10"
>
  <div class="vexa-page-enter w-full max-w-4xl space-y-5">
    <!-- Quiet Top Brand Bar -->
    <div class="flex items-center justify-between px-1">
      <a href={withBase('/dashboards/analytics')} class="inline-flex items-center gap-2.5">
        <span
          class="bg-primary-gradient text-primary-foreground shadow-brand flex h-8 w-8 items-center justify-center rounded-xl"
        >
          <Command size={15} />
        </span>
        <span class="text-sm font-bold tracking-tight">Vexa</span>
      </a>
      <span
        class="border-border/80 bg-card/80 text-muted rounded-full border px-3 py-1 font-mono text-[11px] backdrop-blur-sm"
      >
        HTTP {code}{#if badge}
          &middot; {badge}{/if}
      </span>
    </div>

    <!-- Editorial 2-Column Studio Card -->
    <div class="vexa-card grid grid-cols-1 overflow-hidden rounded-2xl shadow-xl md:grid-cols-12">
      <!-- Left Artwork Panel -->
      <div
        class="border-border/70 bg-subtle/70 relative flex items-center justify-center border-b md:col-span-6 md:border-r md:border-b-0"
      >
        {#if illustration}
          <img
            src={withBase(illustration)}
            alt={illustrationAlt || title}
            class="aspect-[4/3] h-full w-full object-cover"
          />
        {:else if icon}
          <div class="flex flex-col items-center justify-center p-12">
            <div class="flex h-16 w-16 items-center justify-center rounded-2xl {toneClass}">
              {@render icon()}
            </div>
          </div>
        {/if}
      </div>

      <!-- Right Copy & Actions Panel -->
      <div class="flex flex-col justify-center p-8 sm:p-10 md:col-span-6">
        {#if badge}
          <div
            class="inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold {toneClass}"
          >
            {#if icon}
              {@render icon()}
            {/if}
            <span>{badge}</span>
          </div>
        {/if}

        <p
          class="font-mono-num text-foreground mt-4 text-5xl leading-none font-extrabold tracking-tight sm:text-6xl"
        >
          {code}
        </p>
        <h1 class="text-foreground mt-3 text-xl font-bold tracking-tight">{title}</h1>
        <p class="text-secondary mt-2 text-sm leading-relaxed">
          {description}
        </p>

        {#if children}
          {@render children()}
        {/if}

        {#if actionLabel || actions}
          <div class="mt-7 flex flex-wrap items-center gap-2.5">
            {#if actionLabel}
              <a
                href={withBase(actionTo)}
                class="vexa-btn-primary vexa-btn-press vexa-focus-ring inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold"
              >
                <ArrowLeft size={14} />
                {actionLabel}
              </a>
            {/if}
            {#if actions}
              {@render actions()}
            {/if}
          </div>
        {/if}
      </div>
    </div>
  </div>
</div>
