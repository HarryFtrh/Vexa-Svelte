<script lang="ts">
  import { goto } from '$app/navigation';
  import { withBase } from '#lib/utils/paths';
  import { VButton, VCopyButton, VErrorPage } from '#lib/components/ui';

  const errorId = `ERR-${Math.random().toString(16).slice(2, 8).toUpperCase()}`;

  const reload = () => {
    window.location.reload();
  };
</script>

<VErrorPage
  code="500"
  actionLabel=""
  title="Something went wrong"
  description="An unexpected error happened on our side. It has been logged automatically."
>
  <div class="border-border flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-xs">
    <span class="text-secondary">
      Error ID <strong class="font-mono-num text-foreground">{errorId}</strong>
    </span>
    <VCopyButton value={errorId} label="Copy" variant="ghost" />
  </div>

  {#snippet actions()}
    <VButton variant="primary" size="md" onclick={reload}>Try again</VButton>
    <VButton variant="secondary" size="md" onclick={() => goto(withBase('/dashboards/analytics'))}>
      Back to dashboard
    </VButton>
  {/snippet}

  {#snippet footer()}
    <a href="mailto:support@vexa.dev" class="hover:underline">Contact support</a>
  {/snippet}
</VErrorPage>
