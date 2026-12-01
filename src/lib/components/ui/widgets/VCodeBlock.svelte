<script lang="ts">
  import VCopyButton from '../primitives/VCopyButton.svelte';

  let {
    code,
    label = '',
    copyable = true,
    maxHeight = '280px'
  }: {
    code: string;
    label?: string;
    copyable?: boolean;
    maxHeight?: string;
  } = $props();
</script>

<div
  class="overflow-hidden rounded-lg border"
  style="border-color: var(--border-color); background-color: var(--bg-subtle)"
>
  {#if label || copyable}
    <div
      class="flex items-center justify-between gap-2 border-b px-3 py-2"
      style="border-color: var(--border-color); background-color: var(--bg-card)"
    >
      {#if label}
        <span class="text-[11px] font-semibold tracking-wider uppercase" style="color: var(--text-muted)">
          {label}
        </span>
      {:else}
        <span></span>
      {/if}
      {#if copyable}
        <VCopyButton value={code} size="xs" variant="ghost" />
      {/if}
    </div>
  {/if}
  <pre
    class="overflow-auto p-3 font-mono text-[11px] leading-relaxed"
    style="max-height: {maxHeight}; color: var(--text-primary)"><code>{code}</code></pre>
</div>
