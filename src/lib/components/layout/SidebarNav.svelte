<script lang="ts">
  import type { NavGroup } from '#lib/data';
  import { withBase } from '#lib/utils/paths';
  import { abilityStore } from '#lib/stores/ability.svelte';
  import { themeStore } from '#lib/stores/theme.svelte';
  import Icon from '../Icon.svelte';
  import TenantSwitcher from './TenantSwitcher.svelte';
  import { ChevronRight, Command, PanelLeftClose, PanelLeftOpen, Settings } from '@lucide/svelte';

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
  let activeRole = $derived(abilityStore.activeRoleName || 'Admin');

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
  <div
    class="border-sidebar-border/80 flex h-16 shrink-0 items-center border-b {theme.sidebarCollapsed
      ? 'justify-center gap-0.5 px-1.5'
      : 'justify-between px-4'}"
  >
    <a href={withBase('/dashboards/analytics')} class="flex items-center gap-2.5 overflow-hidden">
      <div
        class="text-primary-foreground shadow-brand bg-primary-gradient flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold"
      >
        <Command size={16} />
      </div>
      {#if !theme.sidebarCollapsed}
        <div class="flex items-center gap-2 truncate">
          <span class="text-[15px] font-bold tracking-tight">Vexa</span>
          <span
            class="border-sidebar-border/80 bg-sidebar-hover/80 text-sidebar-muted rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-medium"
          >
            SVELTE
          </span>
        </div>
      {/if}
    </a>
    <button
      type="button"
      class="vexa-focus-ring text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-text hidden h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full transition lg:flex"
      title={theme.sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      aria-label={theme.sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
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
    class="vexa-sidebar-nav flex-1 space-y-3 overflow-y-auto overscroll-contain px-3 py-3"
    data-sveltekit-preload-code="hover"
  >
    {#each groups as group}
      <div class="space-y-0.5">
        {#if group.heading && !theme.sidebarCollapsed}
          <div
            class="text-sidebar-muted/75 px-3 pt-3 pb-1.5 text-[10px] font-semibold tracking-[0.12em] uppercase"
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
                class="vexa-nav-item flex w-full cursor-pointer items-center rounded-lg py-2 text-[13px] font-medium {theme.sidebarCollapsed
                  ? 'justify-center px-0'
                  : 'justify-between px-3'} {isGroupActive(item.children)
                  ? 'bg-sidebar-hover text-sidebar-text'
                  : 'text-sidebar-muted'}"
                onclick={() => onToggleGroup(item.title)}
              >
                <span class="flex items-center gap-3 overflow-hidden">
                  <Icon name={item.icon} size={18} />
                  {#if !theme.sidebarCollapsed}
                    <span class="truncate">{item.title}</span>
                  {/if}
                </span>
                {#if !theme.sidebarCollapsed}
                  <ChevronRight
                    size={14}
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
                            class="vexa-nav-item relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium {isRouteActive(
                              child.to
                            )
                              ? 'vexa-nav-active'
                              : 'text-sidebar-muted'}"
                            onclick={onCloseMobile}
                          >
                            <Icon name={child.icon ?? 'Circle'} size={15} />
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
              class="vexa-nav-item relative flex items-center rounded-lg py-2 text-[13px] font-medium {theme.sidebarCollapsed
                ? 'justify-center px-0'
                : 'justify-between px-3'} {isRouteActive(item.to) ? 'vexa-nav-active' : 'text-sidebar-muted'}"
              title={theme.sidebarCollapsed ? item.title : undefined}
              onclick={onCloseMobile}
            >
              {#if isRouteActive(item.to)}
                <span class="vexa-nav-indicator absolute start-0 top-1.5 bottom-1.5 w-[3px] rounded-full"
                ></span>
              {/if}
              <span class="flex items-center gap-3 overflow-hidden">
                <Icon name={item.icon} size={18} />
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

  <div class="border-sidebar-border/80 shrink-0 border-t p-2.5">
    {#if !theme.sidebarCollapsed}
      <div class="bg-sidebar-hover/60 flex items-center gap-2.5 rounded-lg px-2.5 py-2">
        <a
          href={withBase('/pages/profile')}
          class="flex min-w-0 flex-1 items-center gap-2.5"
          onclick={onCloseMobile}
        >
          <span
            class="bg-primary-gradient text-primary-foreground flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold shadow-xs"
          >
            HA
          </span>
          <span class="min-w-0 flex-1">
            <span class="text-sidebar-text block truncate text-xs leading-tight font-semibold">Harry</span>
            <span class="text-sidebar-muted mt-0.5 block truncate text-[11px] leading-tight">
              {activeRole}
            </span>
          </span>
        </a>
        <a
          href={withBase('/pages/settings')}
          class="vexa-focus-ring text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-text flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition"
          title="Workspace Settings"
          aria-label="Workspace Settings"
          onclick={onCloseMobile}
        >
          <Settings size={15} />
        </a>
      </div>
    {:else}
      <div class="flex justify-center">
        <a
          href={withBase('/pages/profile')}
          class="vexa-focus-ring bg-primary-gradient text-primary-foreground flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-bold shadow-xs transition hover:opacity-90"
          title="Harry · Profile"
          aria-label="Harry · Profile"
          onclick={onCloseMobile}
        >
          HA
        </a>
      </div>
    {/if}
  </div>
</aside>
