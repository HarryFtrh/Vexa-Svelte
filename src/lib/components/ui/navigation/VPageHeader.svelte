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
  <div>
    <div class="flex items-center gap-2">
      <h1 class="text-xl font-bold tracking-tight">{title}</h1>
      {#if badge}
        <span
          class="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-medium"
          style={live
            ? 'background-color: var(--success-soft); color: var(--success);'
            : 'background-color: var(--primary-soft); color: var(--primary);'}
        >
          {#if live}
            <span class="vexa-pulse-dot" style="width: 6px; height: 6px"></span>
          {/if}
          {badge}
        </span>
      {/if}
    </div>
    {#if subtitle}
      <p class="mt-0.5 text-xs" style="color: var(--text-muted)">{subtitle}</p>
    {/if}
  </div>
  {#if actions}
    <div class="flex flex-wrap items-center gap-2">
      {@render actions()}
    </div>
  {/if}
</div>
