<script lang="ts">
  import { FileQuestion, ArrowLeft } from '@lucide/svelte';
</script>

<div
  class="flex min-h-screen items-center justify-center p-6"
  style="
    background-color: var(--bg-body);
    color: var(--text-primary);
    background-image: radial-gradient(circle, color-mix(in srgb, var(--border-strong) 40%, transparent) 1px, transparent 1px);
    background-size: 24px 24px;
  "
>
  <div class="vexa-page-enter vexa-card w-full max-w-md p-8 text-center">
    <div
      class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl"
      style="background: var(--primary-soft); color: var(--primary)"
    >
      <FileQuestion size={26} strokeWidth={1.75} />
    </div>
    <p class="font-mono text-xs font-semibold tracking-widest uppercase" style="color: var(--primary)">
      HTTP 404 · Not Found
    </p>
    <h1 class="mt-2 text-2xl font-bold tracking-tight">Page Not Found</h1>
    <p class="mt-2 text-xs leading-relaxed" style="color: var(--text-secondary)">
      We couldn't find the route you requested. It may have been moved or does not exist in this workspace.
    </p>
    <a
      href="/dashboards/analytics"
      class="vexa-btn-primary mt-6 inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-xs font-semibold"
    >
      <ArrowLeft size={14} /> Back to Dashboard
    </a>
  </div>
</div>
