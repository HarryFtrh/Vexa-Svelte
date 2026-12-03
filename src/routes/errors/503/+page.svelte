<script lang="ts">
  import { RotateCw } from '@lucide/svelte';
  import { VErrorPage } from '#lib/components/ui';

  const reload = () => {
    window.location.reload();
  };
</script>

<VErrorPage
  code="503"
  tone="warning"
  title="Service unavailable"
  description="We're temporarily down for maintenance. Please check back shortly."
>
  {#snippet actions()}
    <button
      type="button"
      class="border-border bg-surface text-foreground hover:bg-subtle rounded-control inline-flex cursor-pointer items-center gap-1.5 border px-4 py-2 text-xs font-semibold transition-colors"
      onclick={reload}
    >
      <RotateCw size={13} />
      Refresh
    </button>
  {/snippet}
</VErrorPage>
