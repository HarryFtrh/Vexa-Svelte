<script lang="ts">
  import { ShieldAlert } from '@lucide/svelte';
  import { VErrorPage } from '#lib/components/ui';

  const goBack = () => {
    window.history.back();
  };
</script>

<VErrorPage
  code="403"
  badge="Forbidden"
  tone="danger"
  illustration="/illustrations/error-403.webp"
  illustrationAlt="Restricted access illustration"
  title="Access denied"
  description="You don't have permission to view this page. Contact your administrator if you think this is a mistake."
>
  {#snippet icon()}
    <ShieldAlert size={13} strokeWidth={2} />
  {/snippet}
  {#snippet actions()}
    <button
      type="button"
      class="vexa-table-row border-border cursor-pointer rounded-lg border px-4 py-2.5 text-xs font-semibold"
      onclick={goBack}
    >
      Go back
    </button>
  {/snippet}
</VErrorPage>
