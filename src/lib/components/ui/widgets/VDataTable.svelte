<script lang="ts" generics="T extends Record<string, unknown>">
  import type { Snippet } from 'svelte';
  import {
    columnFilteringFeature,
    columnVisibilityFeature,
    createFilteredRowModel,
    createPaginatedRowModel,
    createSortedRowModel,
    createTable,
    filterFn_includesString,
    globalFilteringFeature,
    rowPaginationFeature,
    rowSortingFeature,
    sortFn_alphanumeric,
    tableFeatures,
    type ColumnDef,
    type ColumnVisibilityState,
    type SortingState
  } from '@tanstack/svelte-table';
  import {
    AlignJustify,
    ArrowDown,
    ArrowUp,
    ArrowUpDown,
    Bookmark,
    Check,
    Columns3,
    Download,
    FileSpreadsheet,
    List,
    Minus,
    Plus,
    RotateCcw,
    Rows3,
    Trash2,
    X
  } from '@lucide/svelte';
  import { exportToCsv, exportToExcel } from '#lib/sdk/export';
  import VSkeleton from '../primitives/VSkeleton.svelte';
  import VEmptyState from './VEmptyState.svelte';
  import VPopover from '../overlays/VPopover.svelte';
  import VCheckbox from '../primitives/VCheckbox.svelte';
  import VSearchInput from './VSearchInput.svelte';
  import VPagination from '../navigation/VPagination.svelte';

  interface VDataColumn {
    key: string;
    label: string;
    sortable?: boolean;
    align?: 'left' | 'center' | 'right';
    width?: string;
  }

  type DensityMode = 'compact' | 'comfortable' | 'spacious';

  let {
    columns,
    rows,
    rowKey = 'id',
    loading = false,
    compact = false,
    columnToggle = false,
    searchable = false,
    searchPlaceholder = 'Search records...',
    densityToggle = false,
    striped = false,
    selectable = false,
    selectedKeys = $bindable<string[]>([]),
    clickableRows = false,
    pageSize = 0,
    serverSide = false,
    totalRows = 0,
    storageKey = '',
    savedViews = false,
    exportable = false,
    exportFilename = 'table-export',
    title = '',
    subtitle = '',
    skeletonRows = 5,
    emptyTitle = 'No records found',
    emptyDescription = 'Try adjusting your search or filter criteria.',
    onrowclick,
    onquerychange,
    cell,
    toolbar,
    bulkActions,
    footer
  }: {
    columns: VDataColumn[];
    rows: T[];
    rowKey?: string;
    loading?: boolean;
    compact?: boolean;
    columnToggle?: boolean;
    searchable?: boolean;
    searchPlaceholder?: string;
    densityToggle?: boolean;
    striped?: boolean;
    selectable?: boolean;
    selectedKeys?: string[];
    clickableRows?: boolean;
    pageSize?: number;
    serverSide?: boolean;
    totalRows?: number;
    storageKey?: string;
    savedViews?: boolean;
    exportable?: boolean;
    exportFilename?: string;
    title?: string;
    subtitle?: string;
    skeletonRows?: number;
    emptyTitle?: string;
    emptyDescription?: string;
    onrowclick?: (row: T) => void;
    onquerychange?: (payload: {
      page: number;
      pageSize: number;
      sortBy: string;
      sortDir: 'asc' | 'desc';
      query: string;
    }) => void;
    cell?: Snippet<[{ row: T; column: VDataColumn; value: unknown }]>;
    toolbar?: Snippet;
    bulkActions?: Snippet<[{ selectedKeys: string[]; clear: () => void }]>;
    footer?: Snippet;
  } = $props();

  const features = tableFeatures({
    columnFilteringFeature,
    columnVisibilityFeature,
    globalFilteringFeature,
    rowPaginationFeature,
    rowSortingFeature,
    filteredRowModel: createFilteredRowModel(),
    sortedRowModel: createSortedRowModel(),
    paginatedRowModel: createPaginatedRowModel(),
    filterFns: { includesString: filterFn_includesString },
    sortFns: { alphanumeric: sortFn_alphanumeric }
  });

  let sorting = $state<SortingState>([]);
  let columnVisibility = $state<ColumnVisibilityState>({});
  let query = $state('');
  let density = $derived<DensityMode>(compact ? 'compact' : 'comfortable');
  let page = $state(1);

  let hydratedStorage = false;
  $effect(() => {
    if (!storageKey || typeof localStorage === 'undefined') return;
    if (!hydratedStorage) {
      hydratedStorage = true;
      try {
        const raw = localStorage.getItem(`vexa:table:${storageKey}`);
        if (raw) columnVisibility = JSON.parse(raw) as ColumnVisibilityState;
      } catch {
        /* ignore */
      }
      return;
    }
    try {
      localStorage.setItem(`vexa:table:${storageKey}`, JSON.stringify(columnVisibility));
    } catch {
      /* ignore quota errors */
    }
  });

  let queryTimer: ReturnType<typeof setTimeout> | null = null;
  $effect(() => {
    if (!serverSide) return;
    const payload = {
      page,
      pageSize: pageSize || 25,
      sortBy: sorting[0]?.id ?? '',
      sortDir: (sorting[0]?.desc ? 'desc' : 'asc') as 'asc' | 'desc',
      query
    };
    if (queryTimer) clearTimeout(queryTimer);
    queryTimer = setTimeout(() => {
      onquerychange?.(payload);
    }, 200);
    return () => {
      if (queryTimer) clearTimeout(queryTimer);
    };
  });

  let columnDefs = $derived<ColumnDef<typeof features, T>[]>(
    columns.map((col) => ({
      id: col.key,
      accessorFn: (row) => row[col.key],
      header: col.label,
      enableSorting: Boolean(col.sortable),
      enableGlobalFilter: true
    }))
  );

  let paginationState = $derived({
    pageIndex: pageSize > 0 ? Math.max(0, page - 1) : 0,
    pageSize: pageSize > 0 ? pageSize : Math.max(rows.length, 1)
  });

  const table = createTable({
    features,
    get data() {
      return rows;
    },
    get columns() {
      return columnDefs;
    },
    getRowId: (row, idx) => String(row[rowKey] ?? idx),
    get manualPagination() {
      return serverSide;
    },
    get manualSorting() {
      return serverSide;
    },
    get manualFiltering() {
      return serverSide;
    },
    get rowCount() {
      return serverSide ? totalRows : undefined;
    },
    get state() {
      return {
        sorting,
        globalFilter: query,
        columnVisibility,
        pagination: paginationState
      };
    },
    onSortingChange: (updater) => {
      sorting = typeof updater === 'function' ? updater(sorting) : updater;
    },
    onGlobalFilterChange: (updater) => {
      query = typeof updater === 'function' ? updater(query) : updater;
    },
    onColumnVisibilityChange: (updater) => {
      columnVisibility = typeof updater === 'function' ? updater(columnVisibility) : updater;
    },
    onPaginationChange: (updater) => {
      const next = typeof updater === 'function' ? updater(paginationState) : updater;
      page = next.pageIndex + 1;
    },
    globalFilterFn: 'includesString'
  });

  let colByKey = $derived(new Map(columns.map((c) => [c.key, c])));

  let visibleColumns = $derived<VDataColumn[]>(
    table
      .getVisibleLeafColumns()
      .map((c) => colByKey.get(c.id))
      .filter((c): c is VDataColumn => Boolean(c))
  );

  let hiddenCount = $derived(columns.length - visibleColumns.length);

  const isColumnVisible = (key: string) => columnVisibility[key] !== false;

  const toggleColumn = (key: string, visible: boolean) => {
    if (!visible && visibleColumns.length <= 1) return;
    columnVisibility = { ...columnVisibility, [key]: visible };
  };

  const resetColumns = () => {
    columnVisibility = {};
  };

  let sortKey = $derived(sorting[0]?.id ?? '');
  let sortDir = $derived<'asc' | 'desc'>(sorting[0]?.desc ? 'desc' : 'asc');

  const toggleSort = (col: VDataColumn) => {
    if (!col.sortable) return;
    table.getColumn(col.key)?.toggleSorting();
  };

  let sortedRows = $derived<T[]>(table.getSortedRowModel().rows.map((r) => r.original));

  let totalPages = $derived(
    pageSize > 0
      ? serverSide
        ? Math.max(1, Math.ceil((totalRows || 0) / pageSize))
        : Math.max(1, table.getPageCount())
      : 1
  );

  let displayedRows = $derived<T[]>(
    serverSide
      ? rows
      : (pageSize > 0 ? table.getRowModel().rows : table.getSortedRowModel().rows).map((r) => r.original)
  );

  const getRowId = (row: T, idx: number) => String(row[rowKey] ?? idx);

  let allVisibleSelected = $derived(
    displayedRows.length > 0 && displayedRows.every((r, idx) => selectedKeys.includes(getRowId(r, idx)))
  );

  let someVisibleSelected = $derived(
    !allVisibleSelected && displayedRows.some((r, idx) => selectedKeys.includes(getRowId(r, idx)))
  );

  const toggleSelectAll = () => {
    const visibleIds = displayedRows.map((r, idx) => getRowId(r, idx));
    if (allVisibleSelected) {
      const set = new Set(visibleIds);
      selectedKeys = selectedKeys.filter((id) => !set.has(id));
    } else {
      selectedKeys = Array.from(new Set([...selectedKeys, ...visibleIds]));
    }
  };

  const toggleSelectRow = (id: string) => {
    selectedKeys = selectedKeys.includes(id) ? selectedKeys.filter((x) => x !== id) : [...selectedKeys, id];
  };

  const clearSelection = () => {
    selectedKeys = [];
  };

  let headPadClass = $derived(
    density === 'compact' ? 'px-3.5 py-2' : density === 'spacious' ? 'px-4 py-3.5' : 'px-4 py-2.5'
  );

  let cellPadClass = $derived(
    density === 'compact' ? 'px-3.5 py-2' : density === 'spacious' ? 'px-4 py-4' : 'px-4 py-3'
  );

  const alignClass = (align?: 'left' | 'center' | 'right') =>
    align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left';

  const skeletonWidths = ['76%', '58%', '84%', '66%', '50%'];
  let colSpanCount = $derived(visibleColumns.length + (selectable ? 1 : 0));

  const densityModes: { id: DensityMode; label: string; icon: typeof List }[] = [
    { id: 'compact', label: 'Compact', icon: AlignJustify },
    { id: 'comfortable', label: 'Default', icon: List },
    { id: 'spacious', label: 'Relaxed', icon: Rows3 }
  ];

  interface SavedTableView {
    id: string;
    name: string;
    query: string;
    sorting: SortingState;
    columnVisibility: ColumnVisibilityState;
    density: DensityMode;
  }

  let viewsStorageKey = $derived(`vexa:table:views:${storageKey || 'default'}`);
  let views = $state<SavedTableView[]>([]);
  let activeViewId = $state('');
  let newViewName = $state('');
  let hydratedViews = false;

  $effect(() => {
    if (!savedViews || typeof localStorage === 'undefined' || hydratedViews) return;
    hydratedViews = true;
    try {
      const raw = localStorage.getItem(viewsStorageKey);
      if (raw) views = JSON.parse(raw) as SavedTableView[];
    } catch {
      /* ignore */
    }
  });

  const persistViews = (next: SavedTableView[]) => {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(viewsStorageKey, JSON.stringify(next));
    } catch {
      /* ignore quota errors */
    }
  };

  const saveCurrentView = (e: SubmitEvent) => {
    e.preventDefault();
    const name = newViewName.trim();
    if (!name) return;
    const view: SavedTableView = {
      id: `v-${Date.now()}`,
      name,
      query,
      sorting: JSON.parse(JSON.stringify(sorting)) as SortingState,
      columnVisibility: { ...columnVisibility },
      density
    };
    const next = [view, ...views.filter((v) => v.name.toLowerCase() !== name.toLowerCase())];
    views = next;
    activeViewId = view.id;
    newViewName = '';
    persistViews(next);
  };

  const applyView = (view: SavedTableView) => {
    query = view.query;
    sorting = [...view.sorting];
    columnVisibility = { ...view.columnVisibility };
    density = view.density;
    page = 1;
    activeViewId = view.id;
  };

  const deleteView = (id: string) => {
    const next = views.filter((v) => v.id !== id);
    views = next;
    if (activeViewId === id) activeViewId = '';
    persistViews(next);
  };

  const resetViewState = () => {
    query = '';
    sorting = [];
    columnVisibility = {};
    density = compact ? 'compact' : 'comfortable';
    page = 1;
    activeViewId = '';
  };

  let exportExcluded = $state<Record<string, boolean>>({});
  const isExportColumnChecked = (key: string) =>
    exportExcluded[key] === undefined ? isColumnVisible(key) : !exportExcluded[key];

  const toggleExportColumn = (key: string, checked: boolean) => {
    exportExcluded = { ...exportExcluded, [key]: !checked };
  };

  let exportColumns = $derived(
    columns
      .filter((c) => isExportColumnChecked(c.key))
      .map((c) => ({ key: c.key as keyof T, label: c.label }))
  );

  let exportTargetRows = $derived.by<T[]>(() => {
    if (selectedKeys.length > 0) {
      const selectedSet = new Set(selectedKeys);
      return sortedRows.filter((r, idx) => selectedSet.has(getRowId(r, idx)));
    }
    return sortedRows;
  });

  const runExport = (format: 'csv' | 'excel') => {
    if (exportColumns.length === 0 || exportTargetRows.length === 0) return;
    if (format === 'csv') {
      exportToCsv(exportFilename, exportTargetRows, exportColumns);
    } else {
      exportToExcel(exportFilename, exportTargetRows, title || 'Export', exportColumns);
    }
  };
</script>

<div class="vexa-table-wrap">
  {#if title || subtitle || searchable || densityToggle || columnToggle || savedViews || exportable || toolbar}
    <div class="vexa-no-print border-border bg-subtle/45 space-y-2.5 border-b px-4 py-3">
      {#if title || subtitle || searchable || densityToggle || columnToggle || savedViews || exportable}
        <div class="flex flex-wrap items-center justify-between gap-2.5">
          <div class="flex min-w-0 flex-1 flex-wrap items-center gap-2.5">
            {#if title || subtitle}
              <div class="mr-1 min-w-0">
                <div class="flex items-center gap-2">
                  {#if title}
                    <h3 class="truncate text-xs font-semibold tracking-tight">{title}</h3>
                  {/if}
                  <span
                    class="font-mono-num border-border bg-card text-muted rounded-full border px-2 py-0.5 text-[10px] font-semibold"
                  >
                    {query ? `${sortedRows.length} / ${rows.length}` : rows.length}
                  </span>
                </div>
                {#if subtitle}
                  <p class="text-muted mt-0.5 truncate text-[11px]">{subtitle}</p>
                {/if}
              </div>
            {/if}

            {#if searchable}
              <div class="w-full sm:w-64 lg:w-72">
                <VSearchInput bind:value={query} placeholder={searchPlaceholder} oninput={() => (page = 1)} />
              </div>
            {/if}
          </div>

          <div class="flex flex-wrap items-center gap-1.5">
            {#if densityToggle}
              <div
                class="border-border bg-card inline-flex items-center rounded-lg border p-0.5"
                role="group"
                aria-label="Row density"
              >
                {#each densityModes as mode (mode.id)}
                  {@const Icon = mode.icon}
                  <button
                    type="button"
                    title="{mode.label} density"
                    class="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md transition-all {density ===
                    mode.id
                      ? 'bg-primary-soft text-primary'
                      : 'text-muted'}"
                    onclick={() => (density = mode.id)}
                  >
                    <Icon size={12} />
                  </button>
                {/each}
              </div>
            {/if}

            {#if savedViews}
              <VPopover title="Saved Views" width="16.5rem" align="right">
                {#snippet trigger()}
                  <button
                    type="button"
                    class="vexa-btn-press bg-card border-border text-secondary shadow-subtle inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-medium transition hover:opacity-90"
                  >
                    <Bookmark class="text-primary" size={12} />
                    <span>Views</span>
                    {#if views.length > 0}
                      <span class="font-mono-num bg-subtle text-muted rounded px-1 py-0.5 text-[10px]">
                        {views.length}
                      </span>
                    {/if}
                  </button>
                {/snippet}
                {#snippet children({ close })}
                  <div class="space-y-2.5">
                    <form class="flex items-center gap-1.5" onsubmit={saveCurrentView}>
                      <input
                        bind:value={newViewName}
                        type="text"
                        placeholder="Save current view..."
                        class="vexa-input h-7 min-w-0 flex-1 rounded-md px-2 text-xs"
                      />
                      <button
                        type="submit"
                        disabled={!newViewName.trim()}
                        aria-label="Save view"
                        class="vexa-btn-primary inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <Plus size={13} />
                      </button>
                    </form>

                    {#if views.length > 0}
                      <div class="max-h-44 space-y-1 overflow-y-auto">
                        {#each views as view (view.id)}
                          <div
                            class="flex items-center justify-between gap-1 rounded-md px-2 py-1.5 text-xs transition {activeViewId ===
                            view.id
                              ? 'bg-primary-soft text-primary'
                              : 'vexa-table-row'}"
                          >
                            <button
                              type="button"
                              class="min-w-0 flex-1 cursor-pointer truncate text-left font-medium"
                              onclick={() => {
                                applyView(view);
                                close();
                              }}
                            >
                              {view.name}
                            </button>
                            <button
                              type="button"
                              aria-label="Delete view"
                              class="text-muted hover:text-danger shrink-0 cursor-pointer p-0.5"
                              onclick={(e) => {
                                e.stopPropagation();
                                deleteView(view.id);
                              }}
                            >
                              <Trash2 size={11} />
                            </button>
                          </div>
                        {/each}
                      </div>
                    {:else}
                      <p class="text-muted py-1 text-[11px]">
                        Save your current search, sort, density, and visible columns.
                      </p>
                    {/if}

                    <div class="border-border border-t pt-2">
                      <button
                        type="button"
                        class="text-muted hover:text-foreground inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium"
                        onclick={() => {
                          resetViewState();
                          close();
                        }}
                      >
                        <RotateCcw size={11} /> Reset table state
                      </button>
                    </div>
                  </div>
                {/snippet}
              </VPopover>
            {/if}

            {#if exportable}
              <VPopover title="Export Data" width="15.5rem" align="right">
                {#snippet trigger()}
                  <button
                    type="button"
                    class="vexa-btn-press bg-card border-border text-secondary shadow-subtle inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-medium transition hover:opacity-90"
                  >
                    <Download class="text-primary" size={12} />
                    <span>Export</span>
                  </button>
                {/snippet}
                {#snippet children({ close })}
                  <div class="space-y-3">
                    <div class="text-muted flex items-center justify-between text-[11px]">
                      <span>Columns to include</span>
                      <span class="font-mono-num font-semibold">
                        {exportTargetRows.length}
                        {selectedKeys.length > 0 ? 'selected' : 'rows'}
                      </span>
                    </div>
                    <div class="flex max-h-40 flex-col gap-2 overflow-y-auto">
                      {#each columns as col (`exp-${col.key}`)}
                        <VCheckbox
                          checked={isExportColumnChecked(col.key)}
                          label={col.label}
                          onchange={(v) => toggleExportColumn(col.key, v)}
                        />
                      {/each}
                    </div>
                    <div class="border-border grid grid-cols-2 gap-1.5 border-t pt-2.5">
                      <button
                        type="button"
                        disabled={exportColumns.length === 0 || exportTargetRows.length === 0}
                        class="vexa-btn-primary inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-semibold disabled:cursor-not-allowed disabled:opacity-45"
                        onclick={() => {
                          runExport('csv');
                          close();
                        }}
                      >
                        <Download size={12} /> CSV
                      </button>
                      <button
                        type="button"
                        disabled={exportColumns.length === 0 || exportTargetRows.length === 0}
                        class="border-border bg-subtle text-foreground hover:bg-card inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-45"
                        onclick={() => {
                          runExport('excel');
                          close();
                        }}
                      >
                        <FileSpreadsheet size={12} /> Excel
                      </button>
                    </div>
                  </div>
                {/snippet}
              </VPopover>
            {/if}

            {#if columnToggle}
              <VPopover title="Visible Columns" width="14rem" align="right">
                {#snippet trigger()}
                  <button
                    type="button"
                    class="vexa-btn-press bg-card border-border text-secondary shadow-subtle inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-medium transition hover:opacity-90"
                  >
                    <Columns3 class="text-primary" size={12} />
                    <span>Columns</span>
                    <span class="font-mono-num bg-subtle text-muted rounded px-1 py-0.5 text-[10px]">
                      {visibleColumns.length}/{columns.length}
                    </span>
                  </button>
                {/snippet}
                <div class="flex flex-col gap-2">
                  {#each columns as col (col.key)}
                    <VCheckbox
                      checked={isColumnVisible(col.key)}
                      label={col.label}
                      onchange={(v) => toggleColumn(col.key, v)}
                    />
                  {/each}
                  {#if hiddenCount > 0}
                    <div class="border-border border-t pt-2">
                      <button
                        type="button"
                        class="text-primary inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium transition hover:opacity-80"
                        onclick={resetColumns}
                      >
                        <RotateCcw size={11} /> Show all columns
                      </button>
                    </div>
                  {/if}
                </div>
              </VPopover>
            {/if}
          </div>
        </div>
      {/if}

      {#if toolbar}
        <div class="border-border/60 flex flex-wrap items-center gap-2 border-t pt-2.5">
          {@render toolbar()}
        </div>
      {/if}
    </div>
  {/if}

  {#if selectable && selectedKeys.length > 0}
    <div
      class="vexa-table-bulk-bar vexa-no-print flex flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs"
    >
      <div class="flex items-center gap-2">
        <span
          class="font-mono-num text-primary-foreground bg-primary-gradient inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold"
        >
          {selectedKeys.length}
        </span>
        <span class="font-semibold">row{selectedKeys.length > 1 ? 's' : ''} selected</span>
      </div>
      <div class="flex flex-wrap items-center gap-1.5">
        {#if bulkActions}
          {@render bulkActions({ selectedKeys, clear: clearSelection })}
        {/if}
        <button
          type="button"
          class="text-secondary inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition hover:opacity-80"
          onclick={clearSelection}
        >
          <X size={12} /> Clear
        </button>
      </div>
    </div>
  {/if}

  <div class="overflow-x-auto">
    <table class="w-full text-left text-xs {striped ? 'vexa-table-striped' : ''}">
      <thead class="vexa-table-thead text-2xs sticky top-0 z-10 uppercase">
        <tr>
          {#if selectable}
            <th class="w-11 {headPadClass}">
              <button
                type="button"
                role="checkbox"
                aria-checked={someVisibleSelected ? 'mixed' : allVisibleSelected}
                aria-label="Select all visible rows"
                class="vexa-btn-press vexa-focus-ring flex h-4 w-4 cursor-pointer items-center justify-center rounded-[5px] border {allVisibleSelected ||
                someVisibleSelected
                  ? 'bg-primary-gradient border-primary text-primary-foreground shadow-brand'
                  : 'bg-input border-border-strong'}"
                onclick={toggleSelectAll}
              >
                {#if allVisibleSelected}
                  <Check size={11} strokeWidth={2.75} />
                {:else if someVisibleSelected}
                  <Minus size={11} strokeWidth={2.75} />
                {/if}
              </button>
            </th>
          {/if}
          {#each visibleColumns as col (col.key)}
            <th
              class="{headPadClass} {alignClass(col.align)} {col.sortable
                ? 'vexa-table-th-sort'
                : ''} {sortKey === col.key ? 'vexa-table-th-active' : ''}"
              style={col.width ? `width: ${col.width};` : undefined}
              onclick={() => toggleSort(col)}
            >
              <span
                class="inline-flex items-center gap-1.5 {col.align === 'right' ? 'flex-row-reverse' : ''}"
              >
                <span>{col.label}</span>
                {#if col.sortable}
                  <span
                    class="inline-flex h-4 w-4 items-center justify-center rounded {sortKey === col.key
                      ? 'bg-primary-soft text-primary'
                      : ''}"
                  >
                    {#if sortKey === col.key && sortDir === 'asc'}
                      <ArrowUp size={11} />
                    {:else if sortKey === col.key && sortDir === 'desc'}
                      <ArrowDown size={11} />
                    {:else}
                      <ArrowUpDown size={11} class="opacity-45" />
                    {/if}
                  </span>
                {/if}
              </span>
            </th>
          {/each}
        </tr>
      </thead>
      <tbody>
        {#if loading}
          {#each Array.from({ length: skeletonRows }, (_, i) => i) as n (n)}
            <tr class="vexa-table-row">
              {#if selectable}
                <td class={cellPadClass}>
                  <VSkeleton variant="rect" height="15px" width="15px" />
                </td>
              {/if}
              {#each visibleColumns as col, cIdx (col.key)}
                <td class={cellPadClass}>
                  <VSkeleton
                    variant="rect"
                    height="13px"
                    width={col.align === 'right' ? '52%' : skeletonWidths[(n + cIdx) % skeletonWidths.length]}
                  />
                </td>
              {/each}
            </tr>
          {/each}
        {:else if displayedRows.length === 0}
          <tr>
            <td colspan={colSpanCount}>
              <VEmptyState
                title={query ? `No results for "${query}"` : emptyTitle}
                description={query
                  ? 'Try a different keyword or clear your search filter.'
                  : emptyDescription}
              >
                {#snippet action()}
                  {#if query}
                    <button
                      type="button"
                      class="vexa-btn-press border-border bg-card text-foreground inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium"
                      onclick={() => (query = '')}
                    >
                      <RotateCcw size={12} /> Clear Search
                    </button>
                  {/if}
                {/snippet}
              </VEmptyState>
            </td>
          </tr>
        {:else}
          {#each displayedRows as row, idx (getRowId(row, idx))}
            {@const rId = getRowId(row, idx)}
            {@const isSel = selectable && selectedKeys.includes(rId)}
            <tr
              class="vexa-table-row {isSel ? 'vexa-table-row-selected' : ''} {clickableRows
                ? 'cursor-pointer'
                : ''}"
              onclick={() => clickableRows && onrowclick?.(row)}
            >
              {#if selectable}
                <td class={cellPadClass} onclick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={isSel}
                    aria-label="Select row"
                    class="vexa-btn-press vexa-focus-ring flex h-4 w-4 cursor-pointer items-center justify-center rounded-[5px] border {isSel
                      ? 'bg-primary-gradient border-primary text-primary-foreground shadow-subtle'
                      : 'bg-input border-border-strong'}"
                    onclick={() => toggleSelectRow(rId)}
                  >
                    {#if isSel}
                      <Check size={11} strokeWidth={2.75} />
                    {/if}
                  </button>
                </td>
              {/if}
              {#each visibleColumns as col (col.key)}
                <td class="{cellPadClass} {alignClass(col.align)}">
                  {#if cell}
                    {@render cell({ row, column: col, value: row[col.key] })}
                  {:else}
                    {row[col.key]}
                  {/if}
                </td>
              {/each}
            </tr>
          {/each}
        {/if}
      </tbody>
    </table>
  </div>

  {#if pageSize > 0 && sortedRows.length > 0}
    <div class="border-border bg-subtle/35 border-t px-4 py-3">
      <VPagination bind:page {totalPages} showing={displayedRows.length} totalItems={sortedRows.length} />
    </div>
  {:else if footer}
    <div class="border-border bg-subtle/35 border-t px-4 py-3">
      {@render footer()}
    </div>
  {/if}
</div>
