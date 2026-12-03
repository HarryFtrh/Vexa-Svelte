<script lang="ts">
  import { RotateCw } from '@lucide/svelte';
  import { VErrorPage } from '#lib/components/ui';

  const reload = () => {
    window.location.reload();
  };
</script>

<VErrorPage
  code="500"
  tone="danger"
  title="Internal server error"
  description="Something went wrong on our end. Please try again in a moment."
>
  {#snippet actions()}
    <button
      type="button"
      class="border-border bg-surface text-foreground hover:bg-subtle rounded-control inline-flex cursor-pointer items-center gap-1.5 border px-4 py-2 text-xs font-semibold transition-colors"
      onclick={reload}
    >
      <RotateCw size={13} />
      Try again
    </button>
  {/snippet}
</VErrorPage>
