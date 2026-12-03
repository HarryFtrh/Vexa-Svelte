<script lang="ts">
  import { VErrorPage } from '#lib/components/ui';

  const goBack = () => {
    window.history.back();
  };
</script>

<VErrorPage
  code="404"
  title="Page not found"
  description="The page you're looking for doesn't exist or has been moved."
>
  {#snippet actions()}
    <button
      type="button"
      class="border-border bg-surface text-foreground hover:bg-subtle rounded-control cursor-pointer border px-4 py-2 text-xs font-semibold transition-colors"
      onclick={goBack}
    >
      Go back
    </button>
  {/snippet}
</VErrorPage>
