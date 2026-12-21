<script lang="ts">
  import type { NavGroup } from '#lib/data';
  import { withBase } from '#lib/utils/paths';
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
  data-vexa-shell-sidebar
  class="bg-sidebar text-sidebar-text border-sidebar-border fixed inset-y-0 left-0 z-50 flex flex-col transition-all duration-200 lg:sticky lg:top-0 lg:h-screen {theme.direction ===
  'rtl'
    ? 'border-l'
    : 'border-r'} {mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}"
  style="width: {theme.sidebarCollapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)'}"
>
  <div class="border-sidebar-border flex h-14 shrink-0 items-center justify-between border-b px-3.5">
    <a href={withBase('/dashboards/analytics')} class="flex items-center gap-2.5 overflow-hidden">
      <div
        class="text-primary-foreground shadow-brand bg-primary-gradient flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-bold"
      >
        <Command size={14} />
      </div>
      {#if !theme.sidebarCollapsed}
        <div class="flex items-center gap-2 truncate">
          <span class="text-sm font-bold tracking-tight">Vexa</span>
          <span
            class="border-sidebar-border text-sidebar-muted rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium"
          >
            SVELTE
          </span>
        </div>
      {/if}
    </a>
    <button
      type="button"
      class="text-sidebar-muted hidden h-7 w-7 cursor-pointer items-center justify-center rounded-md transition hover:opacity-80 lg:flex"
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

  <nav
    class="flex-1 space-y-4 overflow-y-auto overscroll-contain px-2.5 py-3"
    data-sveltekit-preload-code="hover"
  >
    {#each groups as group}
      <div class="space-y-0.5">
        {#if group.heading && !theme.sidebarCollapsed}
          <div
            class="text-sidebar-muted px-2.5 pt-2 pb-1 text-[10px] font-semibold tracking-widest uppercase"
          >
            {group.heading}
          </div>
        {:else if group.heading && theme.sidebarCollapsed}
          <div class="border-sidebar-border my-2 border-t"></div>
        {/if}

        {#each group.items as item}
          {#if item.children}
            <div>
              <button
                type="button"
                class="vexa-nav-item flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-[13px] font-medium {isGroupActive(
                  item.children
                )
                  ? 'bg-sidebar-hover text-sidebar-text'
                  : 'text-sidebar-muted'}"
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
                            href={withBase(child.to)}
                            class="vexa-nav-item relative flex items-center gap-2 rounded-md px-2.5 py-1.5 text-[13px] {isRouteActive(
                              child.to
                            )
                              ? 'vexa-nav-active'
                              : 'text-sidebar-muted'}"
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
              href={withBase(item.to)}
              class="vexa-nav-item relative flex items-center justify-between rounded-md px-2.5 py-1.5 text-[13px] font-medium {isRouteActive(
                item.to
              )
                ? 'vexa-nav-active'
                : 'text-sidebar-muted'}"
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
      class="border-sidebar-border text-sidebar-muted flex items-center justify-between border-t px-4 py-2.5 text-[11px]"
    >
      <span>Vexa Workspace</span>
      <span class="font-mono text-[10px]">v2.0</span>
    </div>
  {/if}
</aside>
