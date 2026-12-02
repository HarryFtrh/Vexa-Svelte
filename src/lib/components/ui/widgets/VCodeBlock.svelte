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

<div class="border-border bg-subtle overflow-hidden rounded-lg border">
  {#if label || copyable}
    <div class="border-border bg-card flex items-center justify-between gap-2 border-b px-3 py-2">
      {#if label}
        <span class="text-muted text-[11px] font-semibold tracking-wider uppercase">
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
