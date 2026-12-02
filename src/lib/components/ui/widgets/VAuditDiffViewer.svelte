<script lang="ts">
  import { computeJsonAuditDiff } from '#lib/utils/auditDiff';

  let {
    before,
    after,
    title = 'Audit Trail Diff (Before → After)'
  }: {
    before: Record<string, unknown>;
    after: Record<string, unknown>;
    title?: string;
  } = $props();

  let segments = $derived(computeJsonAuditDiff(before, after));
</script>

<div class="border-border bg-card overflow-hidden rounded-[var(--radius-md)] border">
  <div class="border-border flex items-center justify-between border-b px-3.5 py-2">
    <span class="text-foreground text-xs font-semibold">{title}</span>
    <div class="flex items-center gap-3 text-[11px]">
      <span class="text-danger">− Removed</span>
      <span class="text-success">+ Added</span>
    </div>
  </div>
  <pre
    class="max-h-80 overflow-auto p-3 font-mono text-xs leading-relaxed">{#each segments as seg, idx (idx)}<span
        class={seg.added
          ? 'bg-success-soft text-success block'
          : seg.removed
            ? 'bg-danger-soft text-danger block'
            : 'text-muted'}>{seg.value}</span
      >{/each}</pre>
</div>
