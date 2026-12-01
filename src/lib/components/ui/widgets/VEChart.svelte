<script module lang="ts">
  let echartsPromise: Promise<typeof import('echarts/core')> | null = null;

  function loadECharts() {
    if (!echartsPromise) {
      echartsPromise = import('#lib/utils/echarts').then((m) => m.echarts);
    }
    return echartsPromise;
  }
</script>

<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import type { ECharts, EChartsCoreOption } from 'echarts/core';
  import { Download } from '@lucide/svelte';
  import { getChartPalette } from '#lib/utils/theme';

  let {
    option,
    height = '300px',
    exportable = false,
    exportName = 'vexa-chart'
  }: {
    option: EChartsCoreOption;
    height?: string;
    exportable?: boolean;
    exportName?: string;
  } = $props();

  let el: HTMLDivElement | undefined = $state();
  let ready = $state(false);
  let chart: ECharts | null = null;
  let ro: ResizeObserver | null = null;
  let mo: MutationObserver | null = null;
  let disposed = false;

  const getThemeAwareOption = (optInput: EChartsCoreOption): EChartsCoreOption => {
    const styles = typeof window !== 'undefined' ? getComputedStyle(document.documentElement) : null;
    const fallback = getChartPalette(
      typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
        ? 'dark'
        : 'light',
      'indigo'
    );
    const textColor = styles?.getPropertyValue('--text-secondary').trim() || fallback.muted;
    const cardBg = styles?.getPropertyValue('--bg-card').trim() || fallback.card;
    const borderColor = styles?.getPropertyValue('--border-color').trim() || fallback.grid;
    const primaryText = styles?.getPropertyValue('--text-primary').trim() || fallback.text;

    const opt = optInput as Record<string, unknown>;
    return {
      textStyle: { color: textColor },
      ...opt,
      tooltip:
        opt.tooltip && typeof opt.tooltip === 'object'
          ? {
              backgroundColor: cardBg,
              borderColor,
              textStyle: { color: primaryText, fontSize: 12 },
              ...(opt.tooltip as Record<string, unknown>)
            }
          : opt.tooltip
    };
  };

  const renderChart = (optInput: EChartsCoreOption) => {
    if (!chart) return;
    chart.setOption(getThemeAwareOption(optInput), { notMerge: true });
  };

  const exportPng = () => {
    if (!chart) return;
    const fallback = getChartPalette(
      document.documentElement.classList.contains('dark') ? 'dark' : 'light',
      'indigo'
    );
    const bg =
      getComputedStyle(document.documentElement).getPropertyValue('--bg-card').trim() || fallback.card;
    const url = chart.getDataURL({ type: 'png', pixelRatio: 2, backgroundColor: bg });
    const a = document.createElement('a');
    a.href = url;
    a.download = `${exportName}.png`;
    a.click();
  };

  $effect(() => {
    if (chart && option) {
      renderChart(option);
    }
  });

  onMount(async () => {
    if (!el) return;
    const echarts = await loadECharts();
    if (disposed || !el) return;
    chart = echarts.init(el, undefined, { renderer: 'canvas' });
    renderChart(option);
    ready = true;
    ro = new ResizeObserver(() => chart?.resize());
    ro.observe(el);

    mo = new MutationObserver(() => renderChart(option));
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-preset', 'class']
    });
  });

  onDestroy(() => {
    disposed = true;
    ro?.disconnect();
    mo?.disconnect();
    chart?.dispose();
    chart = null;
  });
</script>

<div class="relative w-full">
  {#if exportable && ready}
    <button
      type="button"
      class="vexa-no-print absolute top-0 right-0 z-10 inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition hover:opacity-80"
      style="background-color: var(--bg-card); border-color: var(--border-color); color: var(--text-secondary)"
      title="Download chart as PNG"
      onclick={exportPng}
    >
      <Download size={11} /> PNG
    </button>
  {/if}
  {#if !ready}
    <div class="vexa-skeleton absolute inset-0 rounded-xl"></div>
  {/if}
  <div bind:this={el} class="w-full" style="height: {height}"></div>
</div>
