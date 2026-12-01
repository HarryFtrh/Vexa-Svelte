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
    class="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border"
    style="background-color: var(--bg-subtle); border-color: var(--border-color); color: var(--text-muted); box-shadow: var(--shadow-xs)"
  >
    {#if icon}
      {@render icon()}
    {:else}
      <Inbox size={20} strokeWidth={1.75} />
    {/if}
  </div>
  <p class="text-xs font-semibold" style="color: var(--text-primary)">{title}</p>
  {#if description}
    <p class="mt-1 max-w-xs text-[11px] leading-relaxed" style="color: var(--text-muted)">
      {description}
    </p>
  {/if}
  {#if action}
    <div class="mt-4">
      {@render action()}
    </div>
  {/if}
</div>
