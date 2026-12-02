<script lang="ts">
  import { VBadge, VButton, VCard, VPageHeader, VStatCard } from '#lib/components/ui';
  import { toast } from '#lib/stores/toast.svelte';
  import { Layers, Palette, ShieldCheck, Sparkles } from '@lucide/svelte';

  const stats = [
    { label: 'UI Components', value: '64', delta: '5 Layers', trend: 'up' as const, icon: Layers },
    { label: 'Theme Modes', value: '3', delta: 'Light · Dark · Semi', trend: 'up' as const, icon: Palette },
    { label: 'Auth & RBAC', value: 'Ready', delta: 'Zod v4 + SDK', trend: 'up' as const, icon: ShieldCheck }
  ];

  const showHello = () => {
    toast.success('Vexa Starter Kit is ready', {
      description:
        'Start adding your routes under src/routes/ and reuse any component from #lib/components/ui.'
    });
  };
</script>

<div class="space-y-6">
  <VPageHeader
    title="Dashboard"
    subtitle="Clean Svelte 5 starter workspace with 64 UI components, themes, and routing ready to build on."
  >
    {#snippet actions()}
      <VButton variant="primary" size="sm" onclick={showHello}>
        <Sparkles size={14} /> Test Toast
      </VButton>
    {/snippet}
  </VPageHeader>

  <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
    {#each stats as item (item.label)}
      {@const IconComp = item.icon}
      <VStatCard label={item.label} value={item.value} delta={item.delta} trend={item.trend}>
        {#snippet icon()}
          <IconComp size={16} />
        {/snippet}
      </VStatCard>
    {/each}
  </div>

  <VCard title="Start Building" subtitle="Your application canvas starts here.">
    <div class="space-y-3 text-xs" style="color: var(--text-secondary)">
      <p>
        All <strong>64 UI components</strong> are available via <code>#lib/components/ui</code> (including
        <code>VDataTable</code> powered by TanStack Table v9, Floating UI overlays, and AutoAnimate).
      </p>
      <div class="flex flex-wrap items-center gap-2 pt-1">
        <VBadge variant="primary">⌘K Command Palette</VBadge>
        <VBadge variant="neutral">B Toggle Sidebar</VBadge>
        <VBadge variant="neutral">T Cycle Theme</VBadge>
        <VBadge variant="neutral">? Shortcuts</VBadge>
      </div>
    </div>
  </VCard>
</div>
