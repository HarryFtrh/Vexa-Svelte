<script lang="ts">
  import { page } from '$app/state';
  import AppearanceStudio from '#lib/components/layout/AppearanceStudio.svelte';
  import SettingsSecurityTab from './SettingsSecurityTab.svelte';
  import SettingsApiKeysTab from './SettingsApiKeysTab.svelte';
  import { dialog } from '#lib/stores/dialog.svelte';
  import { VButton, VInput, VPageHeader, VStatusBar, VSwitch, VTabs } from '#lib/components/ui';

  type SettingsTab = 'account' | 'appearance' | 'security' | 'api-keys' | 'notifications';

  const tabs: Array<{ value: SettingsTab; label: string }> = [
    { value: 'account', label: 'Account' },
    { value: 'appearance', label: 'Appearance & Theme' },
    { value: 'security', label: 'Security & 2FA' },
    { value: 'api-keys', label: 'API Keys & Webhooks' },
    { value: 'notifications', label: 'Notifications' }
  ];

  const resolveTab = (raw: string | null): SettingsTab =>
    raw && tabs.some((t) => t.value === raw) ? (raw as SettingsTab) : 'account';

  let tab = $state<SettingsTab>(resolveTab(page.url.searchParams.get('tab')));
  $effect(() => {
    const q = page.url.searchParams.get('tab');
    if (q) tab = resolveTab(q);
  });

  let profile = $state({
    firstName: 'Harry',
    lastName: 'Prasetyo',
    email: 'harry@vexa.dev',
    org: 'Vexa Enterprise HQ'
  });
  let notif = $state({ invoices: true, digest: true, alerts: true });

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
      dialog.alert({
        title: 'Changes Saved',
        description: 'Your account profile has been updated.',
        tone: 'success',
        timer: 1800
      });
      setTimeout(() => {
        saveBtnState = 'idle';
      }, 1800);
    }, 450);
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
    <SettingsSecurityTab />
  {:else if tab === 'api-keys'}
    <SettingsApiKeysTab />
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
