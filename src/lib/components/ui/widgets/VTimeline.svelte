<script lang="ts">
  import VBadge from '../primitives/VBadge.svelte';

  interface TimelineEntry {
    id?: string;
    title: string;
    description?: string;
    time: string;
    tone?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
    badge?: string;
    meta?: string;
  }

  let { items }: { items: TimelineEntry[] } = $props();

  const dotColor = (tone?: TimelineEntry['tone']) => {
    if (!tone || tone === 'neutral') return 'var(--border-strong)';
    return `var(--${tone})`;
  };
</script>

<ol class="relative space-y-4">
  {#each items as item, idx (item.id ?? `${item.title}-${idx}`)}
    <li class="relative flex gap-3.5">
      <div class="relative flex flex-col items-center">
        <span
          class="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ring-4"
          style="background-color: {dotColor(item.tone)}; --tw-ring-color: var(--bg-card)"
        ></span>
        {#if idx < items.length - 1}
          <span class="mt-1 w-px flex-1" style="background-color: var(--border-color)"></span>
        {/if}
      </div>
      <div class="min-w-0 flex-1 pb-1">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-2">
            <p class="text-foreground text-xs font-semibold">{item.title}</p>
            {#if item.badge}
              <VBadge variant={item.tone ?? 'neutral'}>{item.badge}</VBadge>
            {/if}
          </div>
          <span class="font-mono-num text-muted shrink-0 text-[11px]">
            {item.time}
          </span>
        </div>
        {#if item.description}
          <p class="text-secondary mt-0.5 text-xs leading-relaxed">
            {item.description}
          </p>
        {/if}
        {#if item.meta}
          <p class="text-muted mt-1 font-mono text-[11px]">{item.meta}</p>
        {/if}
      </div>
    </li>
  {/each}
</ol>
