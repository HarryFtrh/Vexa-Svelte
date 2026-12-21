<script lang="ts">
  import VPopover from '../../overlays/VPopover.svelte';
  import VCheckbox from '../../primitives/VCheckbox.svelte';
  import { Download, FileSpreadsheet } from '@lucide/svelte';
  import type { VDataColumn } from './tableTypes';

  let {
    columns,
    targetRowCount,
    hasSelection,
    exportableCount,
    isColumnChecked,
    onToggleColumn,
    onExport
  }: {
    columns: VDataColumn[];
    targetRowCount: number;
    hasSelection: boolean;
    exportableCount: number;
    isColumnChecked: (key: string) => boolean;
    onToggleColumn: (key: string, checked: boolean) => void;
    onExport: (format: 'csv' | 'excel') => void;
  } = $props();
</script>

<VPopover title="Export Data" width="15.5rem" align="right">
  {#snippet trigger()}
    <button
      type="button"
      class="vexa-btn-press border-border/80 bg-card hover:bg-subtle text-secondary hover:text-foreground inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors"
    >
      <Download class="text-primary" size={13} />
      <span>Export</span>
    </button>
  {/snippet}
  {#snippet children({ close })}
    <div class="space-y-3">
      <div class="text-muted flex items-center justify-between text-[11px]">
        <span>Columns to include</span>
        <span class="font-mono-num font-semibold">
          {targetRowCount}
          {hasSelection ? 'selected' : 'rows'}
        </span>
      </div>
      <div class="flex max-h-40 flex-col gap-2 overflow-y-auto">
        {#each columns as col (`exp-${col.key}`)}
          <VCheckbox
            checked={isColumnChecked(col.key)}
            label={col.label}
            onchange={(v) => onToggleColumn(col.key, v)}
          />
        {/each}
      </div>
      <div class="border-border grid grid-cols-2 gap-1.5 border-t pt-2.5">
        <button
          type="button"
          disabled={exportableCount === 0 || targetRowCount === 0}
          class="vexa-btn-primary inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-semibold disabled:cursor-not-allowed disabled:opacity-45"
          onclick={() => {
            onExport('csv');
            close();
          }}
        >
          <Download size={12} /> CSV
        </button>
        <button
          type="button"
          disabled={exportableCount === 0 || targetRowCount === 0}
          class="border-border bg-subtle text-foreground hover:bg-card inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-45"
          onclick={() => {
            onExport('excel');
            close();
          }}
        >
          <FileSpreadsheet size={12} /> Excel
        </button>
      </div>
    </div>
  {/snippet}
</VPopover>
