<script lang="ts">
  import { onMount } from 'svelte';
  import type { EChartsCoreOption } from 'echarts/core';
  import {
    PROVINCE_COORDS,
    fetchProvinces,
    fetchRegencies,
    fetchDistricts,
    fetchVillages,
    formatWilayahName,
    geocodeWilayah,
    type WilayahItem
  } from '#lib/data';
  import { getChartPalette } from '#lib/utils/theme';
  import { themeStore } from '#lib/stores/theme.svelte';
  import {
    VBadge,
    VButton,
    VCard,
    VCopyButton,
    VEChart,
    VPageHeader,
    VSearchInput,
    VSegmented,
    VStatCard
  } from '#lib/components/ui';
  import IndonesiaMapCanvas from '#lib/components/map/IndonesiaMapCanvas.svelte';
  import { RotateCcw, MapPin, Loader2, Globe, Building2, Layers, Compass } from '@lucide/svelte';

  const TOP_PROVINCES = [
    { id: '31', name: 'DKI Jakarta', volume: 412, outlets: 318 },
    { id: '32', name: 'Jawa Barat', volume: 348, outlets: 264 },
    { id: '35', name: 'Jawa Timur', volume: 296, outlets: 215 },
    { id: '33', name: 'Jawa Tengah', volume: 244, outlets: 178 },
    { id: '36', name: 'Banten', volume: 186, outlets: 112 },
    { id: '51', name: 'Bali', volume: 162, outlets: 84 },
    { id: '12', name: 'Sumatera Utara', volume: 145, outlets: 68 },
    { id: '73', name: 'Sulawesi Selatan', volume: 118, outlets: 45 }
  ];

  let provinces = $state<WilayahItem[]>([]);
  let regencies = $state<WilayahItem[]>([]);
  let districts = $state<WilayahItem[]>([]);
  let villages = $state<WilayahItem[]>([]);

  let selectedProv = $state<WilayahItem | null>(null);
  let selectedReg = $state<WilayahItem | null>(null);
  let selectedDist = $state<WilayahItem | null>(null);
  let selectedVill = $state<WilayahItem | null>(null);

  let dataSource = $state<'live' | 'fallback'>('live');
  let loadingLevel = $state<string | null>(null);
  let searchTerm = $state('');
  let coords = $state<[number, number]>([-2.5489, 118.0149]);
  let mapZoom = $state(5);
  let markerTitle = $state('');
  let markerCode = $state('');
  let chartMetric = $state<'volume' | 'outlets'>('volume');

  let activeList = $derived.by(() => {
    const q = searchTerm.trim().toLowerCase();
    const base = selectedDist ? villages : selectedReg ? districts : selectedProv ? regencies : provinces;
    return q ? base.filter((i) => i.name.toLowerCase().includes(q) || i.id.includes(q)) : base;
  });

  let activeLevelLabel = $derived(
    selectedDist
      ? 'Kelurahan / Desa'
      : selectedReg
        ? 'Kecamatan'
        : selectedProv
          ? 'Kabupaten / Kota'
          : 'Provinsi'
  );

  let selectedCode = $derived(
    selectedVill?.id ?? selectedDist?.id ?? selectedReg?.id ?? selectedProv?.id ?? 'ID'
  );

  let fullPath = $derived(
    [selectedProv, selectedReg, selectedDist, selectedVill]
      .filter(Boolean)
      .map((x) => formatWilayahName(x!.name))
      .join(' / ') || 'Seluruh Indonesia'
  );

  const focusMap = (pos: [number, number], zoom: number, title: string, code: string) => {
    coords = pos;
    mapZoom = zoom;
    markerTitle = title;
    markerCode = code;
  };

  const selectProvince = async (prov: WilayahItem) => {
    selectedProv = prov;
    selectedReg = null;
    selectedDist = null;
    selectedVill = null;
    regencies = [];
    districts = [];
    villages = [];
    searchTerm = '';

    focusMap(PROVINCE_COORDS[prov.id] ?? [-2.5489, 118.0149], 8, formatWilayahName(prov.name), prov.id);

    loadingLevel = 'regencies';
    const res = await fetchRegencies(prov.id);
    regencies = res.items;
    dataSource = res.source;
    loadingLevel = null;
  };

  const selectProvinceById = (id: string) => {
    const found = provinces.find((p) => p.id === id);
    const top = TOP_PROVINCES.find((p) => p.id === id);
    if (found) selectProvince(found);
    else if (top) selectProvince({ id: top.id, name: top.name.toUpperCase() });
  };

  const selectRegency = async (reg: WilayahItem) => {
    selectedReg = reg;
    selectedDist = null;
    selectedVill = null;
    districts = [];
    villages = [];
    searchTerm = '';

    loadingLevel = 'districts';
    const [res, pos] = await Promise.all([
      fetchDistricts(reg.id),
      geocodeWilayah(`${reg.name}, ${selectedProv?.name ?? ''}, Indonesia`, coords)
    ]);
    districts = res.items;
    dataSource = res.source;
    loadingLevel = null;
    focusMap(pos, 11, formatWilayahName(reg.name), reg.id);
  };

  const selectDistrict = async (dist: WilayahItem) => {
    selectedDist = dist;
    selectedVill = null;
    villages = [];
    searchTerm = '';

    loadingLevel = 'villages';
    const [res, pos] = await Promise.all([
      fetchVillages(dist.id),
      geocodeWilayah(`${dist.name}, ${selectedReg?.name ?? ''}, Indonesia`, coords)
    ]);
    villages = res.items;
    dataSource = res.source;
    loadingLevel = null;
    focusMap(pos, 13, formatWilayahName(dist.name), dist.id);
  };

  const selectVillage = async (vill: WilayahItem) => {
    selectedVill = vill;
    const pos = await geocodeWilayah(
      `${vill.name}, ${selectedDist?.name ?? ''}, ${selectedReg?.name ?? ''}, Indonesia`,
      coords
    );
    focusMap(pos, 15, formatWilayahName(vill.name), vill.id);
  };

  const handleListClick = (item: WilayahItem) => {
    if (selectedDist) selectVillage(item);
    else if (selectedReg) selectDistrict(item);
    else if (selectedProv) selectRegency(item);
    else selectProvince(item);
  };

  const resetSelection = () => {
    selectedProv = null;
    selectedReg = null;
    selectedDist = null;
    selectedVill = null;
    regencies = [];
    districts = [];
    villages = [];
    searchTerm = '';
    focusMap([-2.5489, 118.0149], 5, '', '');
  };

  let provinceChartOption = $derived.by<EChartsCoreOption>(() => {
    const { primary, muted, grid, card, text } = getChartPalette(
      themeStore.config.mode,
      themeStore.config.preset
    );
    const isVol = chartMetric === 'volume';
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: card,
        borderColor: grid,
        textStyle: { color: text, fontSize: 12 }
      },
      grid: { top: 8, right: 48, bottom: 18, left: 108 },
      xAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: grid, type: 'dashed' } },
        axisLabel: { color: muted, fontSize: 11, formatter: isVol ? '{value}k' : '{value}' }
      },
      yAxis: {
        type: 'category',
        inverse: true,
        data: TOP_PROVINCES.map((p) => p.name),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: text, fontSize: 11, fontWeight: 500 }
      },
      series: [
        {
          name: isVol ? 'Transaksi (k)' : 'Cabang Aktif',
          type: 'bar',
          barMaxWidth: 16,
          label: {
            show: true,
            position: 'right',
            color: muted,
            fontSize: 11,
            fontFamily: 'JetBrains Mono, monospace',
            formatter: isVol ? '{c}k' : '{c}'
          },
          data: TOP_PROVINCES.map((p) => ({
            value: isVol ? p.volume : p.outlets,
            itemStyle: {
              color: selectedProv?.id === p.id || (!selectedProv && p.id === '31') ? primary : `${primary}55`,
              borderRadius: [0, 6, 6, 0]
            }
          }))
        }
      ]
    };
  });

  let regionDonutOption = $derived.by<EChartsCoreOption>(() => {
    const { primary, muted, grid, card, text, success, info, warning, violet, pink } = getChartPalette(
      themeStore.config.mode,
      themeStore.config.preset
    );
    return {
      tooltip: {
        trigger: 'item',
        backgroundColor: card,
        borderColor: grid,
        textStyle: { color: text, fontSize: 12 },
        formatter: '{b}: {c}%'
      },
      title: {
        text: '1,284',
        subtext: 'Outlets',
        left: 'center',
        top: '34%',
        textStyle: { color: text, fontSize: 20, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace' },
        subtextStyle: { color: muted, fontSize: 11 }
      },
      legend: { bottom: 0, textStyle: { color: muted, fontSize: 11 }, itemWidth: 10, itemHeight: 10 },
      series: [
        {
          name: 'Sebaran Wilayah',
          type: 'pie',
          radius: ['56%', '76%'],
          center: ['50%', '43%'],
          itemStyle: { borderRadius: 6, borderColor: card, borderWidth: 2 },
          label: { show: false },
          data: [
            { value: 58, name: 'Jawa', itemStyle: { color: primary } },
            { value: 18, name: 'Sumatera', itemStyle: { color: success } },
            { value: 9, name: 'Kalimantan', itemStyle: { color: info } },
            { value: 8, name: 'Sulawesi', itemStyle: { color: warning } },
            { value: 5, name: 'Bali & Nusra', itemStyle: { color: violet } },
            { value: 2, name: 'Papua & Maluku', itemStyle: { color: pink } }
          ]
        }
      ]
    };
  });

  onMount(async () => {
    loadingLevel = 'provinces';
    const res = await fetchProvinces();
    provinces = res.items;
    dataSource = res.source;
    loadingLevel = null;
  });
</script>

<div class="vexa-page-enter space-y-5">
  <VPageHeader
    title="Peta Wilayah Indonesia"
    subtitle="Eksplorasi hierarki 4 level: Provinsi → Kabupaten/Kota → Kecamatan → Kelurahan/Desa"
  >
    {#snippet actions()}
      <VBadge variant={dataSource === 'live' ? 'success' : 'warning'}>
        {dataSource === 'live' ? 'API Wilayah Live' : 'Offline Fallback'}
      </VBadge>
      <VButton variant="secondary" onclick={resetSelection}>
        <RotateCcw size={13} /> Reset Indonesia
      </VButton>
    {/snippet}
  </VPageHeader>

  <!-- Bento Regional KPI Strip -->
  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <VStatCard label="Total Provinsi" value={provinces.length || 38} hero>
      {#snippet icon()}<Globe size={15} strokeWidth={1.75} />{/snippet}
    </VStatCard>
    <VStatCard label="Active Outlets" value="1,284" tone="success">
      {#snippet icon()}<Building2 size={15} strokeWidth={1.75} />{/snippet}
    </VStatCard>
    <VStatCard label={activeLevelLabel} value={activeList.length} tone="info">
      {#snippet icon()}<Layers size={15} strokeWidth={1.75} />{/snippet}
    </VStatCard>
    <VStatCard label="Kode BPS / Kemendagri" value={selectedCode} tone="warning">
      {#snippet icon()}<Compass size={15} strokeWidth={1.75} />{/snippet}
    </VStatCard>
  </div>

  <!-- Main Split Layout -->
  <div class="grid grid-cols-1 gap-4 lg:grid-cols-12">
    <div class="vexa-card flex flex-col gap-4 p-4 lg:col-span-4" style="max-height: 620px">
      <div class="grid grid-cols-1 gap-2.5">
        <div>
          <label
            for="wilayah-prov"
            class="mb-1 block text-[11px] font-semibold tracking-wider uppercase"
            style="color: var(--text-muted)"
          >
            1. Provinsi ({provinces.length})
          </label>
          <select
            id="wilayah-prov"
            class="vexa-input w-full px-3 py-1.5 text-xs"
            value={selectedProv?.id ?? ''}
            onchange={(e) => {
              const p = provinces.find((x) => x.id === (e.target as HTMLSelectElement).value);
              if (p) selectProvince(p);
              else resetSelection();
            }}
          >
            <option value="">-- Pilih Provinsi --</option>
            {#each provinces as p (p.id)}
              <option value={p.id}>{formatWilayahName(p.name)}</option>
            {/each}
          </select>
        </div>

        <div>
          <label
            for="wilayah-reg"
            class="mb-1 block text-[11px] font-semibold tracking-wider uppercase"
            style="color: var(--text-muted)"
          >
            2. Kabupaten / Kota ({regencies.length})
          </label>
          <select
            id="wilayah-reg"
            class="vexa-input w-full px-3 py-1.5 text-xs disabled:opacity-50"
            disabled={!selectedProv}
            value={selectedReg?.id ?? ''}
            onchange={(e) => {
              const r = regencies.find((x) => x.id === (e.target as HTMLSelectElement).value);
              if (r) selectRegency(r);
            }}
          >
            <option value="">-- Pilih Kab/Kota --</option>
            {#each regencies as r (r.id)}
              <option value={r.id}>{formatWilayahName(r.name)}</option>
            {/each}
          </select>
        </div>

        <div>
          <label
            for="wilayah-dist"
            class="mb-1 block text-[11px] font-semibold tracking-wider uppercase"
            style="color: var(--text-muted)"
          >
            3. Kecamatan ({districts.length})
          </label>
          <select
            id="wilayah-dist"
            class="vexa-input w-full px-3 py-1.5 text-xs disabled:opacity-50"
            disabled={!selectedReg}
            value={selectedDist?.id ?? ''}
            onchange={(e) => {
              const d = districts.find((x) => x.id === (e.target as HTMLSelectElement).value);
              if (d) selectDistrict(d);
            }}
          >
            <option value="">-- Pilih Kecamatan --</option>
            {#each districts as d (d.id)}
              <option value={d.id}>{formatWilayahName(d.name)}</option>
            {/each}
          </select>
        </div>

        <div>
          <label
            for="wilayah-vill"
            class="mb-1 block text-[11px] font-semibold tracking-wider uppercase"
            style="color: var(--text-muted)"
          >
            4. Kelurahan / Desa ({villages.length})
          </label>
          <select
            id="wilayah-vill"
            class="vexa-input w-full px-3 py-1.5 text-xs disabled:opacity-50"
            disabled={!selectedDist}
            value={selectedVill?.id ?? ''}
            onchange={(e) => {
              const v = villages.find((x) => x.id === (e.target as HTMLSelectElement).value);
              if (v) selectVillage(v);
            }}
          >
            <option value="">-- Pilih Kelurahan/Desa --</option>
            {#each villages as v (v.id)}
              <option value={v.id}>{formatWilayahName(v.name)}</option>
            {/each}
          </select>
        </div>
      </div>

      <div class="flex min-h-0 flex-1 flex-col border-t pt-3" style="border-color: var(--border-color)">
        <div class="mb-2 flex items-center justify-between">
          <span class="text-[11px] font-semibold tracking-wider uppercase" style="color: var(--text-muted)">
            Daftar {activeLevelLabel}
          </span>
          {#if loadingLevel}
            <Loader2 size={13} class="animate-spin" style="color: var(--primary)" />
          {/if}
        </div>
        <div class="mb-2">
          <VSearchInput bind:value={searchTerm} placeholder={`Cari ${activeLevelLabel.toLowerCase()}...`} />
        </div>
        <div class="flex-1 divide-y overflow-y-auto pr-1" style="border-color: var(--border-color)">
          {#each activeList as item (item.id)}
            <button
              type="button"
              class="vexa-table-row flex w-full cursor-pointer items-center justify-between rounded px-2 py-2 text-left text-xs"
              style={selectedVill?.id === item.id
                ? 'background-color: var(--primary-soft); color: var(--primary); font-weight: 600;'
                : ''}
              onclick={() => handleListClick(item)}
            >
              <span class="truncate">{formatWilayahName(item.name)}</span>
              <span class="ml-2 shrink-0 font-mono text-[10px]" style="color: var(--text-muted)">
                {item.id}
              </span>
            </button>
          {/each}
        </div>
      </div>
    </div>

    <div class="flex flex-col gap-4 lg:col-span-8">
      <div class="vexa-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div class="flex min-w-0 items-center gap-3">
          <div
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-md"
            style="background: var(--primary-soft); color: var(--primary)"
          >
            <MapPin size={17} />
          </div>
          <div class="min-w-0">
            <p class="truncate text-xs font-semibold">{fullPath}</p>
            <p class="mt-0.5 font-mono text-[11px]" style="color: var(--text-muted)">
              Kode: {selectedCode} · {coords[0].toFixed(4)}, {coords[1].toFixed(4)}
            </p>
          </div>
        </div>
        <VCopyButton
          value={`${selectedCode} — ${fullPath}`}
          label="Copy Wilayah"
          copiedLabel="Tersalin"
          size="sm"
        />
      </div>

      <IndonesiaMapCanvas
        {coords}
        zoom={mapZoom}
        selectedProvinceId={selectedProv?.id ?? null}
        {markerTitle}
        {markerCode}
        hotspots={TOP_PROVINCES}
        onSelectProvince={selectProvinceById}
      />
    </div>
  </div>

  <!-- Regional Analytics Charts -->
  <div class="grid grid-cols-1 gap-4 xl:grid-cols-12">
    <VCard
      class="xl:col-span-8"
      title="Top Provinsi — {chartMetric === 'volume' ? 'Volume Transaksi' : 'Cabang Aktif'}"
      subtitle="Klik bubble di peta atau pilih provinsi di atas untuk menyorot bar secara otomatis"
    >
      {#snippet actions()}
        <VSegmented
          bind:value={chartMetric}
          options={[
            { value: 'volume', label: 'Transaksi' },
            { value: 'outlets', label: 'Cabang' }
          ]}
        />
      {/snippet}
      <VEChart option={provinceChartOption} height="260px" />
    </VCard>

    <VCard class="xl:col-span-4" title="Sebaran per Pulau" subtitle="Proporsi tenant & outlet nasional (%)">
      <VEChart option={regionDonutOption} height="260px" />
    </VCard>
  </div>
</div>
