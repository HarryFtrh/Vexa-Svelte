<script lang="ts">
  import { Check } from '@lucide/svelte';

  export interface VStepItem {
    title: string;
    description?: string;
  }

  let {
    steps,
    current,
    completed = false,
    clickable = false,
    onselect
  }: {
    steps: VStepItem[];
    current: number;
    completed?: boolean;
    clickable?: boolean;
    onselect?: (step: number) => void;
  } = $props();
</script>

<div
  class="grid grid-cols-1 gap-4 border-b pb-5 sm:grid-cols-2 md:grid-cols-[repeat(var(--stepper-cols),minmax(0,1fr))]"
  style="border-color: var(--border-color); --stepper-cols: {Math.max(1, steps.length)}"
>
  {#each steps as s, idx (s.title)}
    {@const active = current >= idx + 1 || completed}
    {@const done = current > idx + 1 || completed}
    {#if clickable}
      <button
        type="button"
        class="flex cursor-pointer items-center gap-3 text-left transition hover:opacity-85"
        onclick={() => onselect?.(idx + 1)}
      >
        <div
          class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold transition-colors"
          style={active
            ? 'background-color: var(--primary); color: var(--primary-foreground);'
            : 'background-color: var(--bg-subtle); color: var(--text-secondary);'}
        >
          {#if done}<Check size={16} />{:else}<span class="font-mono-num">{idx + 1}</span>{/if}
        </div>
        <div class="min-w-0">
          <p class="truncate text-xs font-semibold">{s.title}</p>
          {#if s.description}
            <p class="truncate text-[11px]" style="color: var(--text-muted)">{s.description}</p>
          {/if}
        </div>
      </button>
    {:else}
      <div class="flex items-center gap-3 text-left">
        <div
          class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold transition-colors"
          style={active
            ? 'background-color: var(--primary); color: var(--primary-foreground);'
            : 'background-color: var(--bg-subtle); color: var(--text-secondary);'}
        >
          {#if done}<Check size={16} />{:else}<span class="font-mono-num">{idx + 1}</span>{/if}
        </div>
        <div class="min-w-0">
          <p class="truncate text-xs font-semibold">{s.title}</p>
          {#if s.description}
            <p class="truncate text-[11px]" style="color: var(--text-muted)">{s.description}</p>
          {/if}
        </div>
      </div>
    {/if}
  {/each}
</div>
