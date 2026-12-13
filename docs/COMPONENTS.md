# Vexa Svelte — Component Cheat Sheet

Quick copy-paste recipes for the most commonly used components among the **65 UI components** in `src/lib/components/ui/`.

All components are built natively with **Svelte 5 Runes** (`$state`, `$derived`, `$props`, Snippets) and exported from `#lib/components/ui`.

---

## 1. SweetAlert-Style Dialogs (`dialog.*`)

Zero-dependency, focus-trapped, centered modal alerts, confirmations, prompts, and typed guards. `<VDialogHost />` is already mounted in `src/routes/+layout.svelte`.

```ts
import { dialog } from '#lib/stores/dialog.svelte';

// Success / Warning / Error / Auto-close timer
await dialog.success('Deployment Complete', 'All services are live and healthy.');
await dialog.warning('Storage at 90%', 'Archive old assets or upgrade your plan.');
await dialog.error('Request Failed', 'Upstream gateway timed out.');
await dialog.alert({
  title: 'Synced',
  description: 'Closes automatically in 2.5s.',
  tone: 'success',
  timer: 2500
});

// Destructive confirmation
const ok = await dialog.confirm({
  title: 'Delete Record?',
  description: 'This action cannot be undone.',
  tone: 'danger',
  confirmText: 'Delete'
});
if (ok) {
  // proceed
}

// Typed confirmation guard (high-risk actions)
const confirmed = await dialog.confirm({
  title: 'Revoke Production API Key?',
  tone: 'danger',
  requireText: 'REVOKE',
  confirmText: 'Revoke Key'
});

// Input prompt
const name = await dialog.prompt({
  title: 'Rename Workspace',
  defaultValue: 'Acme HQ',
  confirmText: 'Save'
});
```

---

## 2. Inline Feedback (`VButton` State, `VStatusBar`, `VAlert`, `toast`)

```svelte
<script lang="ts">
  import { VAlert, VButton, VStatusBar } from '#lib/components/ui';
  import { toast } from '#lib/stores/toast.svelte';

  let btnState = $state<'idle' | 'loading' | 'success' | 'error'>('idle');
  let syncStatus = $state<'idle' | 'saving' | 'saved' | 'error' | 'offline'>('saved');

  const save = async () => {
    btnState = 'loading';
    syncStatus = 'saving';
    await new Promise((r) => setTimeout(r, 500));
    btnState = 'success';
    syncStatus = 'saved';
    setTimeout(() => (btnState = 'idle'), 1800);
  };
</script>

<!-- 1. Inline button feedback (zero toast needed) -->
<VButton
  state={btnState}
  stateLabel={btnState === 'loading' ? 'Saving...' : btnState === 'success' ? 'Saved' : ''}
  onclick={save}
>
  Save Changes
</VButton>

<!-- 2. Inline status strip (Notion / Linear style) -->
<VStatusBar status={syncStatus} timestamp="Just now">
  {#snippet actions()}
    {#if syncStatus === 'error'}
      <VButton variant="danger" size="xs" onclick={save}>Retry</VButton>
    {/if}
  {/snippet}
</VStatusBar>

<!-- 3. Persistent dismissible banner -->
<VAlert variant="warning" title="Trial ending soon" description="Add a card before Friday." dismissible />

<!-- 4. Toast (optional quick notification) -->
<VButton variant="ghost" onclick={() => toast.success('Copied to clipboard')}>Quick Toast</VButton>
```

---

## 3. Forms & Validation (`VInput`, `VSelect`, `VDatePicker` + Zod v4)

```svelte
<script lang="ts">
  import { VButton, VInput, VSelect } from '#lib/components/ui';
  import { z } from 'zod';

  let email = $state('');
  let role = $state('Editor');
  let errors = $state<Record<string, string[]>>({});
  const schema = z.object({
    email: z.string().email('Enter a valid work email'),
    role: z.string().min(1)
  });

  const submit = (e: Event) => {
    e.preventDefault();
    const res = schema.safeParse({ email, role });
    if (!res.success) {
      errors = res.error.flatten().fieldErrors;
      return;
    }
    errors = {};
  };
</script>

<form class="space-y-4" onsubmit={submit}>
  <VInput id="invite-email" bind:value={email} label="Work Email" type="email" error={errors.email?.[0]} />
  <VSelect bind:value={role} label="Role" options={['Admin', 'Editor', 'Viewer']} />
  <VButton type="submit">Invite Member</VButton>
</form>
```

---

## 4. Data Table (`VDataTable` — TanStack Table v9)

Supports sorting, search, density switcher, column visibility, saved views, custom CSV/Excel export builder, row selection, and bulk actions.

```svelte
<script lang="ts">
  import { VBadge, VButton, VDataTable } from '#lib/components/ui';

  let selected = $state<string[]>([]);
  let rows = $state([
    { id: '1', name: 'Alya Rahman', role: 'Admin', status: 'Active' },
    { id: '2', name: 'Budi Santoso', role: 'Editor', status: 'Pending' }
  ]);
  const columns = [
    { key: 'name', label: 'Member', sortable: true },
    { key: 'role', label: 'Role', sortable: true },
    { key: 'status', label: 'Status' }
  ];
</script>

<VDataTable bind:selected {rows} {columns} selectable searchable exportable savedViews>
  {#snippet cell({ key, row })}
    {#if key === 'status'}
      <VBadge variant={row.status === 'Active' ? 'success' : 'warning'}>{row.status}</VBadge>
    {:else}
      {row[key]}
    {/if}
  {/snippet}
  {#snippet bulkActions({ clear })}
    <VButton size="xs" onclick={clear}>Approve Selected</VButton>
  {/snippet}
</VDataTable>
```

---

## 5. Modals & Drawers (`VModal`, `VDrawer`)

```svelte
<VModal bind:open title="Create Project" description="Set up a new workspace." size="md">
  <VInput id="proj-name" bind:value={projectName} label="Project Name" />
  {#snippet footer()}
    <VButton variant="secondary" onclick={() => (open = false)}>Cancel</VButton>
    <VButton onclick={createProject}>Create</VButton>
  {/snippet}
</VModal>

<VDrawer bind:open={drawerOpen} title="Inspect Member" subtitle="Role & audit activity">
  <!-- drawer body -->
</VDrawer>
```

---

## 6. Vuetify-Style Tabs (`VTabs`)

Supports smooth GPU-animated sliding indicators (`variant="pill"` or `variant="underline"`), optional `icon`, `grow` full-width layout, `orientation="vertical"`, and WAI-ARIA keyboard navigation (`ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown`/`Home`/`End`).

```svelte
<script lang="ts">
  import { Bell, Shield, User } from '@lucide/svelte';
  import { VTabs } from '#lib/components/ui';

  let tab = $state('profile');
  const items = [
    { value: 'profile', label: 'Profile', icon: User },
    { value: 'security', label: 'Security', icon: Shield, badge: 2 },
    { value: 'alerts', label: 'Alerts', icon: Bell }
  ];
</script>

<VTabs bind:value={tab} {items} variant="pill" />
<VTabs bind:value={tab} {items} variant="underline" grow />
<VTabs bind:value={tab} {items} variant="underline" orientation="vertical" />
```

---

## 7. RBAC / ABAC Permissions (`@casl/ability` 7)

```svelte
<script lang="ts">
  import { abilityStore } from '#lib/stores/ability.svelte';
  // Supports both CASL syntax abilityStore.can('delete', 'users') and RBAC syntax abilityStore.can('users:delete')
</script>

{#if abilityStore.can('create', 'invoices')}
  <VButton>New Invoice</VButton>
{/if}
```

---

## Component Layers Overview

| Layer          | Directory                           | Examples                                                                                                                                                                         |
| :------------- | :---------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Primitives** | `src/lib/components/ui/primitives/` | `VButton`, `VInput`, `VBadge`, `VCard`, `VCheckbox`, `VSwitch`, `VProgress`, `VCurrencyInput`, `VOtpInput`, `VCopyButton`                                                        |
| **Navigation** | `src/lib/components/ui/navigation/` | `VPageHeader`, `VBreadcrumb`, `VTabs`, `VSegmented`, `VPagination`, `VStepper`, `VDocStatusBar`, `VStickyActionBar`                                                              |
| **Overlays**   | `src/lib/components/ui/overlays/`   | `VDialogHost`, `VConfirmDialog`, `VModal`, `VDrawer`, `VPopover`, `VDropdown`, `VTooltip`, `VAlert`, `VStatusBar`, `VToaster`                                                    |
| **Widgets**    | `src/lib/components/ui/widgets/`    | `VDataTable`, `VSelect`, `VMultiSelect`, `VDatePicker`, `VDateRangePicker`, `VEChart`, `VRichEditor`, `VLineItemsGrid`, `VPdfViewer`, `VBarcode`, `VDataMatrix`, `VSignaturePad` |
| **Shells**     | `src/lib/components/ui/shells/`     | `VAuthShell`, `VErrorPage`                                                                                                                                                       |
