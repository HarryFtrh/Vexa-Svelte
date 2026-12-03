<script lang="ts">
  import type { Snippet } from 'svelte';
  import { ArrowLeft, Command } from '@lucide/svelte';

  let {
    code,
    title,
    description,
    tone = 'primary',
    actionLabel = 'Back to Dashboard',
    actionTo = '/dashboards/analytics',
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

  const toneTextMap: Record<'primary' | 'warning' | 'danger', string> = {
    primary: 'text-primary',
    warning: 'text-warning',
    danger: 'text-danger'
  };

  let toneTextClass = $derived(toneTextMap[tone]);
</script>

<div class="bg-body text-foreground flex min-h-screen flex-col items-center justify-center px-6 py-12">
  <main class="vexa-page-enter w-full max-w-md">
    <a
      href="/dashboards/analytics"
      class="text-secondary hover:text-foreground inline-flex items-center gap-2 transition-colors"
    >
      <span class="bg-primary text-primary-foreground flex h-6 w-6 items-center justify-center rounded-md">
        <Command size={13} />
      </span>
      <span class="text-sm font-semibold tracking-tight">Vexa</span>
    </a>

    <div class="mt-10">
      <p class="font-mono-num text-sm font-semibold tracking-wide {toneTextClass}">
        {code}
      </p>
      <h1 class="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
      <p class="text-secondary mt-3 text-sm leading-relaxed">
        {description}
      </p>

      {#if children}
        {@render children()}
      {/if}

      {#if actionLabel || actions}
        <div class="mt-7 flex flex-wrap items-center gap-3">
          {#if actionLabel}
            <a
              href={actionTo}
              class="vexa-btn-primary rounded-control inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold"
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
  </main>
</div>
