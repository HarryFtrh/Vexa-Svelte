<script lang="ts">
  import VBadge from './VBadge.svelte';

  interface RadioOption {
    value: string;
    label: string;
    description?: string;
    badge?: string;
  }

  let {
    value = $bindable(''),
    options,
    label = '',
    variant = 'card',
    columns = 2
  }: {
    value?: string;
    options: RadioOption[];
    label?: string;
    variant?: 'inline' | 'card';
    columns?: 1 | 2 | 3;
  } = $props();

  let gridClass = $derived(
    columns === 1
      ? 'grid-cols-1'
      : columns === 3
        ? 'grid-cols-1 sm:grid-cols-3'
        : 'grid-cols-1 sm:grid-cols-2'
  );
</script>

<div class="space-y-2" role="radiogroup">
  {#if label}
    <span class="block text-xs font-medium" style="color: var(--text-secondary)">{label}</span>
  {/if}

  {#if variant === 'inline'}
    <div class="flex flex-wrap items-center gap-4">
      {#each options as opt (opt.value)}
        <button
          type="button"
          role="radio"
          aria-checked={value === opt.value}
          class="inline-flex cursor-pointer items-center gap-2 text-xs transition"
          onclick={() => (value = opt.value)}
        >
          <span
            class="flex h-4 w-4 items-center justify-center rounded-full border transition"
            style="border-color: {value === opt.value ? 'var(--primary)' : 'var(--border-strong)'}"
          >
            {#if value === opt.value}
              <span class="h-2 w-2 rounded-full" style="background-color: var(--primary)"></span>
            {/if}
          </span>
          <span class="font-medium" style="color: var(--text-primary)">{opt.label}</span>
        </button>
      {/each}
    </div>
  {:else}
    <div class="grid gap-2.5 {gridClass}">
      {#each options as opt (opt.value)}
        <button
          type="button"
          role="radio"
          aria-checked={value === opt.value}
          class="flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-left transition"
          style={value === opt.value
            ? 'border-color: var(--primary); background-color: var(--primary-soft)'
            : 'border-color: var(--border-color); background-color: var(--bg-card)'}
          onclick={() => (value = opt.value)}
        >
          <span
            class="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition"
            style="border-color: {value === opt.value ? 'var(--primary)' : 'var(--border-strong)'}"
          >
            {#if value === opt.value}
              <span class="h-2 w-2 rounded-full" style="background-color: var(--primary)"></span>
            {/if}
          </span>
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2">
              <span class="text-xs font-semibold" style="color: var(--text-primary)">{opt.label}</span>
              {#if opt.badge}
                <VBadge variant="primary">{opt.badge}</VBadge>
              {/if}
            </div>
            {#if opt.description}
              <p class="mt-0.5 text-[11px] leading-snug" style="color: var(--text-muted)">
                {opt.description}
              </p>
            {/if}
          </div>
        </button>
      {/each}
    </div>
  {/if}
</div>
