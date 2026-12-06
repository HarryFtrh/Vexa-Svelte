<script lang="ts">
  import { UI_SHOWCASE_META } from '#lib/data';
  import { toast } from '#lib/stores/toast.svelte';
  import { dialog } from '#lib/stores/dialog.svelte';
  import {
    VAlert,
    VButton,
    VCard,
    VConfirmDialog,
    VDescriptionList,
    VDropdown,
    VPopover,
    VStatusBar,
    VTooltip
  } from '#lib/components/ui';
  import { ChevronDown, Sparkles } from '@lucide/svelte';

  let confirmOpen = $state(false);
  const dropdownItems = [
    { label: 'Duplicate Record', onClick: () => toast.info('Duplicated record') },
    { label: 'Export JSON', onClick: () => toast.success('Exported JSON') },
    { label: 'Delete Item', danger: true, divider: true, onClick: () => (confirmOpen = true) }
  ];

  const runConfirmDialog = async () => {
    const ok = await dialog.confirm({
      title: 'Publish Release v2.4?',
      description: 'This will notify 24 active workspace members immediately.',
      confirmText: 'Publish Now'
    });
    if (ok) toast.success('Release published');
  };

  const runPromptDialog = async () => {
    const name = await dialog.prompt({
      title: 'Create New Workspace',
      description: 'Enter a unique display name for your tenant workspace.',
      placeholder: 'e.g. Acme Studio APAC',
      confirmText: 'Create'
    });
    if (name) toast.success(`Created "${name}"`);
  };

  const runDangerDialog = async () => {
    const ok = await dialog.confirm({
      title: 'Revoke API Key?',
      description: 'Requests using this key will immediately fail.',
      tone: 'danger',
      requireText: 'REVOKE',
      confirmText: 'Revoke Key'
    });
    if (ok) toast.error('API key revoked');
  };

  let saveBtnState = $state<'idle' | 'loading' | 'success' | 'error'>('idle');
  let syncStatus = $state<'idle' | 'saving' | 'saved' | 'error' | 'offline'>('saved');
  let syncTime = $state('Just now');

  const runInlineSave = (shouldFail = false) => {
    saveBtnState = 'loading';
    syncStatus = 'saving';
    syncTime = '';
    setTimeout(() => {
      if (shouldFail) {
        saveBtnState = 'error';
        syncStatus = 'error';
      } else {
        saveBtnState = 'success';
        syncStatus = 'saved';
        syncTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      }
      setTimeout(() => {
        saveBtnState = 'idle';
      }, 1800);
    }, 600);
  };
</script>

<div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
  <VCard
    title="Lightweight SweetAlert Dialogs & Toasts"
    subtitle="Zero-dependency await dialog.*() modals + toast() notifications"
  >
    <div class="space-y-4">
      <div class="flex flex-wrap gap-2">
        <VButton
          variant="secondary"
          size="sm"
          onclick={() => dialog.success('Deployment Complete', 'All services are live and healthy.')}
        >
          Success Dialog
        </VButton>
        <VButton
          variant="secondary"
          size="sm"
          onclick={() => dialog.warning('Storage Quota at 90%', 'Upgrade your plan or archive old assets.')}
        >
          Warning Dialog
        </VButton>
        <VButton
          variant="secondary"
          size="sm"
          onclick={() => dialog.error('Request Failed', 'The upstream gateway timed out after 30s.')}
        >
          Error Dialog
        </VButton>
        <VButton
          variant="secondary"
          size="sm"
          onclick={() =>
            dialog.alert({
              title: 'Synced Successfully',
              description: 'This dialog closes automatically in 2.5s.',
              tone: 'success',
              timer: 2500
            })}
        >
          Auto-Close (2.5s)
        </VButton>
      </div>
      <div class="flex flex-wrap gap-2">
        <VButton size="sm" onclick={runConfirmDialog}>
          <Sparkles size={13} /> Confirm Dialog
        </VButton>
        <VButton variant="secondary" size="sm" onclick={runPromptDialog}>Prompt Dialog</VButton>
        <VButton variant="danger" size="sm" onclick={runDangerDialog}>Typed Guard</VButton>
        <VButton variant="ghost" size="sm" onclick={() => toast.success('Changes saved')}>
          Quick Toast
        </VButton>
      </div>
      <div class="space-y-2.5 pt-1">
        <VAlert variant="info" title="Info Alert" description="Clean restrained inline banner." />
        <VAlert variant="success" title="Saved" description="Configuration synced cleanly." />
      </div>
    </div>
  </VCard>

  <VCard title="Dropdown, Popover, Tooltip & Modals" subtitle="Floating overlays and keyboard hints">
    <div class="space-y-4">
      <div class="flex flex-wrap items-center gap-2.5">
        <VDropdown items={dropdownItems}>
          {#snippet trigger()}
            <VButton variant="secondary" size="sm">Actions <ChevronDown size={13} /></VButton>
          {/snippet}
        </VDropdown>
        <VPopover title="Quick Filter" align="left" width="14rem">
          {#snippet trigger()}
            <VButton variant="secondary" size="sm">Open Popover</VButton>
          {/snippet}
          {#snippet children({ close })}
            <div class="space-y-2 text-xs">
              <p class="text-secondary">Press <kbd class="vexa-kbd">?</kbd> anywhere for shortcuts.</p>
              <VButton size="xs" onclick={close}>Close</VButton>
            </div>
          {/snippet}
        </VPopover>
        <VTooltip text="Appears on top" side="top">
          <VButton variant="secondary" size="sm">Hover Tooltip</VButton>
        </VTooltip>
        <VButton variant="danger" size="sm" onclick={() => (confirmOpen = true)}>Confirm Modal</VButton>
      </div>
      <VDescriptionList items={UI_SHOWCASE_META} columns={2} />
    </div>
  </VCard>

  <VCard
    title="Inline & Non-Toast Feedback"
    subtitle="Button inline states, live save status bar, and dismissible alerts"
    class="lg:col-span-2"
  >
    <div class="space-y-4">
      <div class="flex flex-wrap items-center gap-2">
        <VButton
          size="sm"
          state={saveBtnState}
          stateLabel={saveBtnState === 'loading'
            ? 'Saving...'
            : saveBtnState === 'success'
              ? 'Saved'
              : saveBtnState === 'error'
                ? 'Save Failed'
                : ''}
          onclick={() => runInlineSave(false)}
        >
          Save Changes
        </VButton>
        <VButton variant="secondary" size="sm" onclick={() => runInlineSave(true)}>Simulate Error</VButton>
        <VButton
          variant="ghost"
          size="sm"
          onclick={() => {
            syncStatus = syncStatus === 'offline' ? 'saved' : 'offline';
            syncTime = syncStatus === 'saved' ? 'Just now' : '';
          }}
        >
          Toggle Offline
        </VButton>
      </div>
      <VStatusBar status={syncStatus} timestamp={syncTime}>
        {#snippet actions()}
          {#if syncStatus === 'error'}
            <VButton variant="danger" size="xs" onclick={() => runInlineSave(false)}>Retry</VButton>
          {/if}
        {/snippet}
      </VStatusBar>
      <VAlert
        variant="warning"
        title="Dismissible Inline Banner"
        description="Stays visible until the user explicitly closes it — ideal for form validation or billing warnings."
        dismissible
      />
    </div>
  </VCard>

  <VConfirmDialog
    bind:open={confirmOpen}
    title="Delete Demo Item?"
    description="Reusable confirmation modal for destructive actions."
    confirmText="Delete"
    variant="danger"
    onConfirm={() => {
      confirmOpen = false;
      toast.success('Item deleted');
    }}
  />
</div>
