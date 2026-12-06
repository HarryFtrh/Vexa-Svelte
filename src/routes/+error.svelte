<script lang="ts">
  import { page } from '$app/state';
  import { Compass, RotateCw, ServerCrash, ShieldAlert } from '@lucide/svelte';
  import { VErrorPage } from '#lib/components/ui';

  const status = $derived(page.status || 404);
  const isServerError = $derived(status >= 500);
  const isForbidden = $derived(status === 403);

  const badge = $derived(isServerError ? 'Server Error' : isForbidden ? 'Forbidden' : 'Not Found');
  const illustration = $derived(
    isServerError
      ? '/illustrations/error-500.webp'
      : isForbidden
        ? '/illustrations/error-403.webp'
        : '/illustrations/error-404.webp'
  );
  const title = $derived(
    isServerError ? 'Internal server error' : isForbidden ? 'Access denied' : 'Page not found'
  );
  const description = $derived(
    isServerError
      ? 'Something went wrong on our end. Please try again in a moment.'
      : isForbidden
        ? "You don't have permission to view this page. Contact your administrator if you think this is a mistake."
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

<VErrorPage code={String(status)} {badge} {tone} {illustration} {title} {description}>
  {#snippet icon()}
    {#if isServerError}
      <ServerCrash size={13} strokeWidth={2} />
    {:else if isForbidden}
      <ShieldAlert size={13} strokeWidth={2} />
    {:else}
      <Compass size={13} strokeWidth={2} />
    {/if}
  {/snippet}
  {#snippet actions()}
    {#if isServerError}
      <button
        type="button"
        class="vexa-table-row border-border inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-4 py-2.5 text-xs font-semibold"
        onclick={reload}
      >
        <RotateCw size={13} />
        Try again
      </button>
    {:else}
      <button
        type="button"
        class="vexa-table-row border-border cursor-pointer rounded-lg border px-4 py-2.5 text-xs font-semibold"
        onclick={goBack}
      >
        Go back
      </button>
    {/if}
  {/snippet}
</VErrorPage>
