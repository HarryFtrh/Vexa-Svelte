<script lang="ts">
  import type { Snippet } from 'svelte';
  import { cn } from '#lib/utils/cn';

  let {
    title = '',
    subtitle = '',
    interactive = false,
    hero = false,
    padding = 'md',
    class: className = '',
    actions,
    children
  }: {
    title?: string;
    subtitle?: string;
    interactive?: boolean;
    hero?: boolean;
    padding?: 'none' | 'sm' | 'md';
    class?: string;
    actions?: Snippet;
    children: Snippet;
  } = $props();

  let surfaceClass = $derived(hero ? 'vexa-card-hero' : interactive ? 'vexa-card-interactive' : 'vexa-card');
  let padClass = $derived(padding === 'none' ? 'overflow-hidden' : padding === 'sm' ? 'p-4' : 'p-5 sm:p-6');
</script>

<div class={cn(surfaceClass, padClass, className)}>
  {#if title || actions}
    <div class="border-border/60 mb-4 flex flex-wrap items-center justify-between gap-2 border-b pb-3.5">
      <div>
        {#if title}
          <h2 class="text-foreground text-[15px] font-semibold tracking-tight">{title}</h2>
        {/if}
        {#if subtitle}
          <p class="text-muted mt-0.5 text-xs">{subtitle}</p>
        {/if}
      </div>
      {#if actions}
        <div class="flex max-w-full flex-wrap items-center gap-2">
          {@render actions()}
        </div>
      {/if}
    </div>
  {/if}
  {@render children()}
</div>
