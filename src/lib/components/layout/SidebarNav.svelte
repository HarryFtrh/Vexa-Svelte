<script lang="ts">
  import type { NavGroup } from '@vexa/mock-data';
  import { themeStore } from '#lib/stores/theme.svelte';
  import Icon from '../Icon.svelte';
  import TenantSwitcher from './TenantSwitcher.svelte';
  import { ChevronRight, Command, PanelLeftClose, PanelLeftOpen } from '@lucide/svelte';

  let {
    groups,
    currentPath,
    expandedGroups,
    mobileOpen,
    onToggleGroup,
    onCloseMobile
  }: {
    groups: NavGroup[];
    currentPath: string;
    expandedGroups: Record<string, boolean>;
    mobileOpen: boolean;
    onToggleGroup: (title: string) => void;
    onCloseMobile: () => void;
  } = $props();

  let theme = $derived(themeStore.config);

  const isRouteActive = (to?: string) => (to ? currentPath === to : false);
  const isGroupActive = (list?: Array<{ to: string }>) =>
    list ? list.some((c) => currentPath === c.to) : false;
</script>

<aside
  class="fixed inset-y-0 left-0 z-50 flex flex-col transition-all duration-200 lg:sticky lg:top-0 lg:h-screen {mobileOpen
    ? 'translate-x-0'
    : '-translate-x-full lg:translate-x-0'}"
  style="width: {theme.sidebarCollapsed
    ? 'var(--sidebar-collapsed-width)'
    : 'var(--sidebar-width)'}; background-color: var(--sidebar-bg); color: var(--sidebar-text); border-right: {theme.direction ===
  'ltr'
    ? '1px solid var(--sidebar-border)'
    : 'none'}; border-left: {theme.direction === 'rtl' ? '1px solid var(--sidebar-border)' : 'none'};"
>
  <div
    class="flex h-14 shrink-0 items-center justify-between border-b px-3.5"
    style="border-color: var(--sidebar-border)"
  >
    <a href="/dashboards/analytics" class="flex items-center gap-2.5 overflow-hidden">
      <div
        class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-bold"
        style="background: var(--primary-gradient); color: var(--primary-foreground); box-shadow: var(--shadow-primary)"
      >
        <Command size={14} />
      </div>
      {#if !theme.sidebarCollapsed}
        <div class="flex items-center gap-2 truncate">
          <span class="text-sm font-bold tracking-tight">Vexa</span>
          <span
            class="rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium"
            style="border-color: var(--sidebar-border); color: var(--sidebar-muted)"
          >
            SVELTE
          </span>
        </div>
      {/if}
    </a>
    <button
      type="button"
      class="hidden h-7 w-7 cursor-pointer items-center justify-center rounded-md transition hover:opacity-80 lg:flex"
      style="color: var(--sidebar-muted)"
      onclick={() => themeStore.toggleSidebar()}
    >
      {#if theme.sidebarCollapsed}
        <PanelLeftOpen size={15} />
      {:else}
        <PanelLeftClose size={15} />
      {/if}
    </button>
  </div>

  <TenantSwitcher variant="sidebar" collapsed={theme.sidebarCollapsed} />

  <nav class="flex-1 space-y-4 overflow-y-auto px-2.5 py-3" data-sveltekit-preload-code="hover">
    {#each groups as group}
      <div class="space-y-0.5">
        {#if group.heading && !theme.sidebarCollapsed}
          <div
            class="px-2.5 pt-2 pb-1 text-[10px] font-semibold tracking-widest uppercase"
            style="color: var(--sidebar-muted)"
          >
            {group.heading}
          </div>
        {:else if group.heading && theme.sidebarCollapsed}
          <div class="my-2 border-t" style="border-color: var(--sidebar-border)"></div>
        {/if}

        {#each group.items as item}
          {#if item.children}
            <div>
              <button
                type="button"
                class="vexa-nav-item flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-[13px] font-medium"
                style={isGroupActive(item.children)
                  ? 'background-color: var(--sidebar-hover); color: var(--sidebar-text);'
                  : 'color: var(--sidebar-muted);'}
                onclick={() => onToggleGroup(item.title)}
              >
                <span class="flex items-center gap-2.5 overflow-hidden">
                  <Icon name={item.icon} size={16} />
                  {#if !theme.sidebarCollapsed}
                    <span class="truncate">{item.title}</span>
                  {/if}
                </span>
                {#if !theme.sidebarCollapsed}
                  <ChevronRight
                    size={13}
                    class="transition-transform duration-200 {expandedGroups[item.title] ? 'rotate-90' : ''}"
                  />
                {/if}
              </button>
              {#if !theme.sidebarCollapsed}
                <div class="vexa-nav-accordion" data-open={expandedGroups[item.title] ? 'true' : 'false'}>
                  <div>
                    <div class="vexa-nav-tree">
                      {#each item.children as child}
                        <div
                          class="vexa-nav-branch py-[1.5px]"
                          data-active={isRouteActive(child.to) ? 'true' : 'false'}
                        >
                          <a
                            href={child.to}
                            class="vexa-nav-item relative flex items-center gap-2 rounded-md px-2.5 py-1.5 text-[13px] {isRouteActive(
                              child.to
                            )
                              ? 'vexa-nav-active'
                              : ''}"
                            style={!isRouteActive(child.to) ? 'color: var(--sidebar-muted);' : undefined}
                            onclick={onCloseMobile}
                          >
                            <Icon name={child.icon ?? 'Circle'} size={14} />
                            <span class="truncate">{child.title}</span>
                          </a>
                        </div>
                      {/each}
                    </div>
                  </div>
                </div>
              {/if}
            </div>
          {:else if item.to}
            <a
              href={item.to}
              class="vexa-nav-item relative flex items-center justify-between rounded-md px-2.5 py-1.5 text-[13px] font-medium {isRouteActive(
                item.to
              )
                ? 'vexa-nav-active'
                : ''}"
              style={!isRouteActive(item.to) ? 'color: var(--sidebar-muted);' : undefined}
              title={theme.sidebarCollapsed ? item.title : undefined}
              onclick={onCloseMobile}
            >
              {#if isRouteActive(item.to)}
                <span class="vexa-nav-indicator absolute top-1.5 bottom-1.5 left-0 w-[3px] rounded-full"
                ></span>
              {/if}
              <span class="flex items-center gap-2.5 overflow-hidden">
                <Icon name={item.icon} size={16} />
                {#if !theme.sidebarCollapsed}
                  <span class="truncate">{item.title}</span>
                {/if}
              </span>
            </a>
          {/if}
        {/each}
      </div>
    {/each}
  </nav>

  {#if !theme.sidebarCollapsed}
    <div
      class="flex items-center justify-between border-t px-4 py-2.5 text-[11px]"
      style="border-color: var(--sidebar-border); color: var(--sidebar-muted)"
    >
      <span>Vexa Workspace</span>
      <span class="font-mono text-[10px]">v2.0</span>
    </div>
  {/if}
</aside>
