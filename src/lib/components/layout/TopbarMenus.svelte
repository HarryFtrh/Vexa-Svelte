<script lang="ts">
  import { INITIAL_NOTIFICATIONS, type NotificationItem } from '#lib/data';
  import { vexaClient } from '#lib/sdk/instance';
  import { abilityStore } from '#lib/stores/ability.svelte';
  import { tenantStore } from '#lib/stores/tenant.svelte';
  import { dialog } from '#lib/stores/dialog.svelte';
  import { Bell, CreditCard, Lock, LogOut, Palette, Settings, User } from '@lucide/svelte';

  let { onNavigate }: { onNavigate: (to: string) => void } = $props();

  let notifOpen = $state(false);
  let profileOpen = $state(false);
  let notifications = $state<NotificationItem[]>(INITIAL_NOTIFICATIONS.map((n) => ({ ...n })));
  let activeRole = $derived(abilityStore.activeRoleName || 'Admin');

  const toneSoftClass: Record<NotificationItem['color'], string> = {
    primary: 'bg-primary-soft text-primary',
    success: 'bg-success-soft text-success',
    warning: 'bg-warning-soft text-warning',
    danger: 'bg-danger-soft text-danger',
    info: 'bg-info-soft text-info'
  };

  let unreadCount = $derived(notifications.filter((n) => !n.read).length);

  const markAllRead = () => {
    notifications = notifications.map((n) => ({ ...n, read: true }));
  };

  const go = (to: string) => {
    notifOpen = false;
    profileOpen = false;
    onNavigate(to);
  };

  const lockSession = () => {
    notifOpen = false;
    profileOpen = false;
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('vexa:session-lock'));
    }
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
      dialog.info(title, subtitle);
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
    class="vexa-focus-ring relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition {notifOpen
      ? 'bg-primary-soft text-primary'
      : 'text-secondary hover:bg-subtle hover:text-foreground'}"
    aria-label="Notifications"
    aria-expanded={notifOpen}
    onclick={() => {
      notifOpen = !notifOpen;
      profileOpen = false;
    }}
  >
    <Bell size={18} />
    {#if unreadCount > 0}
      <span class="bg-danger ring-card absolute top-1.5 right-1.5 h-2 w-2 rounded-full ring-2"></span>
    {/if}
  </button>

  {#if notifOpen}
    <div class="fixed inset-0 z-40" role="presentation" onclick={() => (notifOpen = false)}></div>
    <div
      class="vexa-dropdown-in bg-card shadow-popover border-border absolute -right-10 z-50 mt-2 w-80 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-lg border sm:right-0"
    >
      <div class="border-border flex items-center justify-between border-b px-4 py-2.5">
        <span class="text-muted text-xs font-semibold tracking-wider uppercase"> Notifications </span>
        <button type="button" class="text-primary cursor-pointer text-xs font-medium" onclick={markAllRead}>
          Mark all read
        </button>
      </div>
      <div class="border-border max-h-72 divide-y overflow-y-auto">
        {#each notifications as n (n.id)}
          <button
            type="button"
            class="flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left text-xs {n.read
              ? 'bg-transparent'
              : 'bg-subtle'}"
            onclick={() => (n.read = true)}
          >
            <div
              class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-mono text-[10px] font-bold {toneSoftClass[
                n.color
              ] ?? toneSoftClass.primary}"
            >
              {n.initials}
            </div>
            <div class="min-w-0 flex-1">
              <p class="truncate font-semibold">{n.title}</p>
              <p class="text-secondary truncate">{n.subtitle}</p>
              <p class="text-muted mt-0.5 text-[10px]">{n.time}</p>
            </div>
          </button>
        {/each}
      </div>
      <div class="border-border border-t px-4 py-2 text-center">
        <button
          type="button"
          class="text-primary cursor-pointer text-xs font-medium hover:underline"
          onclick={() => go('/pages/notifications')}
        >
          View all notifications →
        </button>
      </div>
    </div>
  {/if}
</div>

<span class="bg-border/70 mx-1 hidden h-5 w-px sm:inline-block" aria-hidden="true"></span>

<div class="relative">
  <button
    type="button"
    class="vexa-focus-ring hover:bg-subtle flex cursor-pointer items-center gap-2.5 rounded-full py-1 pr-2 pl-1 transition"
    aria-label="Account menu"
    aria-expanded={profileOpen}
    onclick={() => {
      profileOpen = !profileOpen;
      notifOpen = false;
    }}
  >
    <span
      class="bg-primary-gradient text-primary-foreground relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold shadow-xs"
    >
      HA
      <span class="bg-success ring-card absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full ring-2"></span>
    </span>
    <span class="hidden flex-col items-start text-left leading-tight md:flex">
      <span class="text-foreground text-xs font-semibold">Harry</span>
      <span class="text-muted text-[10px] font-medium">{activeRole}</span>
    </span>
  </button>

  {#if profileOpen}
    <div class="fixed inset-0 z-40" role="presentation" onclick={() => (profileOpen = false)}></div>
    <div
      class="vexa-dropdown-in bg-card shadow-popover border-border absolute right-0 z-50 mt-2 w-52 rounded-lg border p-1.5"
    >
      <div class="border-border mb-1 border-b px-2.5 py-2">
        <p class="text-xs font-semibold">Harry</p>
        <p class="text-muted text-[11px]">harry@vexa.dev</p>
      </div>
      <button
        type="button"
        class="hover:bg-subtle hover:text-foreground flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-xs transition-colors"
        onclick={() => go('/pages/profile')}
      >
        <User size={14} /> Profile
      </button>
      <button
        type="button"
        class="hover:bg-subtle hover:text-foreground flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-xs transition-colors"
        onclick={() => go('/pages/settings')}
      >
        <Settings size={14} /> Settings
      </button>
      <button
        type="button"
        class="hover:bg-subtle hover:text-foreground flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-xs transition-colors"
        onclick={() => go('/pages/settings?tab=appearance')}
      >
        <Palette size={14} /> Appearance &amp; Theme
      </button>
      <button
        type="button"
        class="hover:bg-subtle hover:text-foreground flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-xs transition-colors"
        onclick={() => go('/pages/billing')}
      >
        <CreditCard size={14} /> Billing &amp; Usage
      </button>
      <button
        type="button"
        class="hover:bg-subtle hover:text-foreground flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-xs transition-colors"
        onclick={lockSession}
      >
        <Lock size={14} /> Lock Screen
      </button>
      <div class="border-border my-1 border-t"></div>
      <button
        type="button"
        class="hover:bg-subtle text-danger flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors"
        onclick={() => go('/auth/login')}
      >
        <LogOut size={14} /> Sign out
      </button>
    </div>
  {/if}
</div>
