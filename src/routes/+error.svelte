<script lang="ts">
  import { page } from '$app/state';
  import { RotateCw } from '@lucide/svelte';
  import { VErrorPage } from '#lib/components/ui';

  const status = $derived(page.status || 404);
  const isServerError = $derived(status >= 500);
  const isForbidden = $derived(status === 403);

  const title = $derived(
    isServerError ? 'Internal server error' : isForbidden ? 'Access denied' : 'Page not found'
  );
  const description = $derived(
    isServerError
      ? 'Something went wrong on our end. Please try again in a moment.'
      : isForbidden
        ? "You don't have permission to view this page. Contact your workspace administrator if you think this is a mistake."
        : "The page you're looking for doesn't exist or has been moved."
  );
  const tone = $derived<'primary' | 'danger'>(isServerError || isForbidden ? 'danger' : 'primary');

  const goBack = () => {
    window.history.back();
  };
  const reload = () => {
    window.location.reload();
  };
</script>

<VErrorPage code={String(status)} {tone} {title} {description}>
  {#snippet actions()}
    {#if isServerError}
      <button
        type="button"
        class="border-border bg-surface text-foreground hover:bg-subtle rounded-control inline-flex cursor-pointer items-center gap-1.5 border px-4 py-2 text-xs font-semibold transition-colors"
        onclick={reload}
      >
        <RotateCw size={13} />
        Try again
      </button>
    {:else}
      <button
        type="button"
        class="border-border bg-surface text-foreground hover:bg-subtle rounded-control cursor-pointer border px-4 py-2 text-xs font-semibold transition-colors"
        onclick={goBack}
      >
        Go back
      </button>
    {/if}
  {/snippet}
</VErrorPage>
