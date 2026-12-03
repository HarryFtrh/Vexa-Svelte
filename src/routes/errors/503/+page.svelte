<script lang="ts">
  import { RotateCw, Wrench } from '@lucide/svelte';
  import { VErrorPage } from '#lib/components/ui';

  const reload = () => {
    window.location.reload();
  };
</script>

<VErrorPage
  code="503"
  badge="Maintenance"
  tone="warning"
  illustration="/illustrations/error-503.svg"
  illustrationAlt="Service maintenance illustration"
  title="Service unavailable"
  description="We're temporarily down for maintenance. Please check back shortly."
>
  {#snippet icon()}
    <Wrench size={13} strokeWidth={2} />
  {/snippet}
  {#snippet actions()}
    <button
      type="button"
      class="vexa-table-row border-border inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-4 py-2.5 text-xs font-semibold"
      onclick={reload}
    >
      <RotateCw size={13} />
      Refresh
    </button>
  {/snippet}
</VErrorPage>
