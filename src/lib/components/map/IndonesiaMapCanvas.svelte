<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import 'leaflet/dist/leaflet.css';
  import type LType from 'leaflet';
  import { PROVINCE_COORDS } from '#lib/data';
  import { getChartPalette } from '#lib/utils/theme';
  import { themeStore } from '#lib/stores/theme.svelte';
  import VSegmented from '#lib/components/ui/navigation/VSegmented.svelte';

  export interface MapHotspot {
    id: string;
    name: string;
    volume: number;
    outlets: number;
  }

  type MapStyle = 'clean' | 'satellite' | 'terrain' | 'street';

  let {
    coords,
    zoom = 5,
    selectedProvinceId = null,
    markerTitle = '',
    markerCode = '',
    hotspots = [],
    height = '520px',
    onSelectProvince
  }: {
    coords: [number, number];
    zoom?: number;
    selectedProvinceId?: string | null;
    markerTitle?: string;
    markerCode?: string;
    hotspots?: MapHotspot[];
    height?: string;
    onSelectProvince?: (id: string) => void;
  } = $props();

  let mapEl: HTMLDivElement | undefined = $state();
  let mapStyle = $state<MapStyle>('clean');
  const mapStyles = [
    { value: 'clean', label: 'Clean' },
    { value: 'satellite', label: 'Satellite' },
    { value: 'terrain', label: 'Terrain' },
    { value: 'street', label: 'Street' }
  ];

  let L: typeof LType | null = null;
  let map: LType.Map | null = null;
  let tileGroup: LType.LayerGroup | null = null;
  let hotspotLayer: LType.LayerGroup | null = null;
  let marker: LType.Marker | null = null;
  let initialized = $state(false);

  const createPinIcon = () =>
    L!.divIcon({
      className: 'vexa-map-pin',
      html: `<div class="bg-primary" style="width:16px; height:16px; border-radius:9999px; border:3px solid var(--bg-card); box-shadow:0 0 0 4px var(--primary-ring), 0 4px 12px rgba(0,0,0,0.28)"></div>`,
      iconSize: [16, 16],
      iconAnchor: [8, 8]
    });

  const updateTileLayer = () => {
    if (!map || !L) return;
    if (tileGroup) tileGroup.remove();
    tileGroup = L.layerGroup().addTo(map);

    if (mapStyle === 'clean') {
      const isDark = themeStore.config.mode === 'dark';
      const base = isDark ? 'Canvas/World_Dark_Gray_Base' : 'Canvas/World_Light_Gray_Base';
      const refLabels = isDark ? 'Canvas/World_Dark_Gray_Reference' : 'Canvas/World_Light_Gray_Reference';
      L.tileLayer(`https://server.arcgisonline.com/ArcGIS/rest/services/${base}/MapServer/tile/{z}/{y}/{x}`, {
        attribution: '&copy; Esri',
        maxZoom: 16
      }).addTo(tileGroup);
      L.tileLayer(
        `https://server.arcgisonline.com/ArcGIS/rest/services/${refLabels}/MapServer/tile/{z}/{y}/{x}`,
        { maxZoom: 16, opacity: 0.9 }
      ).addTo(tileGroup);
    } else if (mapStyle === 'satellite') {
      L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        { attribution: '&copy; Esri World Imagery', maxZoom: 18 }
      ).addTo(tileGroup);
      L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
        { maxZoom: 18, opacity: 0.85 }
      ).addTo(tileGroup);
    } else if (mapStyle === 'terrain') {
      L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
        { attribution: '&copy; Esri Topo', maxZoom: 18 }
      ).addTo(tileGroup);
    } else {
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(tileGroup);
    }
  };

  const escapeHtml = (value: unknown): string =>
    String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const renderHotspots = () => {
    if (!map || !L) return;
    if (hotspotLayer) hotspotLayer.remove();
    hotspotLayer = L.layerGroup().addTo(map);

    const palette = getChartPalette(
      themeStore.config.mode,
      themeStore.config.preset,
      themeStore.config.customColor
    );
    for (const item of hotspots) {
      const pos = PROVINCE_COORDS[item.id];
      if (!pos) continue;
      const isSel = selectedProvinceId === item.id;
      const radius = Math.max(7, Math.round(item.volume / 24));
      const circle = L.circleMarker(pos, {
        radius: isSel ? radius + 3 : radius,
        color: palette.card,
        weight: isSel ? 2.5 : 1.5,
        fillColor: isSel ? palette.success : palette.info,
        fillOpacity: isSel ? 0.85 : 0.42
      });
      circle.bindTooltip(
        `<div style="font-size:11px;font-weight:600">${escapeHtml(item.name)}</div><div style="font-size:10px;opacity:0.8">${escapeHtml(item.volume)}k transaksi · ${escapeHtml(item.outlets)} cabang</div>`,
        { direction: 'top', offset: [0, -6] }
      );
      circle.on('click', () => onSelectProvince?.(item.id));
      circle.addTo(hotspotLayer);
    }
  };

  const syncViewport = () => {
    if (!map || !L) return;
    map.flyTo(coords, zoom, { duration: 0.85 });
    if (marker) {
      marker.remove();
      marker = null;
    }
    if (markerTitle) {
      marker = L.marker(coords, { icon: createPinIcon() })
        .addTo(map)
        .bindPopup(
          `<div style="font-family:var(--font-sans);min-width:160px">
            <div style="font-weight:700;font-size:13px;margin-bottom:2px">${escapeHtml(markerTitle)}</div>
            <div style="font-family:var(--font-mono);font-size:11px;opacity:0.75">Kode: ${escapeHtml(markerCode)}</div>
          </div>`
        )
        .openPopup();
    }
  };

  $effect(() => {
    if (!initialized) return;
    void themeStore.config.mode;
    void mapStyle;
    updateTileLayer();
  });

  $effect(() => {
    if (!initialized) return;
    void selectedProvinceId;
    void hotspots;
    void themeStore.config.mode;
    void themeStore.config.preset;
    renderHotspots();
  });

  $effect(() => {
    if (!initialized) return;
    void coords;
    void zoom;
    void markerTitle;
    void markerCode;
    syncViewport();
  });

  onMount(async () => {
    const leafletMod = await import('leaflet');
    L = leafletMod.default ?? leafletMod;
    if (mapEl && L) {
      map = L.map(mapEl, { zoomControl: true }).setView(coords, zoom);
      initialized = true;
      updateTileLayer();
      renderHotspots();
    }
  });

  onDestroy(() => {
    map?.remove();
    map = null;
  });
</script>

<div
  class="vexa-card relative flex-1 overflow-hidden {mapStyle === 'street' ? 'vexa-osm-dark' : ''}"
  style="min-height: {height}"
>
  <div class="absolute top-3 right-3 z-[400]">
    <VSegmented bind:value={mapStyle} options={mapStyles} accent />
  </div>
  <div bind:this={mapEl} class="z-10 h-full w-full" style="min-height: {height}"></div>
</div>
