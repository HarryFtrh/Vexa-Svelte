<script lang="ts">
  import { Wrench } from '@lucide/svelte';
  import { VErrorPage } from '#lib/components/ui';
</script>

<VErrorPage
  code="503"
  badge="syathir down"
  tone="warning"
  title="Scheduled Zero-Downtime Maintenance"
  description="We are applying reversible schema migrations and draining in-flight queue workers. Services will resume automatically within a few moments."
  actionLabel="Check Readiness (/readyz)"
>
  {#snippet icon()}
    <Wrench size={26} strokeWidth={1.75} />
  {/snippet}
  <div
    class="mt-5 rounded-lg border px-4 py-2.5 font-mono text-[11px]"
    style="border-color: var(--border-color); background: var(--bg-subtle); color: var(--text-muted)"
  >
    Retry-After: 30s · Resume via <span style="color: var(--text-primary)">syathir up</span>
  </div>
</VErrorPage>
