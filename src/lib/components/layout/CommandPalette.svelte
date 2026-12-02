<script lang="ts">
  import type { GlobalSearchHit } from '#lib/sdk';
  import { vexaClient } from '#lib/sdk/instance';
  import { themeStore } from '#lib/stores/theme.svelte';
  import { Search, X } from '@lucide/svelte';

  export interface PaletteRoute {
    title: string;
    to: string;
    group: string;
  }

  let {
    open = $bindable(false),
    routes,
    locale,
    onNavigate,
    onToggleLocale,
    onOpenCustomizer
  }: {
    open: boolean;
    routes: PaletteRoute[];
    locale: 'id' | 'en';
    onNavigate: (to: string) => void;
    onToggleLocale: () => void;
    onOpenCustomizer: () => void;
  } = $props();

  let theme = $derived(themeStore.config);
  let searchQuery = $state('');
  let searchHits = $state<GlobalSearchHit[]>([]);
  let paletteIndex = $state(0);

  const onSearchInput = async () => {
    paletteIndex = 0;
    const res = await vexaClient.search.query(searchQuery);
    searchHits = res.data;
  };

  let filteredRoutes = $derived.by(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return routes.slice(0, 8);
    return routes.filter((r) => r.title.toLowerCase().includes(q) || r.group.toLowerCase().includes(q));
  });

  let quickActions = $derived.by(() => {
    const all = [
      {
        id: 'theme',
        title: `Cycle Theme Mode (${theme.mode})`,
        badge: 'Action',
        run: () => {
          themeStore.cycleMode();
          open = false;
        }
      },
      {
        id: 'locale',
        title: `Switch Language (${locale.toUpperCase()} -> ${locale === 'en' ? 'ID' : 'EN'})`,
        badge: 'i18n',
        run: () => {
          onToggleLocale();
          open = false;
        }
      },
      {
        id: 'customizer',
        title: 'Open Appearance Customizer',
        badge: 'Theme',
        run: () => {
          open = false;
          onOpenCustomizer();
        }
      },
      {
        id: 'sidebar',
        title: theme.sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar',
        badge: 'Layout',
        run: () => {
          themeStore.toggleSidebar();
          open = false;
        }
      }
    ];
    const q = searchQuery.trim().toLowerCase();
    return q
      ? all.filter((a) => a.title.toLowerCase().includes(q) || a.badge.toLowerCase().includes(q))
      : all;
  });

  let paletteTotal = $derived(quickActions.length + searchHits.length + filteredRoutes.length);

  const onKeydown = (e: KeyboardEvent) => {
    const total = paletteTotal;
    if (!total) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      paletteIndex = (paletteIndex + 1) % total;
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      paletteIndex = (paletteIndex - 1 + total) % total;
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const idx = paletteIndex;
      if (idx < quickActions.length) {
        quickActions[idx].run();
      } else if (idx < quickActions.length + searchHits.length) {
        onNavigate(searchHits[idx - quickActions.length].to);
        searchQuery = '';
      } else {
        const r = filteredRoutes[idx - quickActions.length - searchHits.length];
        if (r) {
          onNavigate(r.to);
          searchQuery = '';
        }
      }
    }
  };
</script>

{#if open}
  <div
    role="dialog"
    aria-modal="true"
    tabindex="-1"
    class="vexa-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 pb-[10vh] backdrop-blur-md"
    onclick={(e) => e.target === e.currentTarget && (open = false)}
    onkeydown={(e) => e.key === 'Escape' && (open = false)}
  >
    <div
      class="vexa-modal-in w-full max-w-xl overflow-hidden rounded-2xl"
      style="background-color: var(--bg-card); backdrop-filter: blur(24px); border: 1px solid var(--border-strong); box-shadow: var(--shadow-dropdown)"
    >
      <div class="flex items-center gap-3 border-b px-4 py-3.5" style="border-color: var(--border-color)">
        <Search size={18} style="color: var(--primary)" />
        <input
          bind:value={searchQuery}
          type="text"
          placeholder="Jump to any page, action, or search records..."
          class="w-full bg-transparent text-[15px] focus:outline-none"
          oninput={onSearchInput}
          onkeydown={onKeydown}
        />
        <button
          type="button"
          class="cursor-pointer rounded p-1"
          style="color: var(--text-muted)"
          onclick={() => (open = false)}
        >
          <X size={15} />
        </button>
      </div>

      <div class="max-h-80 space-y-1 overflow-y-auto p-1.5">
        {#if quickActions.length > 0}
          <div class="border-b pb-1.5" style="border-color: var(--border-color)">
            <p
              class="px-3 py-1 text-[10px] font-semibold tracking-wider uppercase"
              style="color: var(--text-muted)"
            >
              Quick Actions
            </p>
            {#each quickActions as act, idx (act.id)}
              <button
                type="button"
                class="flex w-full cursor-pointer items-center justify-between rounded-md px-3 py-2 text-left text-xs transition"
                style={paletteIndex === idx
                  ? 'background-color: var(--primary-soft); color: var(--primary); font-weight: 600;'
                  : ''}
                onmouseenter={() => (paletteIndex = idx)}
                onclick={() => act.run()}
              >
                <span>{act.title}</span>
                <span
                  class="rounded px-1.5 py-0.5 font-mono text-[10px]"
                  style="background-color: var(--bg-subtle); color: var(--text-muted)"
                >
                  {act.badge}
                </span>
              </button>
            {/each}
          </div>
        {/if}

        {#if searchHits.length > 0}
          <div class="border-b pb-1.5" style="border-color: var(--border-color)">
            <p
              class="px-3 py-1 text-[10px] font-semibold tracking-wider uppercase"
              style="color: var(--text-muted)"
            >
              Records (Scout Search)
            </p>
            {#each searchHits as hit, idx (`${hit.type}-${hit.id}`)}
              <button
                type="button"
                class="flex w-full cursor-pointer items-center justify-between rounded-md px-3 py-2 text-left text-xs transition"
                style={paletteIndex === quickActions.length + idx
                  ? 'background-color: var(--primary-soft); color: var(--primary); font-weight: 600;'
                  : ''}
                onmouseenter={() => (paletteIndex = quickActions.length + idx)}
                onclick={() => {
                  onNavigate(hit.to);
                  searchQuery = '';
                }}
              >
                <div>
                  <p class="font-medium">{hit.title}</p>
                  <p class="text-[11px]" style="color: var(--text-muted)">{hit.subtitle}</p>
                </div>
                <span class="font-mono text-[10px] uppercase" style="color: var(--primary)">{hit.type}</span>
              </button>
            {/each}
          </div>
        {/if}

        {#if filteredRoutes.length > 0}
          <div>
            <p
              class="px-3 py-1 text-[10px] font-semibold tracking-wider uppercase"
              style="color: var(--text-muted)"
            >
              Pages
            </p>
            {#each filteredRoutes as item, idx}
              <button
                type="button"
                class="flex w-full cursor-pointer items-center justify-between rounded-md px-3 py-2 text-left text-xs transition"
                style={paletteIndex === quickActions.length + searchHits.length + idx
                  ? 'background-color: var(--primary-soft); color: var(--primary); font-weight: 600;'
                  : ''}
                onmouseenter={() => (paletteIndex = quickActions.length + searchHits.length + idx)}
                onclick={() => {
                  onNavigate(item.to);
                  searchQuery = '';
                }}
              >
                <span class="font-medium">{item.title}</span>
                <span class="font-mono text-[10px]" style="color: var(--text-muted)">{item.group}</span>
              </button>
            {/each}
          </div>
        {/if}

        {#if paletteTotal === 0}
          <p class="py-8 text-center text-xs" style="color: var(--text-muted)">
            No matching commands or pages.
          </p>
        {/if}
      </div>

      <div
        class="flex items-center justify-between border-t px-4 py-2 font-mono text-[10px]"
        style="border-color: var(--border-color); background-color: var(--bg-subtle); color: var(--text-muted)"
      >
        <span>↑↓ Navigate · ↵ Select · Esc Close</span>
        <span>⌘K Command Palette</span>
      </div>
    </div>
  </div>
{/if}
