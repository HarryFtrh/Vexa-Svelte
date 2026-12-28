<script lang="ts">
  import { dialog } from '#lib/stores/dialog.svelte';
  import { VButton, VErrorPage } from '#lib/components/ui';

  const reload = () => {
    window.location.reload();
  };

  const openStatus = () => {
    dialog.info('System Status', 'All database shards are upgrading normally.');
  };
</script>

<VErrorPage
  code="503"
  actionLabel=""
  title="Scheduled maintenance"
  description="We're upgrading our database to make Vexa faster. Your data is safe."
>
  <div class="border-border text-secondary rounded-lg border px-3.5 py-2.5 text-xs">
    Expected back online: <strong class="text-foreground">14:30 WIB</strong> (about 25 minutes)
  </div>

  {#snippet actions()}
    <VButton variant="primary" size="md" onclick={reload}>Refresh</VButton>
    <VButton variant="secondary" size="md" onclick={openStatus}>Status page</VButton>
  {/snippet}
</VErrorPage>
