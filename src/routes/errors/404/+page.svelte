<script lang="ts">
  import { Compass } from '@lucide/svelte';
  import { VErrorPage } from '#lib/components/ui';

  const goBack = () => {
    window.history.back();
  };
</script>

<VErrorPage
  code="404"
  badge="Not Found"
  illustration="/illustrations/error-404.webp"
  illustrationAlt="Page not found illustration"
  title="Page not found"
  description="The page you're looking for doesn't exist or has been moved."
>
  {#snippet icon()}
    <Compass size={13} strokeWidth={2} />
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
