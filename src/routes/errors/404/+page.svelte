<script lang="ts">
  import { FileQuestion } from '@lucide/svelte';
  import { VErrorPage } from '#lib/components/ui';
</script>

<VErrorPage
  code="404"
  badge="Not Found"
  title="Page Not Found"
  description="We couldn't find the route you requested. It may have been moved or does not exist in this workspace."
>
  {#snippet icon()}
    <FileQuestion size={26} strokeWidth={1.75} />
  {/snippet}
</VErrorPage>
