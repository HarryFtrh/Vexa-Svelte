<script lang="ts">
  import type { Snippet } from 'svelte';
  import { Inbox } from '@lucide/svelte';

  let {
    title,
    description = '',
    icon,
    action
  }: {
    title: string;
    description?: string;
    icon?: Snippet;
    action?: Snippet;
  } = $props();
</script>

<div class="flex flex-col items-center justify-center px-4 py-10 text-center">
  <div
    class="bg-subtle border-border text-muted mb-3 flex h-11 w-11 items-center justify-center rounded-xl border"
    style="box-shadow: var(--shadow-xs)"
  >
    {#if icon}
      {@render icon()}
    {:else}
      <Inbox size={20} strokeWidth={1.75} />
    {/if}
  </div>
  <p class="text-foreground text-xs font-semibold">{title}</p>
  {#if description}
    <p class="text-muted mt-1 max-w-xs text-[11px] leading-relaxed">
      {description}
    </p>
  {/if}
  {#if action}
    <div class="mt-4">
      {@render action()}
    </div>
  {/if}
</div>
