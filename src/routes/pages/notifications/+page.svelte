<script lang="ts">
  import { INITIAL_NOTIFICATIONS } from '#lib/data';
  import { VBadge, VButton, VCard, VEmptyState, VPageHeader, VSearchInput, VTabs } from '#lib/components/ui';
  import { dialog } from '#lib/stores/dialog.svelte';
  import { toast } from '#lib/stores/toast.svelte';
  import { Bell, Check, CheckCheck, Trash2 } from '@lucide/svelte';

  interface InboxNotification {
    id: string;
    initials: string;
    title: string;
    subtitle: string;
    time: string;
    color: string;
    category: 'security' | 'billing' | 'system';
    read: boolean;
  }

  let items = $state<InboxNotification[]>([
    ...INITIAL_NOTIFICATIONS.map((n, idx) => ({
      ...n,
      category: (idx % 3 === 0 ? 'billing' : idx % 3 === 1 ? 'security' : 'system') as
        'security' | 'billing' | 'system'
    })),
    {
      id: 'n-extra-1',
      initials: 'SEC',
      title: 'New SSH & API key rotated',
      subtitle: 'Production ERP Sync key scopes verified by Admin.',
      time: '3h ago',
      color: 'warning',
      category: 'security',
      read: false
    },
    {
      id: 'n-extra-2',
      initials: 'BIL',
      title: 'Invoice #INV-2026-1101 settled',
      subtitle: 'Auto-debit Visa •••• 4242 succeeded for $299.00.',
      time: 'Yesterday',
      color: 'success',
      category: 'billing',
      read: true
    }
  ]);

  const toneSoftClass: Record<string, string> = {
    primary: 'bg-primary-soft text-primary',
    success: 'bg-success-soft text-success',
    warning: 'bg-warning-soft text-warning',
    danger: 'bg-danger-soft text-danger',
    info: 'bg-info-soft text-info'
  };

  let activeTab = $state('all');
  let query = $state('');

  let unreadCount = $derived(items.filter((i) => !i.read).length);

  let tabs = $derived([
    { value: 'all', label: 'All', badge: items.length },
    { value: 'unread', label: 'Unread', badge: unreadCount },
    { value: 'security', label: 'Security' },
    { value: 'billing', label: 'Billing' }
  ]);

  let filtered = $derived.by(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchTab =
        activeTab === 'all' || (activeTab === 'unread' ? !item.read : item.category === activeTab);
      const matchQuery =
        !q || item.title.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q);
      return matchTab && matchQuery;
    });
  });

  const markAllRead = () => {
    items = items.map((i) => ({ ...i, read: true }));
    toast.success('All notifications marked as read');
  };

  const clearRead = async () => {
    const readCount = items.filter((i) => i.read).length;
    if (readCount === 0) {
      toast.info('No read notifications to archive');
      return;
    }
    const ok = await dialog.confirm({
      title: `Archive ${readCount} read notifications?`,
      description: 'Archived alerts will be cleared from your inbox view.',
      tone: 'warning',
      confirmText: 'Archive Read'
    });
    if (!ok) return;
    items = items.filter((i) => !i.read);
    toast.success(`Archived ${readCount} notifications`);
  };
</script>

<div class="vexa-page-enter space-y-6">
  <VPageHeader
    title="Notification Center"
    subtitle="Centralized activity inbox for security events, billing receipts, and workspace updates"
    badge="{unreadCount} Unread"
  >
    {#snippet actions()}
      <VButton variant="secondary" size="sm" onclick={markAllRead}>
        <CheckCheck size={14} /> Mark All Read
      </VButton>
      <VButton variant="ghost" size="sm" onclick={clearRead}>
        <Trash2 size={14} /> Clear Read
      </VButton>
    {/snippet}
  </VPageHeader>

  <VCard padding="none">
    <div class="border-border flex flex-wrap items-center justify-between gap-3 border-b p-4">
      <VTabs bind:value={activeTab} items={tabs} />
      <div class="w-full sm:w-64">
        <VSearchInput bind:value={query} placeholder="Filter alerts..." />
      </div>
    </div>

    {#if filtered.length === 0}
      <div class="p-8">
        <VEmptyState title="You're all caught up" description="No notifications match the active filter." />
      </div>
    {:else}
      <div class="border-border divide-y">
        {#each filtered as item (item.id)}
          <div
            class="flex items-start justify-between gap-4 px-5 py-4 transition {item.read
              ? 'bg-transparent'
              : 'bg-subtle'}"
          >
            <div class="flex min-w-0 items-start gap-3.5">
              <div
                class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-bold {toneSoftClass[
                  item.color
                ] ?? toneSoftClass.primary}"
              >
                {item.initials}
              </div>
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-foreground text-xs font-semibold">
                    {item.title}
                  </span>
                  <VBadge variant="neutral">{item.category}</VBadge>
                  {#if !item.read}
                    <span class="bg-primary h-2 w-2 rounded-full"></span>
                  {/if}
                </div>
                <p class="text-secondary mt-0.5 text-xs">{item.subtitle}</p>
                <p class="text-muted mt-1 flex items-center gap-1.5 font-mono text-[11px]">
                  <Bell size={11} />
                  {item.time}
                </p>
              </div>
            </div>

            {#if !item.read}
              <VButton variant="ghost" size="xs" onclick={() => (item.read = true)}>
                <Check size={13} /> Read
              </VButton>
            {/if}
          </div>
        {/each}
      </div>
    {/if}
  </VCard>
</div>
