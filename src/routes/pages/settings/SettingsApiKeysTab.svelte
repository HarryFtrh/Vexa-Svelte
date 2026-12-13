<script lang="ts">
  import type { ApiTokenItem, WebhookEndpointItem } from '#lib/data';
  import { VexaValidationError } from '#lib/sdk';
  import { vexaClient } from '#lib/sdk/instance';
  import { dialog } from '#lib/stores/dialog.svelte';
  import { VBadge, VButton, VCodeBlock, VCopyButton, VInput } from '#lib/components/ui';
  import { Trash2, Webhook } from '@lucide/svelte';

  let apiTokens = $state<ApiTokenItem[]>([]);
  let webhooks = $state<WebhookEndpointItem[]>([]);
  let newTokenName = $state('');
  let selectedScopes = $state<string[]>(['users:read', 'queue:write']);
  const availableScopes = ['users:read', 'queue:write', 'metrics:read', 'cache:flush'];
  let plainTextToken = $state('');

  let newWebhookUrl = $state('');
  let webhookEvents = $state<string[]>(['invoice.paid', 'queue.dlq_alert']);
  const availableEvents = ['invoice.paid', 'user.created', 'subscription.updated', 'queue.dlq_alert'];

  const loadDeveloperSettings = async () => {
    const [tokRes, whRes] = await Promise.all([vexaClient.tokens.list(), vexaClient.tokens.listWebhooks()]);
    apiTokens = tokRes.data;
    webhooks = whRes.data;
  };

  $effect(() => {
    loadDeveloperSettings();
  });

  const toggleScope = (scope: string) => {
    selectedScopes = selectedScopes.includes(scope)
      ? selectedScopes.filter((s) => s !== scope)
      : [...selectedScopes, scope];
  };

  const toggleEvent = (ev: string) => {
    webhookEvents = webhookEvents.includes(ev)
      ? webhookEvents.filter((e) => e !== ev)
      : [...webhookEvents, ev];
  };

  const createToken = async (e: Event) => {
    e.preventDefault();
    try {
      const tokenName = newTokenName.trim();
      const res = await vexaClient.tokens.create(newTokenName, selectedScopes);
      plainTextToken = res.data.plainTextToken;
      newTokenName = '';
      await loadDeveloperSettings();
      dialog.alert({
        title: 'API Token Created',
        description: `Bearer token "${tokenName}" has been generated. Copy it now — it is shown once.`,
        tone: 'success',
        timer: 1800
      });
    } catch (err) {
      dialog.error(
        'Failed to create API token',
        err instanceof VexaValidationError ? err.message : undefined
      );
    }
  };

  const revokeToken = async (id: string) => {
    const ok = await dialog.confirm({
      title: 'Revoke API Token?',
      description: 'Any services using this bearer token will lose access immediately.',
      tone: 'danger',
      confirmText: 'Revoke Token'
    });
    if (!ok) return;
    await vexaClient.tokens.revoke(id);
    await loadDeveloperSettings();
    dialog.alert({
      title: 'API Token Revoked',
      description: 'The bearer token has been permanently revoked.',
      tone: 'success',
      timer: 1800
    });
  };

  const addWebhook = async (e: Event) => {
    e.preventDefault();
    try {
      await vexaClient.tokens.createWebhook(newWebhookUrl, webhookEvents);
      newWebhookUrl = '';
      await loadDeveloperSettings();
      dialog.alert({
        title: 'Webhook Endpoint Registered',
        description: 'Payloads will be signed with HMAC-SHA256 (X-Vexa-Signature).',
        tone: 'success',
        timer: 1800
      });
    } catch (err) {
      dialog.error('Invalid webhook URL', err instanceof VexaValidationError ? err.message : undefined);
    }
  };
</script>

<div class="space-y-6">
  <div class="vexa-card space-y-4 p-6">
    <div>
      <h2 class="text-sm font-semibold">
        Personal Bearer API Tokens (<code class="font-mono">Authorization: Bearer sya_live_...</code>)
      </h2>
      <p class="text-muted mt-0.5 text-xs">
        Scoped API tokens for CLI runners, CI/CD pipelines, and Kiri workers.
      </p>
    </div>

    {#if plainTextToken}
      <VCodeBlock label="New Bearer Token (copy now — shown once)" code={plainTextToken} />
    {/if}

    <form class="flex flex-wrap items-end gap-3" onsubmit={createToken}>
      <div class="w-full flex-1 sm:w-auto sm:min-w-[220px]">
        <VInput
          id="set-tok-name"
          bind:value={newTokenName}
          label="Token Name"
          placeholder="e.g. Kiri Production Worker"
        />
      </div>
      <div class="flex flex-wrap items-center gap-2">
        {#each availableScopes as sc (sc)}
          <button
            type="button"
            class="vexa-btn-press cursor-pointer rounded-md border px-2.5 py-1.5 font-mono text-[11px] {selectedScopes.includes(
              sc
            )
              ? 'border-primary bg-primary-soft text-primary'
              : 'border-border text-muted'}"
            onclick={() => toggleScope(sc)}
          >
            {sc}
          </button>
        {/each}
      </div>
      <VButton type="submit" variant="primary" size="md">Generate Token</VButton>
    </form>

    <div class="border-border divide-y rounded-lg border">
      {#each apiTokens as tok (tok.id)}
        <div class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
          <div class="space-y-1">
            <div class="flex items-center gap-2">
              <span class="font-semibold">{tok.name}</span>
              <code class="bg-subtle text-secondary rounded px-1.5 py-0.5 font-mono text-[11px]">
                {tok.prefix}
              </code>
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              {#each tok.scopes as s (s)}
                <VBadge variant="neutral">{s}</VBadge>
              {/each}
              <span class="text-muted text-[11px]">· Last used {tok.lastUsedAt}</span>
            </div>
          </div>
          <VButton variant="danger" size="xs" onclick={() => revokeToken(tok.id)}>
            <Trash2 size={12} /> Revoke
          </VButton>
        </div>
      {/each}
    </div>
  </div>

  <div class="vexa-card space-y-4 p-6">
    <div class="flex items-center gap-2">
      <Webhook class="text-primary" size={17} />
      <div>
        <h2 class="text-sm font-semibold">
          Outbound Webhook Endpoints (<code class="font-mono">HMAC-SHA256</code>)
        </h2>
        <p class="text-muted text-xs">
          Every delivery includes <code class="font-mono">X-Vexa-Signature</code> &amp;
          <code class="font-mono">X-Vexa-Timestamp</code> replay protection.
        </p>
      </div>
    </div>

    <form class="flex flex-wrap items-end gap-3" onsubmit={addWebhook}>
      <div class="w-full flex-1 sm:w-auto sm:min-w-[240px]">
        <VInput
          id="set-wh-url"
          bind:value={newWebhookUrl}
          label="Payload URL"
          placeholder="https://api.example.com/webhooks/vexa"
        />
      </div>
      <div class="flex flex-wrap items-center gap-2">
        {#each availableEvents as ev (ev)}
          <button
            type="button"
            class="vexa-btn-press cursor-pointer rounded-md border px-2.5 py-1.5 font-mono text-[11px] {webhookEvents.includes(
              ev
            )
              ? 'border-primary bg-primary-soft text-primary'
              : 'border-border text-muted'}"
            onclick={() => toggleEvent(ev)}
          >
            {ev}
          </button>
        {/each}
      </div>
      <VButton type="submit" variant="primary" size="md">Add Endpoint</VButton>
    </form>

    <div class="border-border divide-y rounded-lg border">
      {#each webhooks as wh (wh.id)}
        <div class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
          <div class="min-w-0 flex-1 space-y-1">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-mono font-semibold break-all">{wh.url}</span>
              <VBadge variant={wh.active ? 'success' : 'neutral'}>
                {wh.active ? 'Active' : 'Paused'}
              </VBadge>
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              {#each wh.events as ev (ev)}
                <VBadge variant="info">{ev}</VBadge>
              {/each}
            </div>
          </div>
          <div class="flex items-center gap-1.5">
            <code class="bg-subtle text-secondary rounded px-2 py-1 font-mono text-[11px]">
              {wh.secretPreview}
            </code>
            <VCopyButton value={wh.secretPreview} size="xs" variant="ghost" />
          </div>
        </div>
      {/each}
    </div>
  </div>
</div>
