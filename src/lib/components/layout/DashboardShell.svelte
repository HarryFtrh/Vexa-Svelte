<script lang="ts">
  import type { Snippet } from 'svelte';
  import { afterNavigate, goto } from '$app/navigation';
  import { page } from '$app/state';
  import { NAVIGATION_GROUPS } from '#lib/data';
  import { setAutoTranslateLocale } from '#lib/utils/theme';
  import { loadLocale, saveLocale } from '#lib/sdk';
  import { themeStore } from '#lib/stores/theme.svelte';
  import { abilityStore } from '#lib/stores/ability.svelte';
  import VBreadcrumb from '../ui/navigation/VBreadcrumb.svelte';
  import VShortcutsModal from '../ui/overlays/VShortcutsModal.svelte';
  import VTooltip from '../ui/overlays/VTooltip.svelte';
  import SidebarNav from './SidebarNav.svelte';
  import TenantSwitcher from './TenantSwitcher.svelte';
  import CommandPalette from './CommandPalette.svelte';
  import TopbarMenus from './TopbarMenus.svelte';
  import ThemePopover from './ThemePopover.svelte';
  import { Command, Menu, Search } from '@lucide/svelte';

  let { children }: { children: Snippet } = $props();

  let mobileMenuOpen = $state(false);
  let searchOpen = $state(false);
  let shortcutsOpen = $state(false);
  let expandedGroups = $state<Record<string, boolean>>({ Dashboards: true });
  let locale = $state<'id' | 'en'>(loadLocale());
  let navTick = $state(0);
  let showRouteBar = $state(false);

  afterNavigate((nav) => {
    if (nav.from && nav.to?.url.pathname !== nav.from.url.pathname) {
      navTick += 1;
      showRouteBar = true;
    }
    if (typeof window !== 'undefined') window.scrollTo(0, 0);
  });

  const toggleLocale = () => {
    const next = locale === 'id' ? 'en' : 'id';
    locale = next;
    saveLocale(next);
    setAutoTranslateLocale(next);
  };

  let theme = $derived(themeStore.config);

  const SECTION_ROOT: Record<string, string> = {
    dashboards: '/dashboards/analytics',
    apps: '/apps/users',
    system: '/system/audit-logs',
    ui: '/ui/components',
    pages: '/pages/profile'
  };

  let breadcrumbItems = $derived.by(() => {
    const parts = page.url.pathname.split('/').filter(Boolean);
    if (parts.length === 0) return [{ label: 'Dashboards' }, { label: 'Overview' }];
    return parts.map((p, idx) => ({
      label: p
        .split('-')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' '),
      to: idx === 0 ? SECTION_ROOT[p] : undefined
    }));
  });

  let visibleNavGroups = $derived(
    NAVIGATION_GROUPS.map((g) => ({
      ...g,
      items: g.items
        .filter((item) => !item.permission || abilityStore.can(item.permission))
        .map((item) =>
          item.children
            ? {
                ...item,
                children: item.children.filter((c) => !c.permission || abilityStore.can(c.permission))
              }
            : item
        )
        .filter((item) => !item.children || item.children.length > 0)
    })).filter((g) => g.items.length > 0)
  );

  let allRoutes = $derived.by(() => {
    const list: Array<{ title: string; to: string; group: string }> = [];
    for (const g of visibleNavGroups) {
      const label = g.heading ?? 'Dashboards';
      for (const item of g.items) {
        if (item.to) list.push({ title: item.title, to: item.to, group: label });
        if (item.children) {
          for (const c of item.children) {
            list.push({ title: `${item.title} / ${c.title}`, to: c.to, group: label });
          }
        }
      }
    }
    return list;
  });

  const isRouteActive = (to?: string) => (to ? page.url.pathname === to : false);

  const navigateTo = (to: string) => {
    goto(to);
    mobileMenuOpen = false;
    searchOpen = false;
  };

  const handleKeydown = (e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      searchOpen = !searchOpen;
      return;
    }
    if (e.key === 'Escape') {
      searchOpen = false;
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const target = e.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable)
    ) {
      return;
    }
    const key = e.key.toLowerCase();
    if (key === 'b') {
      e.preventDefault();
      themeStore.toggleSidebar();
    } else if (key === 't') {
      e.preventDefault();
      themeStore.cycleMode();
    }
  };

  $effect(() => {
    const path = page.url.pathname;
    for (const group of visibleNavGroups) {
      for (const item of group.items) {
        if (item.children?.some((c) => c.to === path)) {
          expandedGroups[item.title] = true;
        }
      }
    }
  });
</script>

<svelte:window onkeydown={handleKeydown} />

{#if showRouteBar}
  {#key navTick}
    <div class="vexa-route-bar" onanimationend={() => (showRouteBar = false)}></div>
  {/key}
{/if}

<div class="flex min-h-screen" style="color: var(--text-primary)">
  {#if mobileMenuOpen}
    <button
      type="button"
      aria-label="Close menu"
      class="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] lg:hidden"
      onclick={() => (mobileMenuOpen = false)}
    ></button>
  {/if}

  {#if theme.layout === 'vertical'}
    <SidebarNav
      groups={visibleNavGroups}
      currentPath={page.url.pathname}
      {expandedGroups}
      mobileOpen={mobileMenuOpen}
      onToggleGroup={(title) => (expandedGroups[title] = !expandedGroups[title])}
      onCloseMobile={() => (mobileMenuOpen = false)}
    />
  {/if}

  <div class="flex min-w-0 flex-1 flex-col">
    <header
      data-vexa-topbar
      class="sticky top-0 z-30 border-b"
      style="background-color: var(--bg-card); border-color: var(--border-color)"
    >
      <div
        class="flex h-[55px] items-center justify-between gap-2 px-4 lg:px-6 {theme.contentWidth === 'boxed'
          ? 'mx-auto max-w-[1360px]'
          : ''}"
      >
        <div class="flex min-w-0 flex-1 items-center gap-3">
          <button
            type="button"
            class="cursor-pointer rounded-md border p-1.5 lg:hidden"
            style="border-color: var(--border-color)"
            onclick={() => (mobileMenuOpen = true)}
          >
            <Menu size={17} />
          </button>

          {#if theme.layout === 'horizontal'}
            <a href="/dashboards/analytics" class="mr-2 flex items-center gap-2 text-sm font-bold">
              <span
                class="flex h-7 w-7 items-center justify-center rounded-md"
                style="background: var(--primary-gradient); color: var(--primary-foreground)"
              >
                <Command size={14} />
              </span>
              <span>Vexa</span>
            </a>
          {/if}

          <div class="hidden sm:flex">
            <VBreadcrumb items={breadcrumbItems} />
          </div>
        </div>

        <div class="flex shrink-0 items-center justify-center">
          <button
            type="button"
            class="vexa-focus-ring flex h-8 w-9 cursor-pointer items-center justify-center gap-2.5 rounded-full border px-2 text-xs transition-all hover:opacity-95 sm:w-64 sm:justify-between sm:px-3.5 md:w-80 lg:w-96"
            style="border-color: var(--border-color); background-color: var(--bg-subtle); color: var(--text-muted)"
            aria-label="Open Spotlight Search"
            onclick={() => (searchOpen = true)}
          >
            <span class="flex min-w-0 items-center gap-2">
              <Search size={13} class="shrink-0" style="color: var(--text-secondary)" />
              <span class="hidden truncate sm:inline">Search or jump to...</span>
            </span>
            <kbd class="vexa-kbd hidden sm:inline-flex">⌘K</kbd>
          </button>
        </div>

        <div class="flex flex-1 items-center justify-end gap-1.5">
          {#if theme.layout === 'horizontal'}
            <TenantSwitcher variant="topbar" />
          {/if}

          <VTooltip text="Locale: {locale.toUpperCase()} (click to switch)" side="bottom">
            <button
              type="button"
              class="cursor-pointer rounded-md border px-2 py-1.5 font-mono text-[11px] font-semibold uppercase transition hover:opacity-80"
              style="border-color: var(--border-color); color: var(--text-secondary); background-color: var(--bg-card)"
              onclick={toggleLocale}
            >
              {locale}
            </button>
          </VTooltip>

          <ThemePopover onNavigate={navigateTo} />
          <TopbarMenus onNavigate={navigateTo} />
        </div>
      </div>

      {#if theme.layout === 'horizontal'}
        <div class="border-t px-4 lg:px-6" style="border-color: var(--border-color)">
          <div
            class="flex items-center gap-1 overflow-x-auto py-2 {theme.contentWidth === 'boxed'
              ? 'mx-auto max-w-[1360px]'
              : ''}"
          >
            {#each allRoutes.slice(0, 12) as r}
              <a
                href={r.to}
                class="shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition"
                style={isRouteActive(r.to)
                  ? 'background-color: var(--primary-soft); color: var(--primary); font-weight: 600;'
                  : 'color: var(--text-secondary);'}
              >
                {r.title}
              </a>
            {/each}
          </div>
        </div>
      {/if}
    </header>

    <main class="flex-1 p-4 lg:p-6">
      {#key page.url.pathname}
        <div class="vexa-route-enter {theme.contentWidth === 'boxed' ? 'mx-auto max-w-[1360px]' : ''}">
          {@render children()}
        </div>
      {/key}
    </main>
  </div>

  <CommandPalette
    bind:open={searchOpen}
    routes={allRoutes}
    {locale}
    onNavigate={navigateTo}
    onToggleLocale={toggleLocale}
    onOpenCustomizer={() => navigateTo('/pages/settings?tab=appearance')}
  />
  <VShortcutsModal bind:open={shortcutsOpen} />
</div>
