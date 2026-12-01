<script lang="ts">
  import { Compass } from '@lucide/svelte';
  import { VErrorPage } from '#lib/components/ui';
</script>

<VErrorPage
  code="404"
  badge="Not Found"
  illustration="/illustrations/error-404.jpg"
  illustrationAlt="Minimalist aluminum compass resting on folded architectural grid"
  title="Page Not Found"
  description="We couldn't find the route you requested. It may have been moved, renamed, or does not exist in this workspace."
>
  {#snippet icon()}
    <Compass size={13} strokeWidth={2} />
  {/snippet}
</VErrorPage>
