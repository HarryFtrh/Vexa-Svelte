<script lang="ts">
  import { ChevronRight, Home } from '@lucide/svelte';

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
      href={homeTo}
      class="flex items-center transition hover:opacity-80"
      style="color: var(--text-muted)"
      aria-label="Home"
    >
      <Home size={13} strokeWidth={1.75} />
    </a>
  {/if}
  {#each items as item, idx (`${item.label}-${idx}`)}
    {#if showHome || idx > 0}
      <ChevronRight size={12} class="shrink-0 opacity-50" style="color: var(--text-muted)" />
    {/if}
    {#if item.to && idx < items.length - 1}
      <a href={item.to} class="font-medium transition hover:underline" style="color: var(--text-secondary)">
        {item.label}
      </a>
    {:else}
      <span
        class="truncate {idx === items.length - 1 ? 'font-semibold' : 'font-medium'}"
        style="color: {idx === items.length - 1 ? 'var(--text-primary)' : 'var(--text-muted)'}"
      >
        {item.label}
      </span>
    {/if}
  {/each}
</nav>
