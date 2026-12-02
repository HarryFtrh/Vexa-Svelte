<script lang="ts">
  import { Wrench } from '@lucide/svelte';
  import { VErrorPage } from '#lib/components/ui';
</script>

<VErrorPage
  code="503"
  badge="Scheduled Maintenance"
  tone="warning"
  illustration="/illustrations/error-503.svg"
  illustrationAlt="Precision architectural calibration rings under maintenance"
  title="Scheduled Zero-Downtime Maintenance"
  description="We are applying reversible schema migrations and draining in-flight queue workers. Services will resume automatically within a few moments."
  actionLabel="Check Readiness (/readyz)"
>
  {#snippet icon()}
    <Wrench size={13} strokeWidth={2} />
  {/snippet}
  <div
    class="mt-5 flex items-center justify-between rounded-lg border px-3.5 py-2.5 font-mono text-[11px]"
    style="border-color: var(--border-color); background: var(--bg-subtle); color: var(--text-muted)"
  >
    <span>Retry-After: 30s</span>
    <span style="color: var(--warning)">DRAINING QUEUES</span>
  </div>
</VErrorPage>
