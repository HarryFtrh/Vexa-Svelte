<script lang="ts">
  import { INITIAL_NOTIFICATIONS, type NotificationItem } from '#lib/data';
  import { vexaClient } from '#lib/sdk/instance';
  import { tenantStore } from '#lib/stores/tenant.svelte';
  import { toast } from '#lib/stores/toast.svelte';
  import { Bell, CreditCard, LogOut, Palette, Settings, User } from '@lucide/svelte';

  let { onNavigate }: { onNavigate: (to: string) => void } = $props();

  let notifOpen = $state(false);
  let profileOpen = $state(false);
  let notifications = $state<NotificationItem[]>(INITIAL_NOTIFICATIONS.map((n) => ({ ...n })));

  let unreadCount = $derived(notifications.filter((n) => !n.read).length);

  const markAllRead = () => {
    notifications = notifications.map((n) => ({ ...n, read: true }));
  };

  const go = (to: string) => {
    notifOpen = false;
    profileOpen = false;
    onNavigate(to);
  };

  $effect(() => {
    void tenantStore.context.tenantId;
    void tenantStore.context.locationId;
    const stop = vexaClient.realtime.subscribeNotifications((payload) => {
      const p = (payload && typeof payload === 'object' ? payload : {}) as Record<string, unknown>;
      const title = String(p.title ?? 'Live Notification');
      const subtitle = String(p.subtitle ?? p.message ?? 'New event received from SSE stream.');
      const item: NotificationItem = {
        id: String(p.id ?? `sse-${Date.now()}`),
        title,
        subtitle,
        time: 'Just now',
        initials: String(p.initials ?? 'SY')
          .slice(0, 2)
          .toUpperCase(),
        color: (p.color as NotificationItem['color']) ?? 'primary',
        read: false
      };
      notifications = [item, ...notifications].slice(0, 20);
      toast.info(title, { description: subtitle });
    });
    return () => stop();
  });
</script>

<svelte:window
  onkeydown={(e) => {
    if (e.key === 'Escape') {
      notifOpen = false;
      profileOpen = false;
    }
  }}
/>

<div class="relative">
  <button
    type="button"
    class="relative cursor-pointer rounded-md border p-1.5 transition hover:opacity-80"
    style="border-color: var(--border-color); color: var(--text-secondary)"
    aria-label="Notifications"
    onclick={() => {
      notifOpen = !notifOpen;
      profileOpen = false;
    }}
  >
    <Bell size={15} />
    {#if unreadCount > 0}
      <span class="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full" style="background-color: var(--primary)"
      ></span>
    {/if}
  </button>

  {#if notifOpen}
    <div class="fixed inset-0 z-40" role="presentation" onclick={() => (notifOpen = false)}></div>
    <div
      class="vexa-dropdown-in absolute -right-10 z-50 mt-2 w-80 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-lg sm:right-0"
      style="background-color: var(--bg-card); border: 1px solid var(--border-color); box-shadow: var(--shadow-dropdown)"
    >
      <div
        class="flex items-center justify-between border-b px-4 py-2.5"
        style="border-color: var(--border-color)"
      >
        <span class="text-xs font-semibold tracking-wider uppercase" style="color: var(--text-muted)">
          Notifications
        </span>
        <button
          type="button"
          class="cursor-pointer text-xs font-medium"
          style="color: var(--primary)"
          onclick={markAllRead}
        >
          Mark all read
        </button>
      </div>
      <div class="max-h-72 divide-y overflow-y-auto" style="border-color: var(--border-color)">
        {#each notifications as n (n.id)}
          <button
            type="button"
            class="flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left text-xs"
            style="background-color: {n.read ? 'transparent' : 'var(--bg-subtle)'}"
            onclick={() => (n.read = true)}
          >
            <div
              class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-mono text-[10px] font-bold"
              style="background-color: var(--{n.color}-soft); color: var(--{n.color})"
            >
              {n.initials}
            </div>
            <div class="min-w-0 flex-1">
              <p class="truncate font-semibold">{n.title}</p>
              <p class="truncate" style="color: var(--text-secondary)">{n.subtitle}</p>
              <p class="mt-0.5 text-[10px]" style="color: var(--text-muted)">{n.time}</p>
            </div>
          </button>
        {/each}
      </div>
      <div class="border-t px-4 py-2 text-center" style="border-color: var(--border-color)">
        <button
          type="button"
          class="cursor-pointer text-xs font-medium hover:underline"
          style="color: var(--primary)"
          onclick={() => go('/pages/notifications')}
        >
          View all notifications →
        </button>
      </div>
    </div>
  {/if}
</div>

<div class="relative">
  <button
    type="button"
    class="flex cursor-pointer items-center gap-2 rounded-md border px-2 py-1 text-xs font-medium transition"
    style="border-color: var(--border-color)"
    onclick={() => {
      profileOpen = !profileOpen;
      notifOpen = false;
    }}
  >
    <span
      class="flex h-5 w-5 items-center justify-center rounded font-mono text-[10px] font-bold"
      style="background-color: var(--primary); color: var(--primary-foreground)"
    >
      HA
    </span>
    <span class="hidden md:inline">Harry</span>
  </button>

  {#if profileOpen}
    <div class="fixed inset-0 z-40" role="presentation" onclick={() => (profileOpen = false)}></div>
    <div
      class="vexa-dropdown-in absolute right-0 z-50 mt-2 w-52 rounded-lg p-1.5"
      style="background-color: var(--bg-card); border: 1px solid var(--border-color); box-shadow: var(--shadow-dropdown)"
    >
      <div class="mb-1 border-b px-2.5 py-2" style="border-color: var(--border-color)">
        <p class="text-xs font-semibold">Harry</p>
        <p class="text-[11px]" style="color: var(--text-muted)">harry@vexa.dev</p>
      </div>
      <button
        type="button"
        class="vexa-table-row flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-xs"
        onclick={() => go('/pages/profile')}
      >
        <User size={14} /> Profile
      </button>
      <button
        type="button"
        class="vexa-table-row flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-xs"
        onclick={() => go('/pages/settings')}
      >
        <Settings size={14} /> Settings
      </button>
      <button
        type="button"
        class="vexa-table-row flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-xs"
        onclick={() => go('/pages/settings?tab=appearance')}
      >
        <Palette size={14} /> Appearance &amp; Theme
      </button>
      <button
        type="button"
        class="vexa-table-row flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-xs"
        onclick={() => go('/pages/billing')}
      >
        <CreditCard size={14} /> Billing &amp; Usage
      </button>
      <div class="my-1 border-t" style="border-color: var(--border-color)"></div>
      <button
        type="button"
        class="vexa-table-row flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium"
        style="color: var(--danger)"
        onclick={() => go('/auth/login')}
      >
        <LogOut size={14} /> Sign out
      </button>
    </div>
  {/if}
</div>
