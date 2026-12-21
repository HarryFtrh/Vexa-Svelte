<script lang="ts">
  import type { Snippet } from 'svelte';
  import { afterNavigate, goto } from '$app/navigation';
  import { page } from '$app/state';
  import { stripBase, withBase } from '#lib/utils/paths';
  import { themeStore } from '#lib/stores/theme.svelte';
  import { navigationStore } from '#lib/stores/navigation.svelte';
  import VBreadcrumb from '../ui/navigation/VBreadcrumb.svelte';
  import VShortcutsModal from '../ui/overlays/VShortcutsModal.svelte';
  import VTooltip from '../ui/overlays/VTooltip.svelte';
  import SidebarNav from './SidebarNav.svelte';
  import TenantSwitcher from './TenantSwitcher.svelte';
  import CommandPalette from './CommandPalette.svelte';
  import TopbarMenus from './TopbarMenus.svelte';
  import ThemePopover from './ThemePopover.svelte';
  import SessionLockModal from './SessionLockModal.svelte';
  import { Command, Menu, Search } from '@lucide/svelte';

  let { children }: { children: Snippet } = $props();

  let navTick = $state(0);
  let showRouteBar = $state(false);

  afterNavigate((nav) => {
    if (nav.from && nav.to?.url.pathname !== nav.from.url.pathname) {
      navTick += 1;
      showRouteBar = true;
    }
    if (typeof window !== 'undefined') window.scrollTo(0, 0);
  });

  let theme = $derived(themeStore.config);

  const SECTION_ROOT: Record<string, string> = {
    dashboards: '/dashboards/analytics',
    apps: '/apps/users',
    system: '/system/audit-logs',
    ui: '/ui/components',
    pages: '/pages/profile'
  };

  let currentPath = $derived(stripBase(page.url.pathname));

  let breadcrumbItems = $derived.by(() => {
    const parts = currentPath.split('/').filter(Boolean);
    if (parts.length === 0) return [{ label: 'Dashboards' }, { label: 'Overview' }];
    return parts.map((p, idx) => ({
      label: p
        .split('-')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' '),
      to: idx === 0 ? SECTION_ROOT[p] : undefined
    }));
  });

  const isRouteActive = (to?: string) => (to ? currentPath === to : false);

  const navigateTo = (to: string) => {
    goto(withBase(to));
    navigationStore.closeOverlays();
  };

  const handleKeydown = (e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      navigationStore.searchOpen = !navigationStore.searchOpen;
      return;
    }
    if (e.key === 'Escape') {
      navigationStore.searchOpen = false;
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
    const path = currentPath;
    for (const group of navigationStore.visibleNavGroups) {
      for (const item of group.items) {
        if (item.children?.some((c) => c.to === path)) {
          navigationStore.expandedGroups[item.title] = true;
        }
      }
    }
  });
</script>

<svelte:window onkeydown={handleKeydown} />

<a href="#vexa-main-content" class="vexa-skip-link">Skip to main content</a>

{#if showRouteBar}
  {#key navTick}
    <div class="vexa-route-bar" onanimationend={() => (showRouteBar = false)}></div>
  {/key}
{/if}

<div class="text-foreground flex min-h-screen">
  {#if navigationStore.mobileMenuOpen}
    <button
      type="button"
      aria-label="Close menu"
      class="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] lg:hidden"
      onclick={() => (navigationStore.mobileMenuOpen = false)}
    ></button>
  {/if}

  {#if theme.layout === 'vertical'}
    <SidebarNav
      groups={navigationStore.visibleNavGroups}
      {currentPath}
      expandedGroups={navigationStore.expandedGroups}
      mobileOpen={navigationStore.mobileMenuOpen}
      onToggleGroup={(title) => navigationStore.toggleGroup(title)}
      onCloseMobile={() => (navigationStore.mobileMenuOpen = false)}
    />
  {/if}

  <div class="flex min-w-0 flex-1 flex-col">
    <div class="vexa-no-print sticky top-0 z-30 px-4 pt-3 lg:px-6">
      <header
        data-vexa-topbar
        data-vexa-shell-topbar
        class="bg-card/85 border-border/80 rounded-xl border shadow-sm backdrop-blur-md transition-shadow {theme.contentWidth ===
        'boxed'
          ? 'mx-auto max-w-[1360px]'
          : ''}"
      >
        <div class="flex h-14 items-center justify-between gap-3 px-3.5 lg:px-4">
          <div class="flex min-w-0 flex-1 items-center gap-2.5">
            <button
              type="button"
              class="vexa-focus-ring text-secondary hover:bg-subtle hover:text-foreground flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition lg:hidden"
              aria-label="Open navigation menu"
              onclick={() => (navigationStore.mobileMenuOpen = true)}
            >
              <Menu size={18} />
            </button>

            {#if theme.layout === 'horizontal'}
              <a
                href={withBase('/dashboards/analytics')}
                class="mr-1 flex shrink-0 items-center gap-2 text-sm font-bold"
              >
                <span
                  class="text-primary-foreground shadow-brand bg-primary-gradient flex h-7 w-7 items-center justify-center rounded-lg"
                >
                  <Command size={14} />
                </span>
                <span class="hidden sm:inline">Vexa</span>
              </a>
            {/if}

            <button
              type="button"
              class="vexa-focus-ring text-muted hover:bg-subtle hover:border-border/70 sm:bg-subtle/70 flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-transparent bg-transparent text-xs transition sm:w-56 sm:justify-between sm:rounded-lg sm:px-3 md:w-64 lg:w-72"
              aria-label="Open Spotlight Search"
              onclick={() => (navigationStore.searchOpen = true)}
            >
              <span class="flex min-w-0 items-center gap-2">
                <Search size={15} class="text-secondary shrink-0" />
                <span class="hidden truncate sm:inline">Search...</span>
              </span>
              <kbd class="vexa-kbd hidden sm:inline-flex">⌘K</kbd>
            </button>

            <span class="bg-border/80 hidden h-4 w-px shrink-0 xl:inline-block" aria-hidden="true"></span>

            <div class="hidden min-w-0 xl:flex">
              <VBreadcrumb items={breadcrumbItems} />
            </div>
          </div>

          <div class="flex shrink-0 items-center gap-1">
            {#if theme.layout === 'horizontal'}
              <TenantSwitcher variant="topbar" />
            {/if}

            <VTooltip text="Locale: {navigationStore.locale.toUpperCase()} (click to switch)" side="bottom">
              <button
                type="button"
                class="vexa-focus-ring text-secondary hover:bg-subtle hover:text-foreground flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-full px-2 font-mono text-[11px] font-semibold uppercase transition"
                onclick={() => navigationStore.toggleLocale()}
              >
                {navigationStore.locale}
              </button>
            </VTooltip>

            <ThemePopover onNavigate={navigateTo} />
            <TopbarMenus onNavigate={navigateTo} />
          </div>
        </div>

        {#if theme.layout === 'horizontal'}
          <div class="border-border/70 border-t px-3 py-1.5">
            <div class="vexa-no-scrollbar flex items-center gap-1 overflow-x-auto">
              {#each navigationStore.allRoutes.slice(0, 12) as r}
                <a
                  href={withBase(r.to)}
                  class="shrink-0 rounded-lg px-2.5 py-1.5 text-xs transition {isRouteActive(r.to)
                    ? 'bg-primary-soft text-primary font-semibold'
                    : 'text-secondary hover:bg-subtle hover:text-foreground font-medium'}"
                >
                  {r.title}
                </a>
              {/each}
            </div>
          </div>
        {/if}
      </header>
    </div>

    <main
      id="vexa-main-content"
      tabindex="-1"
      class="@container flex-1 px-4 pt-5 pb-6 focus:outline-none lg:px-6"
    >
      {#key page.url.pathname}
        <div class="vexa-route-enter {theme.contentWidth === 'boxed' ? 'mx-auto max-w-[1360px]' : ''}">
          {@render children()}
        </div>
      {/key}
    </main>
  </div>

  <CommandPalette
    bind:open={navigationStore.searchOpen}
    routes={navigationStore.allRoutes}
    locale={navigationStore.locale}
    onNavigate={navigateTo}
    onToggleLocale={() => navigationStore.toggleLocale()}
    onOpenCustomizer={() => navigateTo('/pages/settings?tab=appearance')}
  />
  <VShortcutsModal bind:open={navigationStore.shortcutsOpen} />
  <SessionLockModal />
</div>
