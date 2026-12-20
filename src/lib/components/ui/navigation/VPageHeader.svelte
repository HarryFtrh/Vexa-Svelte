<script lang="ts">
  import type { Snippet } from 'svelte';

  let {
    title,
    subtitle = '',
    badge = '',
    live = false,
    actions
  }: {
    title: string;
    subtitle?: string;
    badge?: string;
    live?: boolean;
    actions?: Snippet;
  } = $props();
</script>

<div class="flex flex-wrap items-end justify-between gap-3">
  <div class="min-w-0">
    <div class="flex flex-wrap items-center gap-2">
      <h1 class="text-lg font-bold tracking-tight sm:text-xl">{title}</h1>
      {#if badge}
        <span
          class="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-medium {live
            ? 'bg-success-soft text-success'
            : 'bg-primary-soft text-primary'}"
        >
          {#if live}
            <span class="vexa-pulse-dot h-1.5 w-1.5"></span>
          {/if}
          {badge}
        </span>
      {/if}
    </div>
    {#if subtitle}
      <p class="text-muted mt-0.5 text-xs">{subtitle}</p>
    {/if}
  </div>
  {#if actions}
    <div class="flex flex-wrap items-center gap-2">
      {@render actions()}
    </div>
  {/if}
</div>
