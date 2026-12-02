<script lang="ts">
  import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Printer, Loader2 } from '@lucide/svelte';
  import { renderPdfPageToCanvas } from '#lib/utils/pdf';

  let {
    source,
    title = 'Document Preview',
    initialScale = 1.25
  }: {
    source: string | Uint8Array | ArrayBuffer;
    title?: string;
    initialScale?: number;
  } = $props();

  let canvasEl = $state<HTMLCanvasElement | null>(null);
  let page = $state(1);
  let totalPages = $state(1);
  let scale = $state(1.25);
  let initializedScale = false;
  let loading = $state(false);
  let errorText = $state('');

  $effect(() => {
    if (!initializedScale) {
      scale = initialScale;
      initializedScale = true;
    }
    const target = canvasEl;
    const currentSource = source;
    const currentPage = page;
    const currentScale = scale;
    if (!target || !currentSource) return;

    loading = true;
    errorText = '';
    void renderPdfPageToCanvas(currentSource, target, currentPage, currentScale)
      .then((res) => {
        totalPages = res.totalPages;
      })
      .catch((err: unknown) => {
        errorText = err instanceof Error ? err.message : 'Unable to render PDF document.';
      })
      .finally(() => {
        loading = false;
      });
  });
</script>

<div
  class="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-card)]"
>
  <div
    class="no-print flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] px-3.5 py-2"
  >
    <span class="text-xs font-semibold text-[var(--text-primary)]">{title}</span>
    <div class="flex flex-wrap items-center gap-1.5 text-xs">
      <button
        type="button"
        aria-label="Previous page"
        disabled={page <= 1 || loading}
        class="rounded border border-[var(--border-color)] p-1 text-[var(--text-primary)] disabled:opacity-40"
        onclick={() => (page = Math.max(1, page - 1))}
      >
        <ChevronLeft class="h-3.5 w-3.5" />
      </button>
      <span class="px-1 font-mono text-[11px] text-[var(--text-muted)]">
        {page} / {totalPages}
      </span>
      <button
        type="button"
        aria-label="Next page"
        disabled={page >= totalPages || loading}
        class="rounded border border-[var(--border-color)] p-1 text-[var(--text-primary)] disabled:opacity-40"
        onclick={() => (page = Math.min(totalPages, page + 1))}
      >
        <ChevronRight class="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        aria-label="Zoom out"
        class="ml-1 rounded border border-[var(--border-color)] p-1 text-[var(--text-primary)]"
        onclick={() => (scale = Math.max(0.6, +(scale - 0.2).toFixed(2)))}
      >
        <ZoomOut class="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        aria-label="Zoom in"
        class="rounded border border-[var(--border-color)] p-1 text-[var(--text-primary)]"
        onclick={() => (scale = Math.min(2.4, +(scale + 0.2).toFixed(2)))}
      >
        <ZoomIn class="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        class="ml-1 inline-flex items-center gap-1 rounded bg-[var(--primary)] px-2.5 py-1 text-[11px] font-semibold text-[var(--primary-foreground)]"
        onclick={() => typeof window !== 'undefined' && window.print()}
      >
        <Printer class="h-3 w-3" />
        Print
      </button>
    </div>
  </div>

  <div class="relative flex min-h-[280px] items-center justify-center overflow-auto bg-[var(--bg-input)] p-4">
    {#if loading}
      <Loader2 class="absolute h-6 w-6 animate-spin text-[var(--primary)]" />
    {/if}
    {#if errorText}
      <p class="text-xs text-[var(--danger)]">{errorText}</p>
    {:else}
      <canvas bind:this={canvasEl} class="max-w-full rounded shadow-sm"></canvas>
    {/if}
  </div>
</div>
