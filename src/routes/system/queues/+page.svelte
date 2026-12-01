<script lang="ts">
  import type { FailedQueueJob, HealthProbeItem, QueueStatsSummary } from '#lib/data';
  import { vexaClient } from '#lib/sdk/instance';
  import { toast } from '#lib/stores/toast.svelte';
  import {
    VBadge,
    VButton,
    VCard,
    VConfirmDialog,
    VEmptyState,
    VPageHeader,
    VStatCard
  } from '#lib/components/ui';
  import { CheckCircle2, AlertTriangle, RefreshCw, RotateCcw, Trash2, Cpu, Layers } from '@lucide/svelte';

  let overallStatus = $state<'pass' | 'warn' | 'fail'>('pass');
  let probes = $state<HealthProbeItem[]>([]);
  let stats = $state<QueueStatsSummary>({
    pending: 0,
    inFlight: 0,
    completedToday: 0,
    failed: 0,
    workersActive: 0,
    drainTimeoutSecs: 30
  });
  let failedJobs = $state<FailedQueueJob[]>([]);
  let loading = $state(false);
  let confirmFlushOpen = $state(false);

  const probeBadge = (status: HealthProbeItem['status']) => {
    if (status === 'pass') return 'success';
    if (status === 'warn') return 'warning';
    return 'danger';
  };

  const refreshAll = async () => {
    loading = true;
    try {
      const [healthRes, statsRes, dlqRes] = await Promise.all([
        vexaClient.system.health(),
        vexaClient.system.queueStats(),
        vexaClient.system.failedJobs()
      ]);
      overallStatus = healthRes.data.status;
      probes = healthRes.data.probes;
      stats = statsRes.data;
      failedJobs = dlqRes.data;
    } finally {
      loading = false;
    }
  };

  $effect(() => {
    refreshAll();
  });

  const handleRetry = async (idOrAll: string) => {
    try {
      await vexaClient.system.retryFailedJob(idOrAll);
      await refreshAll();
      toast.success(idOrAll === 'all' ? 'All DLQ jobs re-queued' : 'Job re-queued', {
        description:
          idOrAll === 'all'
            ? 'Dispatched back to syathir-queue worker pool.'
            : `Job ${idOrAll} moved from failed_jobs to pending.`
      });
    } catch {
      toast.error('Failed to retry queue job');
    }
  };

  const handleFlush = async () => {
    confirmFlushOpen = false;
    try {
      await vexaClient.system.flushFailedJobs();
      await refreshAll();
      toast.success('Dead-letter queue flushed', {
        description: 'All failed job payloads cleared (`syathir queue:flush`).'
      });
    } catch {
      toast.error('Failed to flush dead-letter queue');
    }
  };
</script>

<div class="vexa-page-enter space-y-6">
  <VPageHeader
    title="System Health & Queue Monitor"
    subtitle="Live /readyz dependency probes & syathir-queue worker pool telemetry"
    badge={`/readyz: ${overallStatus.toUpperCase()}`}
    live={overallStatus === 'pass'}
  >
    {#snippet actions()}
      <VButton variant="secondary" size="sm" {loading} onclick={refreshAll}>
        {#if !loading}<RefreshCw size={13} />{/if} Refresh Probes
      </VButton>
    {/snippet}
  </VPageHeader>

  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <VStatCard
      hero
      label="Pending / In-Flight"
      value={`${stats.pending} / ${stats.inFlight}`}
      subtitle="Active job queues"
    >
      {#snippet icon()}<Layers size={15} />{/snippet}
    </VStatCard>

    <VStatCard
      label="Completed Today"
      value={stats.completedToday.toLocaleString()}
      tone="success"
      subtitle="Processed without error"
    >
      {#snippet icon()}<CheckCircle2 size={15} />{/snippet}
    </VStatCard>

    <VStatCard
      label="Dead-Letter Queue (DLQ)"
      value={stats.failed}
      tone="danger"
      subtitle="Exhausted retry backoff"
    >
      {#snippet icon()}<AlertTriangle size={15} />{/snippet}
    </VStatCard>

    <VStatCard
      label="Workers · Drain Timeout"
      value={`${stats.workersActive} · ${stats.drainTimeoutSecs}s`}
      tone="info"
      subtitle="Graceful shutdown window"
    >
      {#snippet icon()}<Cpu size={15} />{/snippet}
    </VStatCard>
  </div>

  <VCard
    title="Readiness Dependency Probes (GET /readyz)"
    subtitle={`${probes.length} subsystems monitored in real time`}
  >
    <div class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
      {#each probes as probe (probe.name)}
        <div
          class="space-y-2 rounded-xl border p-4"
          style="border-color: var(--border-color); background: var(--bg-subtle)"
        >
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-semibold" style="color: var(--text-primary)">{probe.name}</span>
            <div class="flex items-center gap-1.5">
              <span class="font-mono-num text-[11px]" style="color: var(--text-muted)">
                {probe.latencyMs}ms
              </span>
              <VBadge variant={probeBadge(probe.status)}>{probe.status}</VBadge>
            </div>
          </div>
          <p class="font-mono text-[11px]" style="color: var(--text-secondary)">{probe.driver}</p>
          <p class="text-xs" style="color: var(--text-muted)">{probe.detail}</p>
        </div>
      {/each}
    </div>
  </VCard>

  <div class="vexa-card overflow-hidden">
    <div
      class="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4"
      style="border-color: var(--border-color)"
    >
      <div>
        <h2 class="text-sm font-semibold tracking-tight">
          Dead-Letter Queue (<code class="font-mono">failed_jobs</code>)
        </h2>
        <p class="mt-0.5 text-xs" style="color: var(--text-muted)">
          Jobs that exhausted exponential backoff retries — inspect error trace, retry individually, or flush.
        </p>
      </div>
      <div class="flex items-center gap-2">
        <VButton
          variant="secondary"
          size="sm"
          disabled={failedJobs.length === 0}
          onclick={() => handleRetry('all')}
        >
          <RotateCcw size={13} /> Retry All
        </VButton>
        <VButton
          variant="danger"
          size="sm"
          disabled={failedJobs.length === 0}
          onclick={() => (confirmFlushOpen = true)}
        >
          <Trash2 size={13} /> Flush DLQ
        </VButton>
      </div>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full text-left text-sm">
        <thead
          class="border-b text-[11px] tracking-wider uppercase"
          style="border-color: var(--border-color); background: var(--bg-subtle); color: var(--text-muted)"
        >
          <tr>
            <th class="px-4 py-2.5 font-semibold">Job &amp; Queue</th>
            <th class="px-4 py-2.5 font-semibold">Attempts</th>
            <th class="px-4 py-2.5 font-semibold">Last Error &amp; Payload</th>
            <th class="px-4 py-2.5 font-semibold">Failed At</th>
            <th class="px-4 py-2.5 text-right font-semibold">Action</th>
          </tr>
        </thead>
        <tbody class="divide-y" style="border-color: var(--border-color)">
          {#each failedJobs as job (job.id)}
            <tr>
              <td class="px-4 py-3">
                <div class="font-mono text-xs font-semibold" style="color: var(--text-primary)">
                  {job.jobName}
                </div>
                <div class="mt-1 flex items-center gap-1.5">
                  <VBadge variant="neutral">{job.queue}</VBadge>
                  <span class="font-mono text-[11px]" style="color: var(--text-muted)">{job.id}</span>
                </div>
              </td>
              <td class="font-mono-num px-4 py-3 text-xs">{job.attempts}</td>
              <td class="max-w-md px-4 py-3">
                <p class="text-xs font-medium" style="color: var(--danger)">{job.error}</p>
                <code
                  class="mt-1 block truncate rounded px-2 py-1 font-mono text-[11px]"
                  style="background: var(--bg-subtle); color: var(--text-secondary)"
                >
                  {job.payload}
                </code>
              </td>
              <td class="font-mono-num px-4 py-3 text-xs whitespace-nowrap" style="color: var(--text-muted)">
                {job.failedAt}
              </td>
              <td class="px-4 py-3 text-right">
                <VButton variant="secondary" size="xs" onclick={() => handleRetry(job.id)}>
                  <RotateCcw size={12} /> Retry
                </VButton>
              </td>
            </tr>
          {/each}
          {#if failedJobs.length === 0}
            <tr>
              <td colspan="5">
                <VEmptyState
                  title="Dead-letter queue is clean"
                  description="0 failed background jobs across all worker pools."
                />
              </td>
            </tr>
          {/if}
        </tbody>
      </table>
    </div>
  </div>

  <VConfirmDialog
    bind:open={confirmFlushOpen}
    title="Flush Dead-Letter Queue?"
    description="This permanently clears all failed job payloads via syathir queue:flush and cannot be undone."
    confirmText="Flush DLQ"
    variant="danger"
    onConfirm={handleFlush}
  />
</div>
