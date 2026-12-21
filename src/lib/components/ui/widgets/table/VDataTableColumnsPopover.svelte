<script lang="ts">
  import VPopover from '../../overlays/VPopover.svelte';
  import VCheckbox from '../../primitives/VCheckbox.svelte';
  import { Columns3, RotateCcw } from '@lucide/svelte';
  import type { VDataColumn } from './tableTypes';

  let {
    columns,
    visibleCount,
    hiddenCount,
    isColumnVisible,
    onToggleColumn,
    onReset
  }: {
    columns: VDataColumn[];
    visibleCount: number;
    hiddenCount: number;
    isColumnVisible: (key: string) => boolean;
    onToggleColumn: (key: string, visible: boolean) => void;
    onReset: () => void;
  } = $props();
</script>

<VPopover title="Visible Columns" width="14rem" align="right">
  {#snippet trigger()}
    <button
      type="button"
      class="vexa-btn-press border-border/80 bg-card hover:bg-subtle text-secondary hover:text-foreground inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors"
    >
      <Columns3 class="text-primary" size={13} />
      <span>Columns</span>
      <span class="font-mono-num bg-subtle text-muted rounded px-1 py-0.5 text-[10px]">
        {visibleCount}/{columns.length}
      </span>
    </button>
  {/snippet}
  <div class="flex flex-col gap-2">
    {#each columns as col (col.key)}
      <VCheckbox
        checked={isColumnVisible(col.key)}
        label={col.label}
        onchange={(v) => onToggleColumn(col.key, v)}
      />
    {/each}
    {#if hiddenCount > 0}
      <div class="border-border border-t pt-2">
        <button
          type="button"
          class="text-primary inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium transition hover:opacity-80"
          onclick={onReset}
        >
          <RotateCcw size={11} /> Show all columns
        </button>
      </div>
    {/if}
  </div>
</VPopover>
