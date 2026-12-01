<script lang="ts">
  import type { FeatureFlagItem } from '#lib/data';
  import { vexaClient } from '#lib/sdk/instance';
  import { tenantStore } from '#lib/stores/tenant.svelte';
  import { toast } from '#lib/stores/toast.svelte';
  import { VBadge, VEmptyState, VPageHeader, VSearchInput, VSwitch } from '#lib/components/ui';
  import { ToggleRight, Sliders } from '@lucide/svelte';

  let flags = $state<FeatureFlagItem[]>([]);
  let search = $state('');
  let loading = $state(false);

  let filteredFlags = $derived.by(() => {
    const q = search.trim().toLowerCase();
    if (!q) return flags;
    return flags.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.key.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q)
    );
  });

  const scopeVariant = (scope: FeatureFlagItem['scope']) => {
    if (scope === 'global') return 'primary';
    if (scope === 'tenant') return 'info';
    return 'warning';
  };

  const loadFlags = async () => {
    loading = true;
    try {
      const res = await vexaClient.features.list();
      flags = res.data;
    } finally {
      loading = false;
    }
  };

  $effect(() => {
    void tenantStore.context.tenantId;
    loadFlags();
  });

  const toggleEnabled = async (flag: FeatureFlagItem) => {
    try {
      const res = await vexaClient.features.update(flag.key, { enabled: !flag.enabled });
      flags = flags.map((f) => (f.key === flag.key ? res.data : f));
      toast.success(`Feature ${res.data.enabled ? 'enabled' : 'disabled'}`, {
        description: `${res.data.key} updated for ${tenantStore.context.tenantName}.`
      });
    } catch {
      toast.error('Failed to update feature flag');
    }
  };

  const updateRollout = async (flag: FeatureFlagItem, rawVal: string) => {
    const pct = Number(rawVal);
    try {
      const res = await vexaClient.features.update(flag.key, { rolloutPct: pct });
      flags = flags.map((f) => (f.key === flag.key ? res.data : f));
      toast.success('Rollout percentage updated', {
        description: `${res.data.key} set to ${res.data.rolloutPct}% progressive rollout.`
      });
    } catch {
      toast.error('Failed to update rollout percentage');
    }
  };
</script>

<div class="vexa-page-enter space-y-6">
  <VPageHeader
    title="Feature Flags (Pennant)"
    subtitle="Runtime feature gates backed by syathir-features — Global, Tenant-scoped, and Percentage rollouts"
  >
    {#snippet actions()}
      <div class="w-56">
        <VSearchInput bind:value={search} placeholder="Filter flags..." />
      </div>
      {#if loading}
        <VBadge variant="info">Syncing...</VBadge>
      {/if}
      <VBadge variant={vexaClient.mode === 'live' ? 'success' : 'neutral'}>
        SDK: {vexaClient.mode === 'live' ? 'Live Syathir API' : 'Mock Mode'}
      </VBadge>
    {/snippet}
  </VPageHeader>

  {#if !loading && filteredFlags.length === 0}
    <VEmptyState
      title="No matching feature flags"
      description="Try clearing the search query to see all configured runtime flags."
    />
  {:else}
    <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {#each filteredFlags as flag (flag.key)}
        <div class="vexa-card flex flex-col justify-between gap-4 p-5">
          <div class="flex items-start justify-between gap-4">
            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="text-sm font-semibold tracking-tight" style="color: var(--text-primary)">
                  {flag.name}
                </h2>
                <VBadge variant={scopeVariant(flag.scope)}>{flag.scope}</VBadge>
              </div>
              <div>
                <code
                  class="rounded px-1.5 py-0.5 font-mono text-[11px]"
                  style="background: var(--bg-subtle); color: var(--text-secondary)"
                >
                  {flag.key}
                </code>
                <span class="ml-2 text-[11px]" style="color: var(--text-muted)">
                  Updated {flag.updatedAt}
                </span>
              </div>
              <p class="pt-1 text-xs leading-relaxed" style="color: var(--text-secondary)">
                {flag.description}
              </p>
            </div>

            <VSwitch
              checked={flag.enabled}
              ariaLabel={`Toggle ${flag.name}`}
              onchange={() => toggleEnabled(flag)}
            />
          </div>

          {#if flag.scope === 'percentage'}
            <div
              class="space-y-2 rounded-lg border p-3"
              style="background: var(--bg-subtle); border-color: var(--border-color)"
            >
              <div class="flex items-center justify-between text-xs">
                <span
                  class="inline-flex items-center gap-1.5 font-medium"
                  style="color: var(--text-secondary)"
                >
                  <Sliders size={13} /> Progressive Rollout Weight
                </span>
                <span class="font-mono-num font-bold" style="color: var(--primary)">
                  {flag.rolloutPct}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={flag.rolloutPct}
                disabled={!flag.enabled}
                class="w-full cursor-pointer accent-[var(--primary)] disabled:opacity-40"
                onchange={(e) => updateRollout(flag, (e.currentTarget as HTMLInputElement).value)}
              />
            </div>
          {:else}
            <div
              class="flex items-center justify-between rounded-lg border px-3 py-2 text-xs"
              style="background: var(--bg-subtle); border-color: var(--border-color); color: var(--text-muted)"
            >
              <span class="inline-flex items-center gap-1.5">
                <ToggleRight size={14} />
                {flag.scope === 'tenant'
                  ? `Scoped to ${tenantStore.context.tenantName}`
                  : 'Active for 100% of cluster traffic'}
              </span>
              <span class="font-mono-num font-semibold">{flag.enabled ? 'ON' : 'OFF'}</span>
            </div>
          {/if}
        </div>
      {/each}
    </div>
  {/if}
</div>
