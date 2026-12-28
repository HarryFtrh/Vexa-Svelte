<script lang="ts">
  import { page } from '$app/state';
  import { VButton, VErrorPage } from '#lib/components/ui';

  const status = $derived(page.status || 404);
  const isServerError = $derived(status >= 500);
  const isForbidden = $derived(status === 403);

  const title = $derived(
    isServerError
      ? 'Something went wrong'
      : isForbidden
        ? "You don't have access to this page"
        : 'Page not found'
  );
  const description = $derived(
    isServerError
      ? 'An unexpected error happened on our side. It has been logged automatically.'
      : isForbidden
        ? 'This area is limited to Admin and Finance roles. Ask a workspace admin to grant access.'
        : 'The link may be broken, or the page has been moved or removed.'
  );

  const goBack = () => {
    window.history.back();
  };
  const reload = () => {
    window.location.reload();
  };
</script>

<VErrorPage code={String(status)} actionLabel="Back to dashboard" {title} {description}>
  {#if !isServerError && !isForbidden}
    <p class="text-muted text-xs">
      Tip: press <kbd class="vexa-kbd">⌘K</kbd> to search any page.
    </p>
  {/if}

  {#snippet actions()}
    {#if isServerError}
      <VButton variant="secondary" size="md" onclick={reload}>Try again</VButton>
    {:else}
      <VButton variant="secondary" size="md" onclick={goBack}>Go back</VButton>
    {/if}
  {/snippet}
</VErrorPage>
