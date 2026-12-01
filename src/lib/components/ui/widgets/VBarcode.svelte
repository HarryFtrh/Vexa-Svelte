<script lang="ts">
  import { onMount } from 'svelte';
  import JsBarcode from 'jsbarcode';

  let {
    value,
    format = 'CODE128',
    height = 44,
    width = 1.6,
    displayValue = true
  }: {
    value: string;
    format?: 'CODE128' | 'EAN13' | 'CODE39' | 'ITF14';
    height?: number;
    width?: number;
    displayValue?: boolean;
  } = $props();

  let svgEl: SVGSVGElement | null = $state(null);

  const renderBarcode = (val: string, fmt: string, h: number, w: number, showText: boolean) => {
    if (!svgEl || !val) return;
    try {
      JsBarcode(svgEl, val, {
        format: fmt,
        height: h,
        width: w,
        displayValue: showText,
        fontSize: 11,
        margin: 6,
        background: '#ffffff',
        lineColor: '#1f232e'
      });
    } catch {
      // Fallback gracefully if an invalid format string is passed during typing
    }
  };

  onMount(() => {
    renderBarcode(value, format, height, width, displayValue);
  });

  $effect(() => {
    renderBarcode(value, format, height, width, displayValue);
  });
</script>

<div
  class="inline-flex items-center justify-center rounded-lg border bg-white px-2 py-1.5"
  style="border-color: var(--border-color)"
>
  <svg bind:this={svgEl} class="max-w-full"></svg>
</div>
