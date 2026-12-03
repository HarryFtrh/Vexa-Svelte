<script lang="ts">
  import { VErrorPage } from '#lib/components/ui';

  const goBack = () => {
    window.history.back();
  };
</script>

<VErrorPage
  code="403"
  tone="danger"
  title="Access denied"
  description="You don't have permission to view this page. Contact your workspace administrator if you think this is a mistake."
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
