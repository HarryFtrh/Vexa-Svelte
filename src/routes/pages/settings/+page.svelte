<script lang="ts">
  import { page } from '$app/state';
  import type { ApiTokenItem, WebhookEndpointItem } from '#lib/data';
  import { VexaValidationError } from '#lib/sdk';
  import { vexaClient } from '#lib/sdk/instance';
  import { toast } from '#lib/stores/toast.svelte';
  import { dialog } from '#lib/stores/dialog.svelte';
  import AppearanceStudio from '#lib/components/layout/AppearanceStudio.svelte';
  import {
    VBadge,
    VButton,
    VCodeBlock,
    VCopyButton,
    VInput,
    VPageHeader,
    VStatusBar,
    VSwitch,
    VTabs
  } from '#lib/components/ui';
  import { KeyRound, ShieldCheck, Fingerprint, Webhook, Trash2, Plus } from '@lucide/svelte';

  type SettingsTab = 'account' | 'appearance' | 'security' | 'api-keys' | 'notifications';

  const tabs: Array<{ value: SettingsTab; label: string }> = [
    { value: 'account', label: 'Account' },
    { value: 'appearance', label: 'Appearance & Theme' },
    { value: 'security', label: 'Security & 2FA' },
    { value: 'api-keys', label: 'API Keys & Webhooks' },
    { value: 'notifications', label: 'Notifications' }
  ];

  let tab = $state<SettingsTab>('account');

  $effect(() => {
    if (page.url.searchParams.get('tab') === 'appearance') {
      tab = 'appearance';
    }
  });
  let profile = $state({
    firstName: 'Harry',
    lastName: 'Admin',
    email: 'harry@vexa.dev',
    org: 'Vexa Digital Corp'
  });

  let totpEnabled = $state(true);
  const totpSecret = 'JBSWY3DPEHPK3PXP';
  let currentPassword = $state('');
  let newPassword = $state('');
  let notif = $state({ invoices: true, digest: true, alerts: true });
  let passkeys = $state([
    { id: 'pk-1', name: 'Windows Hello · DESKTOP-J1VCHR1', addedAt: '2026-10-12' },
    { id: 'pk-2', name: 'YubiKey 5C NFC Hardware Key', addedAt: '2026-11-01' }
  ]);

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

  let saveBtnState = $state<'idle' | 'loading' | 'success' | 'error'>('idle');
  let saveStatus = $state<'idle' | 'saving' | 'saved' | 'error' | 'offline'>('saved');
  let lastSavedAt = $state('Just now');

  const save = (e: Event) => {
    e.preventDefault();
    saveBtnState = 'loading';
    saveStatus = 'saving';
    lastSavedAt = '';
    setTimeout(() => {
      saveBtnState = 'success';
      saveStatus = 'saved';
      lastSavedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setTimeout(() => {
        saveBtnState = 'idle';
      }, 1800);
    }, 450);
  };

  const toggleTotp = async () => {
    if (totpEnabled) {
      const ok = await dialog.confirm({
        title: 'Disable Two-Factor Authentication?',
        description: 'Your account will no longer require a TOTP verification code on sign-in.',
        tone: 'warning',
        confirmText: 'Disable 2FA'
      });
      if (!ok) return;
    }
    totpEnabled = !totpEnabled;
    toast.success(totpEnabled ? 'TOTP 2FA enabled' : 'TOTP 2FA disabled', {
      description: 'Updated TOTP Authenticator configuration.'
    });
  };

  const registerPasskey = () => {
    const item = {
      id: `pk-${Date.now()}`,
      name: `Passkey Credential #${passkeys.length + 1}`,
      addedAt: new Date().toISOString().slice(0, 10)
    };
    passkeys = [item, ...passkeys];
    toast.success('Passkey registered', {
      description: `${item.name} registered via WebAuthn Passkey.`
    });
  };

  const toggleScope = (scope: string) => {
    if (selectedScopes.includes(scope)) {
      selectedScopes = selectedScopes.filter((s) => s !== scope);
    } else {
      selectedScopes = [...selectedScopes, scope];
    }
  };

  const toggleEvent = (ev: string) => {
    if (webhookEvents.includes(ev)) {
      webhookEvents = webhookEvents.filter((e) => e !== ev);
    } else {
      webhookEvents = [...webhookEvents, ev];
    }
  };

  const createToken = async (e: Event) => {
    e.preventDefault();
    try {
      const res = await vexaClient.tokens.create(newTokenName, selectedScopes);
      plainTextToken = res.data.plainTextToken;
      newTokenName = '';
      await loadDeveloperSettings();
      toast.success('Bearer API token generated', {
        description: 'Copy your secret token now — it will not be shown again.'
      });
    } catch (err) {
      toast.error('Failed to create API token', {
        description: err instanceof VexaValidationError ? err.message : undefined
      });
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
    toast.success('API token revoked');
  };

  const addWebhook = async (e: Event) => {
    e.preventDefault();
    try {
      await vexaClient.tokens.createWebhook(newWebhookUrl, webhookEvents);
      newWebhookUrl = '';
      await loadDeveloperSettings();
      toast.success('Webhook endpoint registered', {
        description: 'Payloads will be signed with HMAC-SHA256 (`X-Vexa-Signature`).'
      });
    } catch (err) {
      toast.error('Invalid webhook URL', {
        description: err instanceof VexaValidationError ? err.message : undefined
      });
    }
  };
</script>

<div class="vexa-page-enter space-y-5">
  <VPageHeader
    title="Workspace Settings"
    subtitle="Manage account profile, password, two-factor auth, passkeys, and API tokens."
  />

  <VTabs bind:value={tab} variant="underline" items={tabs} />

  {#if tab === 'appearance'}
    <AppearanceStudio />
  {:else if tab === 'account'}
    <div class="vexa-card p-6">
      <form class="space-y-4" onsubmit={save}>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <VInput id="set-first" bind:value={profile.firstName} label="First Name" />
          <VInput id="set-last" bind:value={profile.lastName} label="Last Name" />
          <VInput id="set-email" bind:value={profile.email} label="Email" type="email" />
          <VInput id="set-org" bind:value={profile.org} label="Organization" />
        </div>
        <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
          <VButton
            type="submit"
            variant="primary"
            size="md"
            state={saveBtnState}
            stateLabel={saveBtnState === 'loading' ? 'Saving...' : saveBtnState === 'success' ? 'Saved' : ''}
          >
            Save Changes
          </VButton>
          <VStatusBar status={saveStatus} timestamp={lastSavedAt} />
        </div>
      </form>
    </div>
  {:else if tab === 'security'}
    <div class="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <div class="vexa-card space-y-4 p-6">
        <div class="flex items-center gap-2">
          <KeyRound class="text-primary" size={17} />
          <h2 class="text-sm font-semibold">Change Password</h2>
        </div>
        <form class="space-y-4" onsubmit={save}>
          <VInput
            id="set-cur-pass"
            bind:value={currentPassword}
            label="Current Password"
            type="password"
            placeholder="••••••••"
          />
          <VInput
            id="set-new-pass"
            bind:value={newPassword}
            label="New Password"
            type="password"
            placeholder="Minimum 8 chars"
          />
          <VButton type="submit" variant="primary" size="md">Update Password</VButton>
        </form>
      </div>

      <div class="space-y-5">
        <div class="vexa-card space-y-3 p-6">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <ShieldCheck class="text-success" size={17} />
              <h2 class="text-sm font-semibold">Two-Factor Authentication (TOTP)</h2>
            </div>
            <VBadge variant={totpEnabled ? 'success' : 'neutral'}>
              {totpEnabled ? 'Enabled' : 'Disabled'}
            </VBadge>
          </div>
          <p class="text-secondary text-xs">
            RFC 6238 Authenticator secret (<code class="font-mono">RFC 6238 TOTP</code>):
          </p>
          <div class="bg-subtle border-border flex items-center justify-between rounded-lg border px-3 py-2">
            <code class="font-mono text-xs font-semibold">{totpSecret}</code>
            <VCopyButton
              value={totpSecret}
              label="Copy Key"
              size="xs"
              variant="ghost"
              oncopied={() => toast.success('TOTP secret copied')}
            />
          </div>
          <div class="flex items-center gap-3 pt-1">
            <VButton variant="secondary" size="sm" onclick={toggleTotp}>
              {totpEnabled ? 'Disable 2FA' : 'Enable 2FA'}
            </VButton>
            <a href="/auth/two-factor" class="text-primary text-xs font-medium"> Test 2FA Challenge → </a>
          </div>
        </div>

        <div class="vexa-card space-y-3 p-6">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <Fingerprint class="text-primary" size={17} />
              <h2 class="text-sm font-semibold">Hardware &amp; Biometric Passkeys</h2>
            </div>
            <VButton variant="secondary" size="xs" onclick={registerPasskey}>
              <Plus size={13} /> Add Passkey
            </VButton>
          </div>
          <div class="border-border divide-y rounded-lg border">
            {#each passkeys as pk (pk.id)}
              <div class="flex items-center justify-between px-3.5 py-2.5 text-xs">
                <span class="font-medium">{pk.name}</span>
                <span class="font-mono-num text-muted">Added {pk.addedAt}</span>
              </div>
            {/each}
          </div>
        </div>
      </div>
    </div>
  {:else if tab === 'api-keys'}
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
              id="tok-name"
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
                  <span class="text-muted text-[11px]">
                    · Last used {tok.lastUsedAt}
                  </span>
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
              id="wh-url"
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
  {:else}
    <div class="vexa-card space-y-3 p-6 text-xs">
      <div class="border-border flex items-center justify-between rounded-lg border p-3.5">
        <span class="font-medium">Email notifications for new invoices</span>
        <VSwitch bind:checked={notif.invoices} ariaLabel="Email notifications for new invoices" />
      </div>
      <div class="border-border flex items-center justify-between rounded-lg border p-3.5">
        <span class="font-medium">Weekly analytics digest</span>
        <VSwitch bind:checked={notif.digest} ariaLabel="Weekly analytics digest" />
      </div>
      <div class="border-border flex items-center justify-between rounded-lg border p-3.5">
        <span class="font-medium">Security alerts &amp; Dead-Letter Queue threshold warnings</span>
        <VSwitch bind:checked={notif.alerts} ariaLabel="Security alerts and DLQ warnings" />
      </div>
    </div>
  {/if}
</div>
