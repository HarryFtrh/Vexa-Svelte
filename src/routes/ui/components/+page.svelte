<script lang="ts">
  import { Bell, Shield, User } from '@lucide/svelte';
  import { dialog } from '#lib/stores/dialog.svelte';
  import ErpToolkitShowcase from './ErpToolkitShowcase.svelte';
  import UiOverlaysTab from './UiOverlaysTab.svelte';
  import UiDataMediaTab from './UiDataMediaTab.svelte';
  import {
    VAvatar,
    VBadge,
    VButton,
    VCard,
    VCheckbox,
    VCopyButton,
    VDatePicker,
    VDrawer,
    VFileUpload,
    VInput,
    VModal,
    VMultiSelect,
    VNumberInput,
    VPageHeader,
    VProgress,
    VRadioGroup,
    VRichEditor,
    VSegmented,
    VSelect,
    VSkeleton,
    VSlider,
    VSwitch,
    VTabs,
    VTextarea
  } from '#lib/components/ui';

  let activeTab = $state('primitives');
  const tabItems = [
    { value: 'primitives', label: 'Primitives', badge: 14 },
    { value: 'inputs', label: 'Inputs & Forms', badge: 12 },
    { value: 'overlays', label: 'Overlays & Feedback', badge: 11 },
    { value: 'data', label: 'Data & Media', badge: 11 }
  ];

  let modalOpen = $state(false);
  let drawerOpen = $state(false);
  let demoDate = $state('2026-11-29');
  let demoText = $state('Harry');
  let demoBio = $state('Clean modular architecture across Vue 3 and Svelte 5.');
  let demoRegion = $state('ap-southeast-3');
  let demoSegment = $state('Monthly');
  let demoChecked = $state(true);
  let demoSwitch = $state(true);
  let demoMulti = $state<string[]>(['users:read', 'invoices:read']);
  let demoRadio = $state('pro');
  let demoSlider = $state(35);
  let demoNumber = $state(120);
  let demoMarkdown = $state(
    '## Release Notes\n- Split **65 UI components** into 5 layers\n- Pinned all deps'
  );
  let demoTabPill = $state('profile');
  let demoTabGrow = $state('overview');
  let demoTabVert = $state('general');
  const demoIconTabs = [
    { value: 'profile', label: 'Profile', icon: User },
    { value: 'security', label: 'Security', icon: Shield, badge: 2 },
    { value: 'alerts', label: 'Alerts', icon: Bell }
  ];
  const demoGrowTabs = [
    { value: 'overview', label: 'Overview' },
    { value: 'activity', label: 'Activity', badge: 8 },
    { value: 'settings', label: 'Settings' }
  ];
  const demoVertTabs = [
    { value: 'general', label: 'General', icon: User },
    { value: 'permissions', label: 'Permissions', icon: Shield, badge: 4 },
    { value: 'notifications', label: 'Notifications', icon: Bell }
  ];
</script>

<div class="vexa-page-enter space-y-5">
  <VPageHeader
    title="UI Kit & Components"
    subtitle="65 components organized into primitives, navigation, overlays, widgets, and shells."
  >
    {#snippet actions()}
      <VBadge variant="primary">65 Components</VBadge>
      <VButton variant="secondary" size="sm" onclick={() => (drawerOpen = true)}>Drawer</VButton>
      <VButton size="sm" onclick={() => (modalOpen = true)}>Modal</VButton>
    {/snippet}
  </VPageHeader>

  <VTabs bind:value={activeTab} items={tabItems} variant="underline" />

  {#if activeTab === 'primitives'}
    <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <VCard title="Buttons, Badges & Avatars" subtitle="components/ui/primitives">
        <div class="space-y-4">
          <div class="flex flex-wrap items-center gap-2">
            <VButton variant="primary">Primary</VButton>
            <VButton variant="secondary">Secondary</VButton>
            <VButton variant="ghost">Ghost</VButton>
            <VButton variant="danger">Danger</VButton>
            <VButton size="xs">XS</VButton>
            <VButton loading>Saving</VButton>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <VBadge variant="primary" dot>Primary</VBadge>
            <VBadge variant="success" dot>Active</VBadge>
            <VBadge variant="warning" dot>Pending</VBadge>
            <VBadge variant="danger" dot>Failed</VBadge>
            <VBadge variant="neutral">Neutral</VBadge>
            <VCopyButton value="npm run build" label="Copy cmd" />
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <VAvatar initials="HA" color="var(--primary)" size="sm" />
            <VAvatar initials="VR" color="var(--success)" size="md" />
            <VAvatar initials="SV" color="var(--warning)" size="lg" />
            <VSegmented bind:value={demoSegment} options={['Monthly', 'Annual']} />
          </div>
        </div>
      </VCard>

      <VCard title="VProgress & VSkeleton" subtitle="Linear, indeterminate, multi-segment, and circular ring">
        <div class="space-y-3.5">
          <VProgress value={78} label="Storage Quota" showValue />
          <VProgress value={92} label="API Throughput" tone="warning" showValue size="md" />
          <VProgress label="Syncing workspace..." indeterminate tone="info" />
          <VProgress
            label="Disk Breakdown"
            size="md"
            segments={[
              { value: 42, tone: 'primary', label: 'Media' },
              { value: 26, tone: 'success', label: 'Docs' },
              { value: 14, tone: 'warning', label: 'Backups' }
            ]}
          />
          <div class="flex flex-wrap items-center gap-5 pt-1">
            <VProgress variant="circular" value={84} label="CPU" showValue />
            <VProgress variant="circular" value={62} tone="success" label="Memory" showValue />
            <VProgress variant="circular" indeterminate tone="info" label="Sync" ringSize={56} />
          </div>
          <div class="space-y-1.5 pt-1">
            <VSkeleton variant="rect" height="12px" width="60%" />
            <VSkeleton variant="rect" height="12px" width="85%" />
          </div>
        </div>
      </VCard>

      <VCard
        class="lg:col-span-2"
        title="VTabs — Sliding Indicator, Icons, Grow & Vertical"
        subtitle="Vuetify-style GPU sliding indicator with WAI-ARIA keyboard navigation"
      >
        <div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div class="space-y-2">
            <p class="text-muted text-[11px] font-semibold tracking-wider uppercase">Pill + Icons + Badge</p>
            <VTabs bind:value={demoTabPill} items={demoIconTabs} variant="pill" />
          </div>
          <div class="space-y-2">
            <p class="text-muted text-[11px] font-semibold tracking-wider uppercase">Underline + Grow</p>
            <VTabs bind:value={demoTabGrow} items={demoGrowTabs} variant="underline" grow />
          </div>
          <div class="space-y-2">
            <p class="text-muted text-[11px] font-semibold tracking-wider uppercase">Vertical Orientation</p>
            <VTabs bind:value={demoTabVert} items={demoVertTabs} variant="underline" orientation="vertical" />
          </div>
        </div>
      </VCard>
    </div>
  {:else if activeTab === 'inputs'}
    <div class="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <VCard
        title="Text, Select & Toggles"
        subtitle="Controlled inputs with consistent border and focus ring"
      >
        <div class="space-y-4">
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <VInput bind:value={demoText} label="Workspace Owner" />
            <VSelect
              bind:value={demoRegion}
              label="Region"
              searchable
              options={[
                { value: 'ap-southeast-3', label: 'Jakarta (ap-southeast-3)' },
                { value: 'ap-southeast-1', label: 'Singapore (ap-southeast-1)' },
                { value: 'us-east-1', label: 'Virginia (us-east-1)' }
              ]}
            />
          </div>
          <VMultiSelect
            bind:value={demoMulti}
            label="Permission Scopes"
            options={['users:read', 'users:write', 'invoices:read', 'webhooks:manage']}
          />
          <VRadioGroup
            bind:value={demoRadio}
            label="Plan Tier"
            options={[
              { value: 'starter', label: 'Starter', description: 'Up to 5 seats' },
              { value: 'pro', label: 'Enterprise', description: 'Unlimited tenants', badge: 'Popular' }
            ]}
          />
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <VSlider bind:value={demoSlider} label="Seats" min={5} max={100} step={5} suffix=" seats" />
            <VNumberInput
              bind:value={demoNumber}
              label="Unit Price"
              prefix="$"
              min={10}
              max={1000}
              step={10}
            />
          </div>
          <div class="flex flex-wrap items-center gap-5 pt-1">
            <VCheckbox bind:checked={demoChecked} label="Require 2FA" />
            <VSwitch bind:checked={demoSwitch} label="Auto-renew" />
          </div>
          <VTextarea bind:value={demoBio} label="Notes" rows={2} />
        </div>
      </VCard>

      <div class="space-y-4">
        <VCard title="DatePicker & FileUpload" subtitle="Calendar popover & drag-and-drop uploader">
          <div class="space-y-4">
            <VDatePicker bind:value={demoDate} />
            <VFileUpload accept=".png,.jpg,.pdf,.csv" multiple />
          </div>
        </VCard>
        <VCard title="VRichEditor" subtitle="Safe Markdown editor with live token preview">
          <VRichEditor bind:value={demoMarkdown} label="Release Notes" rows={5} />
        </VCard>
      </div>
    </div>
  {:else if activeTab === 'overlays'}
    <UiOverlaysTab />
  {:else}
    <UiDataMediaTab />
  {/if}

  <VModal bind:open={modalOpen} title="Reusable Modal" description="Escape & backdrop dismissal.">
    <p class="text-secondary text-xs leading-relaxed">
      Centered dialog supporting `sm`, `md`, and `lg` sizes with full Vue 3 & Svelte 5 parity.
    </p>
    {#snippet footer()}
      <VButton variant="secondary" size="sm" onclick={() => (modalOpen = false)}>Cancel</VButton>
      <VButton
        size="sm"
        onclick={() => {
          modalOpen = false;
          dialog.alert({
            title: 'Saved',
            description: 'Changes have been saved.',
            tone: 'success',
            timer: 1800
          });
        }}
      >
        Confirm
      </VButton>
    {/snippet}
  </VModal>

  <VDrawer bind:open={drawerOpen} title="Slide-over Drawer" description="Detail panel or quick form.">
    <div class="space-y-3">
      <VInput bind:value={demoText} label="Workspace Owner" />
      <VTextarea bind:value={demoBio} label="Notes" rows={3} />
    </div>
    {#snippet footer()}
      <VButton variant="secondary" size="sm" onclick={() => (drawerOpen = false)}>Close</VButton>
      <VButton
        size="sm"
        onclick={() => {
          drawerOpen = false;
          dialog.alert({
            title: 'Saved',
            description: 'Changes have been saved.',
            tone: 'success',
            timer: 1800
          });
        }}
      >
        Save
      </VButton>
    {/snippet}
  </VDrawer>

  <ErpToolkitShowcase />
</div>
