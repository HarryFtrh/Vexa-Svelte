<script lang="ts">
  let {
    variant = 'text',
    lines = 3,
    height = '120px',
    width = '100%'
  }: {
    variant?: 'text' | 'card' | 'avatar' | 'rect';
    lines?: number;
    height?: string;
    width?: string;
  } = $props();

  let lineArr = $derived(Array.from({ length: lines }, (_, i) => i + 1));
</script>

{#if variant === 'avatar'}
  <div class="vexa-skeleton h-9 w-9 shrink-0 rounded-full"></div>
{:else if variant === 'rect'}
  <div class="vexa-skeleton rounded-lg" style="height: {height}; width: {width}"></div>
{:else if variant === 'card'}
  <div class="vexa-card space-y-3 p-5">
    <div class="vexa-skeleton h-3 w-24"></div>
    <div class="vexa-skeleton h-7 w-32"></div>
    <div class="vexa-skeleton h-2.5 w-40"></div>
  </div>
{:else}
  <div class="space-y-2">
    {#each lineArr as n (n)}
      <div class="vexa-skeleton h-3" style="width: {n === lines ? '65%' : '100%'}"></div>
    {/each}
  </div>
{/if}
