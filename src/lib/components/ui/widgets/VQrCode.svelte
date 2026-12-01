<script lang="ts">
  import { onMount } from 'svelte';
  import QRCode from 'qrcode';

  let {
    value,
    size = 136,
    caption = ''
  }: {
    value: string;
    size?: number;
    caption?: string;
  } = $props();

  let canvasEl: HTMLCanvasElement | null = $state(null);

  const renderQr = async (val: string, sz: number) => {
    if (!canvasEl || !val) return;
    await QRCode.toCanvas(canvasEl, val, {
      width: sz,
      margin: 1,
      color: { dark: '#1f232e', light: '#ffffff' }
    });
  };

  onMount(() => {
    renderQr(value, size);
  });

  $effect(() => {
    renderQr(value, size);
  });
</script>

<div class="inline-flex flex-col items-center gap-1.5">
  <div class="inline-flex rounded-xl border bg-white p-2.5" style="border-color: var(--border-color)">
    <canvas bind:this={canvasEl} width={size} height={size} class="block rounded"></canvas>
  </div>
  {#if caption}
    <span class="font-mono text-[10px]" style="color: var(--text-muted)">{caption}</span>
  {/if}
</div>
