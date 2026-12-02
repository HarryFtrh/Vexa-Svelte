<script module lang="ts">
  export interface VDataMatrixProps {
    /** Encoded value, e.g. GS1 string `(01)08991234567890(17)271231(10)BATCH01`. */
    value: string;
    /** Barcode symbology (`gs1datamatrix`, `datamatrix`, `gs1-128`, `pdf417`). */
    bcid?: 'gs1datamatrix' | 'datamatrix' | 'gs1-128' | 'pdf417';
    scale?: number;
    includeText?: boolean;
    label?: string;
  }
</script>

<script lang="ts">
  let {
    value,
    bcid = 'gs1datamatrix',
    scale = 3,
    includeText = false,
    label = ''
  }: VDataMatrixProps = $props();

  let canvasEl = $state<HTMLCanvasElement | null>(null);
  let errorText = $state('');

  $effect(() => {
    const target = canvasEl;
    const text = value.trim();
    const currentBcid = bcid;
    const currentScale = scale;
    const currentIncludeText = includeText;
    if (!target || !text) return;

    errorText = '';
    void import('bwip-js/browser')
      .then((bwipjs) => {
        bwipjs.toCanvas(target, {
          bcid: currentBcid,
          text,
          scale: currentScale,
          includetext: currentIncludeText,
          textxalign: 'center'
        });
      })
      .catch((err: unknown) => {
        errorText = err instanceof Error ? err.message : 'Unable to render 2D barcode.';
      });
  });
</script>

<div
  class="inline-flex max-w-full flex-col items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--white)] p-3 text-[var(--zinc-900)]"
>
  <canvas bind:this={canvasEl} class="max-w-full" aria-label={label || value}></canvas>
  {#if label}
    <span class="font-mono text-[11px] font-medium text-[var(--zinc-800)]">{label}</span>
  {/if}
  {#if errorText}
    <span class="text-[11px] text-[var(--danger)]">{errorText}</span>
  {/if}
</div>
