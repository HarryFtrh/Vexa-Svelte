<script lang="ts">
  import type { EChartsCoreOption } from 'echarts/core';
  import { ECOMMERCE_DATA } from '#lib/data';
  import { getChartPalette } from '#lib/utils/theme';
  import { withBase } from '#lib/utils/paths';
  import { themeStore } from '#lib/stores/theme.svelte';
  import VBadge from '#lib/components/ui/primitives/VBadge.svelte';
  import VCard from '#lib/components/ui/primitives/VCard.svelte';
  import VEChart from '#lib/components/ui/widgets/VEChart.svelte';
  import VPageHeader from '#lib/components/ui/navigation/VPageHeader.svelte';
  import VSegmented from '#lib/components/ui/navigation/VSegmented.svelte';
  import VStatCard from '#lib/components/ui/widgets/VStatCard.svelte';
  import { ShoppingBag, DollarSign, PackageCheck, Repeat } from '@lucide/svelte';

  const kpiIcons = [DollarSign, ShoppingBag, PackageCheck, Repeat];
  const statItems = ECOMMERCE_DATA.stats.map((s, idx) => ({ ...s, Icon: kpiIcons[idx % kpiIcons.length] }));

  type OrderFilter = 'All' | 'Delivered' | 'Shipped' | 'Processing';
  let orderFilter = $state<OrderFilter>('All');
  const orderFilters: OrderFilter[] = ['All', 'Delivered', 'Shipped', 'Processing'];

  let filteredOrders = $derived(
    orderFilter === 'All'
      ? ECOMMERCE_DATA.recentOrders
      : ECOMMERCE_DATA.recentOrders.filter((o) => o.status === orderFilter)
  );

  let volumeOption = $derived.by<EChartsCoreOption>(() => {
    const { primary, muted, grid, card, text, success } = getChartPalette(
      themeStore.config.mode,
      themeStore.config.preset
    );
    const report = ECOMMERCE_DATA.revenueReport;

    return {
      tooltip: {
        trigger: 'axis',
        backgroundColor: card,
        borderColor: grid,
        textStyle: { color: text, fontSize: 12 },
        axisPointer: { type: 'shadow' }
      },
      grid: { top: 24, right: 14, bottom: 26, left: 42 },
      xAxis: {
        type: 'category',
        data: report.map((r) => r.month),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: muted, fontSize: 11 }
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: grid, type: 'dashed' } },
        axisLabel: { color: muted, fontSize: 11, formatter: '${value}k' }
      },
      series: [
        {
          name: 'Net Volume',
          type: 'bar',
          barMaxWidth: 18,
          itemStyle: { color: primary, borderRadius: [5, 5, 2, 2] },
          data: report.map((r) => r.net)
        },
        {
          name: 'Refunds',
          type: 'bar',
          barMaxWidth: 14,
          itemStyle: { color: 'rgba(239, 68, 68, 0.78)', borderRadius: [5, 5, 2, 2] },
          data: report.map((r) => r.refunds)
        },
        {
          name: 'Net Margin',
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 6,
          lineStyle: { width: 2, color: success },
          itemStyle: { color: success },
          data: report.map((r) => Math.max(0, r.net - r.refunds))
        }
      ]
    };
  });
</script>

<div class="vexa-page-enter space-y-6">
  <VPageHeader
    title="Commerce Operations"
    subtitle="Order volume, net settlements, SKU inventory, and fulfillment ledger."
  >
    {#snippet actions()}
      <a
        href={withBase('/apps/invoice')}
        class="vexa-btn-primary rounded-md px-3.5 py-2 text-xs font-semibold"
      >
        View Invoices
      </a>
    {/snippet}
  </VPageHeader>

  <div class="vexa-auto-grid gap-4">
    {#each statItems as s, idx}
      <VStatCard label={s.label} value={s.value} delta={s.delta} hero={idx === 0}>
        {#snippet icon()}<s.Icon size={14} />{/snippet}
      </VStatCard>
    {/each}
  </div>

  <div class="grid grid-cols-1 gap-4 xl:grid-cols-12">
    <VCard
      class="xl:col-span-8"
      title="Net Volume vs Refunds"
      subtitle="Interactive ECharts monthly settlement & net margin ($k)"
    >
      {#snippet actions()}
        <div class="text-muted flex items-center gap-3 text-[11px]">
          <span class="flex items-center gap-1.5">
            <span class="bg-primary h-2 w-2 rounded-sm"></span> Net
          </span>
          <span class="flex items-center gap-1.5">
            <span class="bg-danger h-2 w-2 rounded-sm"></span> Refunds
          </span>
          <span class="flex items-center gap-1.5">
            <span class="bg-success h-2 w-2 rounded-full"></span> Margin
          </span>
        </div>
      {/snippet}
      <VEChart option={volumeOption} height="240px" />
    </VCard>

    <VCard class="xl:col-span-4" title="Top Performing SKUs" subtitle="Inventory & unit velocity">
      {#snippet actions()}
        <VBadge variant="neutral">Top {ECOMMERCE_DATA.topProducts.length}</VBadge>
      {/snippet}
      <div class="border-border divide-y">
        {#each ECOMMERCE_DATA.topProducts as p, idx}
          <div class="vexa-table-row -mx-2 flex items-center justify-between gap-3 rounded-md px-2 py-2.5">
            <div class="flex min-w-0 items-center gap-2.5">
              <span
                class="flex h-6 w-6 shrink-0 items-center justify-center rounded font-mono text-[10px] font-bold {idx ===
                0
                  ? 'bg-primary-soft text-primary'
                  : 'bg-subtle text-muted'}"
              >
                0{idx + 1}
              </span>
              <div class="min-w-0">
                <p class="truncate text-xs font-semibold">{p.name}</p>
                <p class="text-muted font-mono text-[10px]">{p.sku} · {p.stock}</p>
              </div>
            </div>
            <div class="shrink-0 text-right">
              <p class="font-mono-num text-xs font-semibold">{p.price}</p>
              <p class="text-muted text-[10px]">{p.sales}</p>
            </div>
          </div>
        {/each}
      </div>
    </VCard>
  </div>

  <VCard class="overflow-x-auto" title="Recent Orders">
    {#snippet actions()}
      <VBadge variant="neutral">{filteredOrders.length}</VBadge>
      <VSegmented bind:value={orderFilter} options={orderFilters} />
    {/snippet}
    <table class="w-full text-left text-xs">
      <thead>
        <tr class="border-border text-muted border-b text-[10px] tracking-wider uppercase">
          <th class="pb-2.5 pl-2">Order</th>
          <th class="pb-2.5">Customer</th>
          <th class="pb-2.5">Item</th>
          <th class="pb-2.5">Date</th>
          <th class="pb-2.5">Total</th>
          <th class="pr-2 pb-2.5 text-right">Status</th>
        </tr>
      </thead>
      <tbody class="border-border divide-y">
        {#each filteredOrders as o}
          <tr class="vexa-table-row">
            <td class="text-primary py-3 pl-2 font-mono font-semibold">{o.id}</td>
            <td class="py-3 font-medium">{o.customer}</td>
            <td class="py-3">{o.product}</td>
            <td class="text-secondary py-3">{o.date}</td>
            <td class="font-mono-num py-3 font-semibold">{o.amount}</td>
            <td class="py-3 pr-2 text-right">
              <VBadge
                variant={o.status === 'Delivered'
                  ? 'success'
                  : o.status === 'Shipped'
                    ? 'info'
                    : o.status === 'Processing'
                      ? 'warning'
                      : 'danger'}
              >
                {o.status}
              </VBadge>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </VCard>
</div>
