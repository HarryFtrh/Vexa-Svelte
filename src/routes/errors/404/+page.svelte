<script lang="ts">
  import { VButton, VErrorPage } from '#lib/components/ui';

  const goBack = () => {
    window.history.back();
  };
</script>

<VErrorPage
  code="404"
  actionLabel="Back to dashboard"
  title="Page not found"
  description="The link may be broken, or the page has been moved or removed."
>
  <p class="text-muted text-xs">
    Tip: press <kbd class="vexa-kbd">⌘K</kbd> to search any page.
  </p>

  {#snippet actions()}
    <VButton variant="secondary" size="md" onclick={goBack}>Go back</VButton>
  {/snippet}
</VErrorPage>
