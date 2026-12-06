<script lang="ts">
  import { RotateCw, ServerCrash } from '@lucide/svelte';
  import { VErrorPage } from '#lib/components/ui';

  const reload = () => {
    window.location.reload();
  };
</script>

<VErrorPage
  code="500"
  badge="Server Error"
  tone="danger"
  illustration="/illustrations/error-500.webp"
  illustrationAlt="Server error illustration"
  title="Internal server error"
  description="Something went wrong on our end. Please try again in a moment."
>
  {#snippet icon()}
    <ServerCrash size={13} strokeWidth={2} />
  {/snippet}
  {#snippet actions()}
    <button
      type="button"
      class="vexa-table-row border-border inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-4 py-2.5 text-xs font-semibold"
      onclick={reload}
    >
      <RotateCw size={13} />
      Try again
    </button>
  {/snippet}
</VErrorPage>
