<script lang="ts">
  import { createVirtualizer } from '@tanstack/svelte-virtual';
  import { VBadge, VCard } from '#lib/components/ui';

  interface VirtualEvent {
    id: number;
    code: string;
    actor: string;
    action: string;
    region: string;
    latencyMs: number;
    status: 'OK' | 'WARN';
  }

  const actors = ['harry@vexa.dev', 'nabila@vexa.dev', 'raka@vexa.dev', 'dina@vexa.dev', 'budi@vexa.dev'];
  const actions = [
    'POST /api/invoices',
    'PATCH /api/roles',
    'GET /api/analytics',
    'POST /api/webhooks',
    'DELETE /api/tokens'
  ];
  const regions = ['ap-southeast-1', 'ap-southeast-3', 'us-east-1', 'eu-central-1'];

  const rows: VirtualEvent[] = Array.from({ length: 10000 }, (_, i) => ({
    id: i + 1,
    code: `EVT-${String(10000 - i).padStart(5, '0')}`,
    actor: actors[i % actors.length]!,
    action: actions[i % actions.length]!,
    region: regions[i % regions.length]!,
    latencyMs: 8 + ((i * 17) % 64),
    status: i % 19 === 0 ? 'WARN' : 'OK'
  }));

  let scrollEl: HTMLDivElement | null = $state(null);

  const virtualizer = createVirtualizer<HTMLDivElement, HTMLDivElement>({
    count: rows.length,
    getScrollElement: () => scrollEl,
    estimateSize: () => 40,
    overscan: 8
  });
</script>

<VCard
  title="Virtualized Event Stream (10,000 Rows)"
  subtitle="Powered by @tanstack/svelte-virtual — renders only visible DOM nodes at 60fps"
>
  <div
    bind:this={scrollEl}
    class="h-[300px] overflow-auto rounded-lg border"
    style="border-color: var(--border-color); background-color: var(--bg-subtle)"
  >
    <div class="relative w-full" style="height: {$virtualizer.getTotalSize()}px">
      {#each $virtualizer.getVirtualItems() as vRow (vRow.key)}
        {@const item = rows[vRow.index]!}
        <div
          class="vexa-table-row absolute top-0 left-0 flex w-full items-center justify-between border-b px-3.5 text-xs"
          style="height: {vRow.size}px; transform: translateY({vRow.start}px); border-color: var(--border-color)"
        >
          <div class="flex min-w-0 items-center gap-3">
            <span class="font-mono text-[11px] font-semibold" style="color: var(--primary)">
              {item.code}
            </span>
            <span class="truncate font-mono text-[11px]">{item.action}</span>
            <span class="hidden truncate text-[11px] sm:inline" style="color: var(--text-muted)">
              {item.actor}
            </span>
          </div>
          <div class="flex shrink-0 items-center gap-2.5">
            <span class="hidden font-mono text-[10px] md:inline" style="color: var(--text-muted)">
              {item.region}
            </span>
            <span class="font-mono-num text-[11px]" style="color: var(--text-secondary)">
              {item.latencyMs}ms
            </span>
            <VBadge variant={item.status === 'OK' ? 'success' : 'warning'}>
              {item.status}
            </VBadge>
          </div>
        </div>
      {/each}
    </div>
  </div>
</VCard>
