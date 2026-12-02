<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import SignaturePad from 'signature_pad';
  import { Download, Eraser, Undo2 } from '@lucide/svelte';

  let {
    value = $bindable(''),
    label = 'Digital Signature',
    height = 160,
    disabled = false
  }: {
    value?: string;
    label?: string;
    height?: number;
    disabled?: boolean;
  } = $props();

  let canvasEl: HTMLCanvasElement | null = $state(null);
  let isEmpty = $state(true);
  let pad: SignaturePad | null = null;
  let ro: ResizeObserver | null = null;
  let mo: MutationObserver | null = null;

  const resolvePenColor = () =>
    typeof window !== 'undefined'
      ? getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim() || '#1f232e'
      : '#1f232e';

  const resizeCanvas = () => {
    if (!canvasEl || !pad) return;
    const data = pad.toData();
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    canvasEl.width = canvasEl.offsetWidth * ratio;
    canvasEl.height = height * ratio;
    const ctx = canvasEl.getContext('2d');
    if (ctx) ctx.scale(ratio, ratio);
    pad.clear();
    if (data.length > 0) {
      pad.fromData(data);
      isEmpty = false;
    }
  };

  const syncOutput = () => {
    if (!pad) return;
    isEmpty = pad.isEmpty();
    value = isEmpty ? '' : pad.toDataURL('image/png');
  };

  const undo = () => {
    if (!pad) return;
    const data = pad.toData();
    if (data.length === 0) return;
    data.pop();
    pad.fromData(data);
    syncOutput();
  };

  const clear = () => {
    if (!pad) return;
    pad.clear();
    syncOutput();
  };

  const downloadPng = () => {
    if (!pad || pad.isEmpty()) return;
    const a = document.createElement('a');
    a.href = pad.toDataURL('image/png');
    a.download = 'vexa-signature.png';
    a.click();
  };

  onMount(() => {
    if (!canvasEl) return;
    pad = new SignaturePad(canvasEl, {
      penColor: resolvePenColor(),
      minWidth: 1.2,
      maxWidth: 2.6
    });
    if (disabled) pad.off();
    pad.addEventListener('endStroke', syncOutput);
    resizeCanvas();

    ro = new ResizeObserver(resizeCanvas);
    ro.observe(canvasEl);

    mo = new MutationObserver(() => {
      if (pad) pad.penColor = resolvePenColor();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  });

  onDestroy(() => {
    ro?.disconnect();
    mo?.disconnect();
    pad?.removeEventListener('endStroke', syncOutput);
    pad?.off();
    pad = null;
  });
</script>

<div class="space-y-1.5">
  <div class="flex items-center justify-between gap-2">
    {#if label}
      <span class="text-xs font-semibold">{label}</span>
    {/if}
    <div class="flex items-center gap-1">
      <button
        type="button"
        class="vexa-table-row inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium disabled:opacity-40"
        style="border-color: var(--border-color); color: var(--text-secondary)"
        disabled={isEmpty || disabled}
        onclick={undo}
      >
        <Undo2 size={12} /> Undo
      </button>
      <button
        type="button"
        class="vexa-table-row inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium disabled:opacity-40"
        style="border-color: var(--border-color); color: var(--text-secondary)"
        disabled={isEmpty || disabled}
        onclick={clear}
      >
        <Eraser size={12} /> Clear
      </button>
      <button
        type="button"
        class="vexa-table-row inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium disabled:opacity-40"
        style="border-color: var(--border-color); color: var(--text-secondary)"
        disabled={isEmpty || disabled}
        onclick={downloadPng}
      >
        <Download size={12} /> PNG
      </button>
    </div>
  </div>

  <div
    class="relative overflow-hidden rounded-lg border border-dashed"
    style="border-color: var(--border-strong); background-color: var(--bg-input)"
  >
    <canvas bind:this={canvasEl} class="block w-full touch-none" style="height: {height}px"></canvas>
    {#if isEmpty}
      <span
        class="pointer-events-none absolute inset-0 flex items-center justify-center text-xs"
        style="color: var(--text-muted)"
      >
        Sign here with mouse or touch
      </span>
    {/if}
  </div>
</div>
