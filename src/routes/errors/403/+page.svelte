<script lang="ts">
  import { goto } from '$app/navigation';
  import { withBase } from '#lib/utils/paths';
  import { abilityStore } from '#lib/stores/ability.svelte';
  import { dialog } from '#lib/stores/dialog.svelte';
  import { VButton, VErrorPage } from '#lib/components/ui';

  const requestAccess = () => {
    dialog.alert({
      title: 'Access request sent',
      description: 'A workspace administrator has been notified to review your request.',
      tone: 'success'
    });
  };
</script>

<VErrorPage
  code="403"
  actionLabel=""
  title="You don't have access to this page"
  description="This area is limited to Admin and Finance roles. Ask a workspace admin to grant access."
>
  <div
    class="border-border text-secondary flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-xs"
  >
    <span>Signed in as <strong class="text-foreground">harry@vexa.dev</strong></span>
    <span>Role: <strong class="text-foreground">{abilityStore.activeRoleName || 'Viewer'}</strong></span>
  </div>

  {#snippet actions()}
    <VButton variant="primary" size="md" onclick={requestAccess}>Request access</VButton>
    <VButton variant="secondary" size="md" onclick={() => goto(withBase('/auth/login'))}>
      Switch account
    </VButton>
  {/snippet}

  {#snippet footer()}
    <a href={withBase('/dashboards/analytics')} class="hover:underline">Back to dashboard</a>
  {/snippet}
</VErrorPage>
