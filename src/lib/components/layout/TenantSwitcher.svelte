<script lang="ts">
  import { tenantStore } from '#lib/stores/tenant.svelte';
  import { themeStore } from '#lib/stores/theme.svelte';
  import { vexaClient } from '#lib/sdk/instance';
  import VBadge from '#lib/components/ui/primitives/VBadge.svelte';
  import { Building2, ChevronDown } from '@lucide/svelte';

  let {
    variant = 'sidebar',
    collapsed = false
  }: {
    variant?: 'sidebar' | 'topbar';
    collapsed?: boolean;
  } = $props();

  let open = $state(false);
  let theme = $derived(themeStore.config);
  let tenant = $derived(tenantStore.context);
  let currentTenantObj = $derived(
    tenantStore.tenants.find((t) => t.id === tenant.tenantId) ?? tenantStore.tenants[0]
  );
</script>

<div
  class="relative {variant === 'sidebar' ? 'shrink-0 border-b px-2.5 py-2.5' : ''}"
  style={variant === 'sidebar' ? 'border-color: var(--sidebar-border);' : ''}
>
  {#if variant === 'sidebar'}
    <button
      type="button"
      class="flex w-full cursor-pointer items-center rounded-lg border transition hover:opacity-90 {collapsed
        ? 'h-9 justify-center px-0'
        : 'justify-between gap-2 px-2.5 py-2 text-left'} border-sidebar-border"
      style="background-color: var(--sidebar-hover)"
      title="{tenant.tenantName} / {tenant.locationName} (X-Tenant-Id / X-Location-Id)"
      onclick={() => (open = !open)}
    >
      <span class="flex min-w-0 items-center gap-2.5">
        <span
          class="bg-primary-soft text-primary flex h-7 w-7 shrink-0 items-center justify-center rounded-md"
        >
          <Building2 size={14} strokeWidth={1.75} />
        </span>
        {#if !collapsed}
          <span class="min-w-0 flex-1">
            <span class="text-sidebar-text block truncate text-xs leading-tight font-semibold">
              {tenant.tenantName}
            </span>
            <span class="text-sidebar-muted mt-0.5 block truncate text-[11px] leading-tight">
              {tenant.locationName}
            </span>
          </span>
        {/if}
      </span>
      {#if !collapsed}
        <span
          class="shrink-0 transition-transform duration-150 {open ? 'rotate-180' : ''} text-sidebar-muted"
        >
          <ChevronDown size={13} />
        </span>
      {/if}
    </button>
  {:else}
    <button
      type="button"
      class="border-border bg-card flex cursor-pointer items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs font-medium transition hover:opacity-85"
      title="Switch Organization & Branch (X-Tenant-Id / X-Location-Id)"
      onclick={() => (open = !open)}
    >
      <Building2 class="text-primary" size={13} strokeWidth={1.75} />
      <span class="hidden max-w-[130px] truncate font-semibold md:inline">{tenant.tenantName}</span>
      <span class="text-muted hidden text-[11px] xl:inline">
        / {tenant.locationName}
      </span>
      <ChevronDown class="text-muted" size={12} />
    </button>
  {/if}

  {#if open}
    <div class="fixed inset-0 z-40" role="presentation" onclick={() => (open = false)}></div>
    <div
      class="vexa-modal-in absolute z-50 w-64 space-y-2 rounded-lg p-2 {variant === 'topbar'
        ? 'right-0 mt-2'
        : collapsed
          ? theme.direction === 'rtl'
            ? 'top-2 right-full mr-2'
            : 'top-2 left-full ml-2'
          : 'top-full left-2.5 mt-1.5'} bg-card shadow-popover text-foreground"
      style="border: 1px solid var(--border-color)"
    >
      <div class="border-border flex items-center justify-between border-b px-2 py-1">
        <span class="text-muted text-[10px] font-semibold tracking-wider uppercase">
          Tenant &amp; Branch (RLS)
        </span>
        <VBadge variant={vexaClient.mode === 'live' ? 'success' : 'neutral'}>
          {vexaClient.mode === 'live' ? 'Live API' : 'Mock SDK'}
        </VBadge>
      </div>
      <div class="space-y-1">
        <p class="text-muted px-2 text-[10px] font-semibold uppercase">Organization</p>
        {#each tenantStore.tenants as t}
          <button
            type="button"
            class="flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-xs transition"
            style={tenant.tenantId === t.id
              ? 'background-color: var(--primary-soft); color: var(--primary); font-weight: 600;'
              : ''}
            onclick={() => tenantStore.selectTenant(t.id)}
          >
            <span class="truncate">{t.name}</span>
            <span class="font-mono text-[10px] opacity-70">{t.plan}</span>
          </button>
        {/each}
      </div>
      <div class="border-border space-y-1 border-t pt-2">
        <p class="text-muted px-2 text-[10px] font-semibold uppercase">Branch / Location</p>
        {#each currentTenantObj.branches as b}
          <button
            type="button"
            class="flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-xs transition"
            style={tenant.locationId === b.id
              ? 'background-color: var(--bg-subtle); color: var(--text-primary); font-weight: 600;'
              : 'color: var(--text-secondary);'}
            onclick={() => {
              tenantStore.selectBranch(b.id);
              open = false;
            }}
          >
            <span class="truncate">{b.name}</span>
            <span class="text-muted font-mono text-[10px]">{b.code}</span>
          </button>
        {/each}
      </div>
      <div class="bg-subtle text-muted rounded-md px-2.5 py-1.5 font-mono text-[10px]">
        X-Tenant-Id: {tenant.tenantId}<br />
        X-Location-Id: {tenant.locationId}
      </div>
    </div>
  {/if}
</div>
