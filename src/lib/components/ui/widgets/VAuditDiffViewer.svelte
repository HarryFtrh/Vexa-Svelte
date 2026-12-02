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

<div
  class="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-card)]"
>
  <div class="flex items-center justify-between border-b border-[var(--border-color)] px-3.5 py-2">
    <span class="text-xs font-semibold text-[var(--text-primary)]">{title}</span>
    <div class="flex items-center gap-3 text-[11px]">
      <span class="text-rose-500">− Removed</span>
      <span class="text-emerald-500">+ Added</span>
    </div>
  </div>
  <pre
    class="max-h-80 overflow-auto p-3 font-mono text-xs leading-relaxed">{#each segments as seg, idx (idx)}<span
        class={seg.added
          ? 'block bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
          : seg.removed
            ? 'block bg-rose-500/15 text-rose-600 dark:text-rose-400'
            : 'text-[var(--text-muted)]'}>{seg.value}</span
      >{/each}</pre>
</div>
