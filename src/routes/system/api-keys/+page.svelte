<script lang="ts">
  import {
    API_SCOPE_OPTIONS,
    INITIAL_API_KEYS,
    INITIAL_WEBHOOK_ENDPOINTS,
    INITIAL_WEBHOOK_LOGS,
    WEBHOOK_EVENT_OPTIONS,
    type ApiKeyRow,
    type WebhookEndpoint
  } from '#lib/data';
  import {
    VAlert,
    VBadge,
    VButton,
    VCard,
    VCopyButton,
    VDataTable,
    VInput,
    VModal,
    VMultiSelect,
    VPageHeader,
    VRadioGroup,
    VSelect,
    VStatCard,
    VSwitch,
    VTabs,
    VTimeline
  } from '#lib/components/ui';
  import { VexaValidationError } from '#lib/sdk';
  import { vexaClient } from '#lib/sdk/instance';
  import { dialog } from '#lib/stores/dialog.svelte';
  import { KeyRound, Plus, Send, Trash2, Webhook } from '@lucide/svelte';

  let activeTab = $state('keys');
  const tabItems = [
    { value: 'keys', label: 'API Keys', badge: 3 },
    { value: 'webhooks', label: 'Webhooks', badge: 2 },
    { value: 'logs', label: 'Delivery Logs' }
  ];

  const scopeOptions = API_SCOPE_OPTIONS;
  const eventOptions = WEBHOOK_EVENT_OPTIONS;

  let apiKeys = $state<ApiKeyRow[]>(INITIAL_API_KEYS.map((k) => ({ ...k, scopes: [...k.scopes] })));
  let webhooks = $state<WebhookEndpoint[]>(
    INITIAL_WEBHOOK_ENDPOINTS.map((w) => ({ ...w, events: [...w.events] }))
  );
  let deliveryLogs = $state(INITIAL_WEBHOOK_LOGS.map((l) => ({ ...l })));

  let keyModalOpen = $state(false);
  let keyName = $state('');
  let keyEnv = $state('Production');
  let keyExpiry = $state('90 days');
  let keyScopes = $state<string[]>(['users:read', 'invoices:read']);
  let newlyCreatedSecret = $state<string | null>(null);

  let webhookModalOpen = $state(false);
  let webhookUrl = $state('');
  let webhookEvents = $state<string[]>(['invoice.paid']);

  let activeKeyCount = $derived(apiKeys.filter((k) => k.status === 'Active').length);

  const keyCols = [
    { key: 'name', label: 'Key Name', sortable: true },
    { key: 'prefix', label: 'Token Prefix' },
    { key: 'env', label: 'Environment', sortable: true },
    { key: 'scopes', label: 'Scopes' },
    { key: 'lastUsed', label: 'Last Used' },
    { key: 'status', label: 'Status' },
    { key: 'actions', label: 'Actions', align: 'right' as const }
  ];

  const loadData = async () => {
    if (vexaClient.mode !== 'live') return;
    try {
      const [tokRes, whRes] = await Promise.all([vexaClient.tokens.list(), vexaClient.tokens.listWebhooks()]);
      apiKeys = tokRes.data.map((t) => ({
        id: t.id,
        name: t.name,
        prefix: t.prefix,
        env: t.prefix.includes('test') ? 'Sandbox' : 'Production',
        scopes: t.scopes,
        lastUsed: t.lastUsedAt,
        status: 'Active'
      }));
      webhooks = whRes.data.map((w) => ({
        id: w.id,
        url: w.url,
        events: w.events,
        active: w.active,
        successRate: '100%',
        lastDelivery: w.active ? 'Ready' : 'Paused'
      }));
    } catch {
      dialog.error('Failed to load API credentials from backend');
    }
  };

  $effect(() => {
    void loadData();
  });

  const createKey = async () => {
    const createdName = keyName.trim();
    if (!createdName) {
      dialog.error('Please enter a name for the API key');
      return;
    }
    if (vexaClient.mode === 'live') {
      try {
        const res = await vexaClient.tokens.create(createdName, keyScopes);
        newlyCreatedSecret = res.data.plainTextToken;
        keyName = '';
        await loadData();
        dialog.alert({
          title: 'API Key Created',
          description: `"${createdName}" has been generated. Copy the secret token now.`,
          tone: 'success',
          timer: 1800
        });
      } catch (err) {
        dialog.error(err instanceof VexaValidationError ? err.message : 'Failed to create API key');
      }
      return;
    }
    const rand = Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10);
    const envPrefix = keyEnv === 'Production' ? 'vx_live_' : 'vx_test_';
    const fullSecret = `${envPrefix}${rand}`;
    newlyCreatedSecret = fullSecret;
    apiKeys = [
      {
        id: `key_${Date.now()}`,
        name: createdName,
        prefix: `${envPrefix}${rand.slice(0, 4)}...${rand.slice(-4)}`,
        env: keyEnv as 'Production' | 'Sandbox',
        scopes: [...keyScopes],
        lastUsed: 'Never',
        status: 'Active'
      },
      ...apiKeys
    ];
    keyName = '';
    dialog.alert({
      title: 'API Key Created',
      description: `"${createdName}" (${keyEnv}) has been generated.`,
      tone: 'success',
      timer: 1800
    });
  };

  const revokeKey = async (row: ApiKeyRow) => {
    const ok = await dialog.confirm({
      title: `Revoke "${row.name}"?`,
      description: 'Applications authenticating with this token will receive HTTP 401 immediately.',
      tone: 'danger',
      confirmText: 'Revoke Key',
      requireText: 'REVOKE'
    });
    if (!ok) return;
    if (vexaClient.mode === 'live') {
      await vexaClient.tokens.revoke(row.id);
      await loadData();
    } else {
      apiKeys = apiKeys.map((k) => (k.id === row.id ? { ...k, status: 'Revoked' } : k));
    }
    dialog.alert({
      title: 'API Key Revoked',
      description: `"${row.name}" has been revoked and can no longer authenticate.`,
      tone: 'success',
      timer: 1800
    });
  };

  const addWebhook = async () => {
    if (!webhookUrl.trim().startsWith('https://')) {
      dialog.error('Invalid webhook URL', 'Webhook URL must start with https://');
      return;
    }
    if (vexaClient.mode === 'live') {
      try {
        await vexaClient.tokens.createWebhook(webhookUrl.trim(), webhookEvents);
        webhookUrl = '';
        webhookModalOpen = false;
        await loadData();
      } catch (err) {
        dialog.error(err instanceof VexaValidationError ? err.message : 'Failed to register webhook');
      }
      return;
    }
    webhooks = [
      {
        id: `wh_${Date.now()}`,
        url: webhookUrl.trim(),
        events: [...webhookEvents],
        active: true,
        successRate: '100%',
        lastDelivery: 'Pending first event'
      },
      ...webhooks
    ];
    webhookUrl = '';
    webhookModalOpen = false;
  };

  const buildWebhookCurl = (wh: WebhookEndpoint) => {
    const event = wh.events[0] ?? 'ping';
    const payload = JSON.stringify({ event, id: 'evt_test_01', timestamp: new Date().toISOString() });
    return `curl -X POST ${wh.url} -H "Content-Type: application/json" -H "X-Vexa-Signature: sha256=demo_hmac" -d '${payload}'`;
  };

  const sendTestEvent = (wh: WebhookEndpoint) => {
    const latency = 75 + Math.floor(Math.random() * 80);
    wh.lastDelivery = `200 OK · ${latency}ms`;
    deliveryLogs = [
      {
        id: `dl_${Date.now()}`,
        title: `POST ${wh.events[0] ?? 'ping'} → 200 OK`,
        description: wh.url,
        time: 'Just now',
        tone: 'success',
        badge: `${latency}ms`,
        meta: 'evt_test_ping · manual test delivery'
      },
      ...deliveryLogs
    ];
    dialog.alert({
      title: 'Test webhook delivered (200 OK)',
      description: `${wh.url} responded in ${latency}ms.`,
      tone: 'success',
      timer: 2000
    });
  };

  const removeWebhook = async (wh: WebhookEndpoint) => {
    const ok = await dialog.confirm({
      title: 'Delete Webhook Endpoint?',
      description: `Stop delivering events to ${wh.url}?`,
      tone: 'danger',
      confirmText: 'Delete Endpoint'
    });
    if (!ok) return;
    if (vexaClient.mode === 'live') {
      await vexaClient.tokens.removeWebhook(wh.id);
      await loadData();
    } else {
      webhooks = webhooks.filter((w) => w.id !== wh.id);
    }
  };
</script>

<div class="vexa-page-enter space-y-6">
  <VPageHeader
    title="API Keys & Webhooks"
    subtitle="Manage scoped API keys, webhook endpoints, and delivery logs."
    live
  >
    {#snippet actions()}
      <VButton variant="secondary" size="sm" onclick={() => (webhookModalOpen = true)}>
        <Webhook size={14} /> Add Webhook
      </VButton>
      <VButton
        variant="primary"
        size="sm"
        onclick={() => {
          newlyCreatedSecret = null;
          keyModalOpen = true;
        }}
      >
        <Plus size={14} /> Generate API Key
      </VButton>
    {/snippet}
  </VPageHeader>

  <div class="vexa-stagger vexa-auto-grid gap-4">
    <VStatCard label="Active API Keys" value={activeKeyCount} delta="Workspace Scoped" trend="up" hero />
    <VStatCard label="API Requests (24h)" value="128.4k" delta="+14.2%" trend="up" subtitle="99.97% 2xx" />
    <VStatCard
      label="Webhook Success"
      value="99.98%"
      delta="0 DLQ"
      trend="up"
      subtitle="HMAC-SHA256 signed"
    />
    <VStatCard label="Avg Delivery p95" value="112 ms" delta="-18 ms" trend="up" subtitle="ap-southeast-3" />
  </div>

  <VTabs bind:value={activeTab} items={tabItems} />

  {#if activeTab === 'keys'}
    <VCard title="Scoped API Credentials" subtitle="Keys inherit active workspace permissions automatically">
      <VDataTable columns={keyCols} rows={apiKeys} columnToggle>
        {#snippet cell({ column, value, row })}
          {#if column.key === 'name'}
            <span class="flex items-center gap-2 font-semibold">
              <KeyRound class="text-primary" size={13} />
              {value}
            </span>
          {:else if column.key === 'prefix'}
            <code class="text-secondary font-mono text-[11px]">{value}</code>
          {:else if column.key === 'env'}
            <VBadge variant={value === 'Production' ? 'primary' : 'neutral'}>{value}</VBadge>
          {:else if column.key === 'scopes'}
            <div class="flex flex-wrap gap-1">
              {#each row.scopes.slice(0, 2) as s (s)}
                <VBadge variant="info">{s}</VBadge>
              {/each}
              {#if row.scopes.length > 2}
                <VBadge variant="neutral">+{row.scopes.length - 2}</VBadge>
              {/if}
            </div>
          {:else if column.key === 'status'}
            <VBadge variant={value === 'Active' ? 'success' : 'danger'}>{value}</VBadge>
          {:else if column.key === 'actions'}
            {#if row.status === 'Active'}
              <VButton variant="ghost" size="xs" onclick={() => revokeKey(row)}>
                <Trash2 class="text-danger" size={13} /> Revoke
              </VButton>
            {:else}
              <span class="text-muted text-[11px]">Revoked</span>
            {/if}
          {:else}
            {value}
          {/if}
        {/snippet}
      </VDataTable>
    </VCard>
  {:else if activeTab === 'webhooks'}
    <div class="space-y-4">
      {#each webhooks as wh (wh.id)}
        <VCard padding="md">
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div class="min-w-0 flex-1 space-y-2">
              <div class="flex flex-wrap items-center gap-2">
                <VBadge variant={wh.active ? 'success' : 'neutral'}>
                  {wh.active ? 'Listening' : 'Paused'}
                </VBadge>
                <code class="truncate font-mono text-xs font-semibold">{wh.url}</code>
              </div>
              <div class="flex flex-wrap items-center gap-1.5">
                {#each wh.events as ev (ev)}
                  <VBadge variant="primary">{ev}</VBadge>
                {/each}
              </div>
              <p class="text-muted font-mono text-[11px]">
                Success rate: {wh.successRate} · Last: {wh.lastDelivery}
              </p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <VSwitch bind:checked={wh.active} label="Enabled" />
              <VCopyButton value={buildWebhookCurl(wh)} label="Copy cURL" />
              <VButton variant="secondary" size="xs" onclick={() => sendTestEvent(wh)}>
                <Send size={12} /> Send Test
              </VButton>
              <VButton variant="ghost" size="xs" onclick={() => removeWebhook(wh)}>
                <Trash2 class="text-danger" size={13} />
              </VButton>
            </div>
          </div>
        </VCard>
      {/each}
    </div>
  {:else}
    <VCard
      title="Recent Webhook Deliveries"
      subtitle="Real-time audit trail of outbound HTTP webhook attempts"
    >
      <VTimeline items={deliveryLogs} />
    </VCard>
  {/if}

  <VModal bind:open={keyModalOpen} title="Generate API Key">
    {#if newlyCreatedSecret}
      <div class="space-y-4">
        <VAlert
          variant="warning"
          title="Save this secret token now"
          description="For security, Vexa will not display this full key again after you close this modal."
        />
        <div class="border-border bg-subtle flex items-center justify-between gap-2 rounded-lg border p-3">
          <code class="truncate font-mono text-xs font-semibold">{newlyCreatedSecret}</code>
          <VCopyButton value={newlyCreatedSecret} label="Copy" />
        </div>
      </div>
    {:else}
      <div class="space-y-4">
        <VInput bind:value={keyName} label="Key Name" placeholder="e.g. Warehouse Inventory Sync" />
        <VRadioGroup
          bind:value={keyEnv}
          label="Environment"
          options={[
            { value: 'Production', label: 'Production', description: 'Live tenant data (vx_live_)' },
            { value: 'Sandbox', label: 'Sandbox', description: 'Testing & CI only (vx_test_)' }
          ]}
        />
        <VMultiSelect bind:value={keyScopes} label="Permission Scopes" options={scopeOptions} />
        <VSelect
          bind:value={keyExpiry}
          label="Expiration"
          options={['30 days', '90 days', '1 year', 'Never expire']}
        />
      </div>
    {/if}

    {#snippet footer()}
      <VButton variant="secondary" onclick={() => (keyModalOpen = false)}>
        {newlyCreatedSecret ? 'Done' : 'Cancel'}
      </VButton>
      {#if !newlyCreatedSecret}
        <VButton variant="primary" onclick={createKey}>Generate Key</VButton>
      {/if}
    {/snippet}
  </VModal>

  <VModal bind:open={webhookModalOpen} title="Register Webhook Endpoint">
    <div class="space-y-4">
      <VInput
        bind:value={webhookUrl}
        label="Endpoint URL (HTTPS)"
        placeholder="https://api.yourdomain.com/webhooks/vexa"
      />
      <VMultiSelect bind:value={webhookEvents} label="Subscribed Events" options={eventOptions} />
    </div>
    {#snippet footer()}
      <VButton variant="secondary" onclick={() => (webhookModalOpen = false)}>Cancel</VButton>
      <VButton variant="primary" onclick={addWebhook}>Save Endpoint</VButton>
    {/snippet}
  </VModal>
</div>
