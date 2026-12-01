<script lang="ts">
  import type { Snippet } from 'svelte';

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
  let padClass = $derived(padding === 'none' ? 'overflow-hidden' : padding === 'sm' ? 'p-4' : 'p-5');
</script>

<div class="{surfaceClass} {padClass} {className}">
  {#if title || actions}
    <div
      class="mb-4 flex flex-wrap items-center justify-between gap-2 border-b pb-3.5"
      style="border-color: color-mix(in srgb, var(--border-color) 85%, transparent)"
    >
      <div>
        {#if title}
          <h2 class="text-sm font-semibold tracking-tight">{title}</h2>
        {/if}
        {#if subtitle}
          <p class="mt-0.5 text-xs" style="color: var(--text-muted)">{subtitle}</p>
        {/if}
      </div>
      {#if actions}
        <div class="flex items-center gap-2">
          {@render actions()}
        </div>
      {/if}
    </div>
  {/if}
  {@render children()}
</div>
