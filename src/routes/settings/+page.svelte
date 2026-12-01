<script lang="ts">
  import { VPageHeader } from '#lib/components/ui';
  import AppearanceStudio from '#lib/components/layout/AppearanceStudio.svelte';
</script>

<div class="space-y-6">
  <VPageHeader
    title="Settings"
    subtitle="Customize theme mode, accent palette, typography, and layout preferences."
  />
  <AppearanceStudio />
</div>
