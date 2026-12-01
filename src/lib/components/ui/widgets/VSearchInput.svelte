<script lang="ts">
  import { Search, X } from '@lucide/svelte';

  let {
    value = $bindable(''),
    placeholder = 'Search...',
    oninput
  }: {
    value: string;
    placeholder?: string;
    oninput?: (val: string) => void;
  } = $props();
</script>

<div class="relative w-full">
  <Search
    size={14}
    strokeWidth={1.75}
    class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
    style="color: var(--text-muted)"
  />
  <input
    bind:value
    type="text"
    {placeholder}
    class="vexa-input w-full py-2 pr-8 pl-9 text-xs"
    oninput={() => oninput?.(value)}
  />
  {#if value}
    <button
      type="button"
      aria-label="Clear search"
      class="vexa-table-row vexa-focus-ring absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded p-1"
      style="color: var(--text-muted)"
      onclick={() => {
        value = '';
        oninput?.('');
      }}
    >
      <X size={12} />
    </button>
  {/if}
</div>
