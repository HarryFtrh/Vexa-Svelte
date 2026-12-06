<script lang="ts">
  import { ChevronRight, Home } from '@lucide/svelte';
  import { withBase } from '#lib/utils/paths';

  interface BreadcrumbItem {
    label: string;
    to?: string;
  }

  let {
    items,
    homeTo = '/dashboards/analytics',
    showHome = true
  }: {
    items: BreadcrumbItem[];
    homeTo?: string;
    showHome?: boolean;
  } = $props();
</script>

<nav aria-label="Breadcrumb" class="flex items-center gap-1.5 text-xs">
  {#if showHome}
    <a
      href={withBase(homeTo)}
      class="text-muted flex items-center transition hover:opacity-80"
      aria-label="Home"
    >
      <Home size={13} strokeWidth={1.75} />
    </a>
  {/if}
  {#each items as item, idx (`${item.label}-${idx}`)}
    {#if showHome || idx > 0}
      <ChevronRight size={12} class="text-muted shrink-0 opacity-50" />
    {/if}
    {#if item.to && idx < items.length - 1}
      <a href={withBase(item.to)} class="text-secondary font-medium transition hover:underline">
        {item.label}
      </a>
    {:else}
      <span
        class="truncate {idx === items.length - 1
          ? 'text-foreground font-semibold'
          : 'text-muted font-medium'}"
      >
        {item.label}
      </span>
    {/if}
  {/each}
</nav>
