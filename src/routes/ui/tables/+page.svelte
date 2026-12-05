<script lang="ts">
  import { INITIAL_USERS, type UserRecord } from '#lib/data';
  import { exportToCsv, exportToExcel, type ExportColumn } from '#lib/sdk';
  import { formatDate } from '#lib/utils/validation';
  import { toast } from '#lib/stores/toast.svelte';
  import { VAvatar, VBadge, VButton, VDataTable, VPageHeader, VSegmented, VSelect } from '#lib/components/ui';
  import MemberInspectDrawer from '#lib/components/tables/MemberInspectDrawer.svelte';
  import VirtualEventFeed from '#lib/components/tables/VirtualEventFeed.svelte';
  import {
    Calendar,
    Check,
    CheckCircle2,
    CheckSquare,
    Copy,
    Crown,
    Download,
    Eye,
    Feather,
    FileSpreadsheet,
    Globe,
    Layers,
    PenTool,
    RefreshCw,
    Shield,
    User,
    Users,
    Wrench
  } from '@lucide/svelte';

  type StatusFilter = 'All' | 'Active' | 'Pending' | 'Inactive';
  type RoleFilter = 'All' | UserRecord['role'];
  type RosterRow = UserRecord & Record<string, unknown>;

  let users = $state<RosterRow[]>(INITIAL_USERS.map((u) => ({ ...u })));
  let statusFilter = $state<StatusFilter>('All');
  let roleFilter = $state<RoleFilter>('All');
  const statusFilters: StatusFilter[] = ['All', 'Active', 'Pending', 'Inactive'];
  const roleFilters: RoleFilter[] = ['All', 'Admin', 'Editor', 'Author', 'Maintainer', 'Subscriber'];
  let pageSize = $state(5);
  let striped = $state(false);
  let loading = $state(false);
  let selectedIds = $state<string[]>([]);
  let copiedId = $state<string | null>(null);
  let inspectedUser = $state<RosterRow | null>(null);
  let drawerOpen = $state(false);

  const columns = [
    { key: 'name', label: 'Member', sortable: true },
    { key: 'role', label: 'Role', sortable: true },
    { key: 'plan', label: 'Plan', sortable: true },
    { key: 'country', label: 'Region', sortable: true },
    { key: 'joinedAt', label: 'Joined', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'actions', label: 'Actions', align: 'right' as const }
  ];

  const roleIcon = (role: UserRecord['role']) => {
    if (role === 'Admin') return Shield;
    if (role === 'Editor') return PenTool;
    if (role === 'Author') return Feather;
    if (role === 'Maintainer') return Wrench;
    return User;
  };

  const roleAccentClass = (role: UserRecord['role']) => {
    if (role === 'Admin') return 'text-primary';
    if (role === 'Editor') return 'text-info';
    if (role === 'Author') return 'text-warning';
    if (role === 'Maintainer') return 'text-success';
    return 'text-muted';
  };

  let activeCount = $derived(users.filter((u) => u.status === 'Active').length);
  let activePct = $derived(Math.round((activeCount / Math.max(1, users.length)) * 100));
  let enterpriseCount = $derived(users.filter((u) => u.plan === 'Enterprise').length);

  let filtered = $derived(
    users.filter((u) => {
      const matchStatus = statusFilter === 'All' || u.status === statusFilter;
      const matchRole = roleFilter === 'All' || u.role === roleFilter;
      return matchStatus && matchRole;
    })
  );

  const openInspect = (u: RosterRow) => {
    inspectedUser = u;
    drawerOpen = true;
  };

  const copyEmail = async (u: UserRecord) => {
    try {
      await navigator.clipboard.writeText(u.email);
    } catch {
      // clipboard unavailable
    }
    copiedId = u.id;
    toast.success(`Copied ${u.email}`);
    window.setTimeout(() => {
      if (copiedId === u.id) copiedId = null;
    }, 1500);
  };

  const cycleStatus = (u: RosterRow) => {
    const order: UserRecord['status'][] = ['Active', 'Pending', 'Inactive'];
    const prevStatus = u.status;
    u.status = order[(order.indexOf(u.status) + 1) % order.length];
    toast.info(`${u.name} marked as ${u.status}`, {
      duration: 5000,
      action: {
        label: 'Undo',
        onClick: () => {
          u.status = prevStatus;
          toast.success(`Restored ${u.name} to ${prevStatus}`);
        }
      }
    });
  };

  const setInspectedStatus = (status: UserRecord['status']) => {
    if (!inspectedUser) return;
    inspectedUser.status = status;
    toast.success(`Updated ${inspectedUser.name} to ${status}`);
  };

  const bulkActivate = (clear: () => void) => {
    const set = new Set(selectedIds);
    let count = 0;
    for (const u of users) {
      if (set.has(u.id)) {
        u.status = 'Active';
        count += 1;
      }
    }
    toast.success(`Activated ${count} selected member${count > 1 ? 's' : ''}`);
    clear();
  };

  const exportColumns: ExportColumn<UserRecord>[] = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role' },
    { key: 'plan', label: 'Plan' },
    { key: 'status', label: 'Status' },
    { key: 'country', label: 'Country' },
    { key: 'joinedAt', label: 'Joined' }
  ];

  const exportCsv = (onlySelected = false) => {
    const target = onlySelected ? filtered.filter((u) => selectedIds.includes(u.id)) : filtered;
    exportToCsv(onlySelected ? 'vexa-users-selected.csv' : 'vexa-users.csv', target, exportColumns);
    toast.success(`Exported ${target.length} records to CSV`);
  };

  const exportExcel = (onlySelected = false) => {
    const target = onlySelected ? filtered.filter((u) => selectedIds.includes(u.id)) : filtered;
    exportToExcel(
      onlySelected ? 'vexa-users-selected.xls' : 'vexa-users.xls',
      target,
      'Users',
      exportColumns
    );
    toast.success(`Exported ${target.length} records to Excel`);
  };

  const triggerSkeleton = () => {
    loading = true;
    window.setTimeout(() => (loading = false), 900);
  };
</script>

<div class="vexa-page-enter space-y-6">
  <VPageHeader
    title="Data Tables"
    subtitle="Reusable VDataTable with instant search, 3-state sort, density, column toggles, bulk actions & row inspector."
  >
    {#snippet actions()}
      <VButton variant="secondary" size="sm" onclick={triggerSkeleton}>
        <RefreshCw size={13} class={loading ? 'animate-spin' : ''} /> Skeleton
      </VButton>
      <VButton variant="secondary" size="sm" onclick={() => exportExcel(false)}>
        <FileSpreadsheet size={14} /> Excel
      </VButton>
      <VButton size="sm" onclick={() => exportCsv(false)}>
        <Download size={14} /> Export CSV
      </VButton>
    {/snippet}
  </VPageHeader>

  <div class="vexa-stagger grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
    <div class="vexa-card-interactive flex items-center justify-between p-4">
      <div>
        <p class="text-muted text-[11px] font-medium">Directory Total</p>
        <p class="font-mono-num mt-1 text-xl font-bold tracking-tight">{users.length}</p>
        <p class="text-muted text-2xs mt-0.5">
          {filtered.length} matching filters
        </p>
      </div>
      <div class="bg-primary-soft text-primary flex h-10 w-10 items-center justify-center rounded-xl">
        <Users size={18} />
      </div>
    </div>

    <div class="vexa-card-interactive flex items-center justify-between p-4">
      <div>
        <p class="text-muted text-[11px] font-medium">Active Rate</p>
        <p class="font-mono-num mt-1 text-xl font-bold tracking-tight">{activePct}%</p>
        <p class="text-muted text-2xs mt-0.5">{activeCount} active accounts</p>
      </div>
      <div class="bg-success-soft text-success flex h-10 w-10 items-center justify-center rounded-xl">
        <CheckCircle2 size={18} />
      </div>
    </div>

    <div class="vexa-card-interactive flex items-center justify-between p-4">
      <div>
        <p class="text-muted text-[11px] font-medium">Enterprise Tier</p>
        <p class="font-mono-num mt-1 text-xl font-bold tracking-tight">{enterpriseCount}</p>
        <p class="text-muted text-2xs mt-0.5">Priority SLA seats</p>
      </div>
      <div class="bg-warning-soft text-warning flex h-10 w-10 items-center justify-center rounded-xl">
        <Crown size={18} />
      </div>
    </div>

    <div class="vexa-card-interactive flex items-center justify-between p-4">
      <div>
        <p class="text-muted text-[11px] font-medium">Bulk Selection</p>
        <p class="font-mono-num mt-1 text-xl font-bold tracking-tight">{selectedIds.length}</p>
        <p class="text-muted text-2xs mt-0.5">
          {selectedIds.length > 0 ? 'Ready for bulk action' : 'Select rows to act'}
        </p>
      </div>
      <div class="bg-info-soft text-info flex h-10 w-10 items-center justify-center rounded-xl">
        <CheckSquare size={18} />
      </div>
    </div>
  </div>

  <VDataTable
    bind:selectedKeys={selectedIds}
    {columns}
    rows={filtered}
    {loading}
    {pageSize}
    {striped}
    searchable
    searchPlaceholder="Search name, email, role, region..."
    densityToggle
    columnToggle
    savedViews
    exportable
    exportFilename="workspace-members"
    storageKey="workspace-members"
    selectable
    clickableRows
    onrowclick={openInspect}
  >
    {#snippet toolbar()}
      <div class="max-w-full overflow-x-auto">
        <VSegmented bind:value={statusFilter} options={statusFilters} />
      </div>
      <div class="w-36 shrink-0">
        <VSelect
          value={roleFilter}
          options={roleFilters.map((r) => ({ value: r, label: r === 'All' ? 'All Roles' : r }))}
          placeholder="All Roles"
          onchange={(val) => (roleFilter = val as RoleFilter)}
        />
      </div>
      <button
        type="button"
        class="vexa-btn-press inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-medium whitespace-nowrap {striped
          ? 'border-primary bg-primary-soft text-primary'
          : 'border-border bg-card text-secondary'}"
        onclick={() => (striped = !striped)}
      >
        <Layers size={12} /> Zebra
      </button>
      <div class="w-36 shrink-0">
        <VSelect
          value={pageSize}
          options={[
            { value: 5, label: '5 / page' },
            { value: 8, label: '8 / page' },
            { value: 12, label: '12 / page' }
          ]}
          onchange={(val) => (pageSize = Number(val))}
        />
      </div>
    {/snippet}

    {#snippet bulkActions({ clear })}
      <VButton size="xs" class="whitespace-nowrap" onclick={() => bulkActivate(clear)}>
        <CheckCircle2 size={12} /> Mark Active
      </VButton>
      <VButton variant="secondary" size="xs" class="whitespace-nowrap" onclick={() => exportCsv(true)}>
        <Download size={12} /> CSV
      </VButton>
      <VButton variant="secondary" size="xs" class="whitespace-nowrap" onclick={() => exportExcel(true)}>
        <FileSpreadsheet size={12} /> Excel
      </VButton>
    {/snippet}

    {#snippet cell({ row, column })}
      {#if column.key === 'name'}
        <div class="flex items-center gap-2.5">
          <VAvatar initials={row.initials} color={row.avatarBg} />
          <div class="min-w-0">
            <p class="truncate font-semibold tracking-tight">{row.name}</p>
            <p class="text-muted truncate text-[11px]">{row.email}</p>
          </div>
        </div>
      {:else if column.key === 'role'}
        {@const RoleIcon = roleIcon(row.role)}
        <span
          class="border-border bg-subtle inline-flex items-center gap-1.5 rounded-lg border px-2 py-0.5 text-[11px] font-medium"
        >
          <RoleIcon size={12} class={roleAccentClass(row.role)} />
          {row.role}
        </span>
      {:else if column.key === 'plan'}
        {#if row.plan === 'Enterprise'}
          <span
            class="bg-warning-soft text-warning border-warning/35 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold"
          >
            <Crown size={11} /> Enterprise
          </span>
        {:else}
          <span class="text-secondary font-medium">{row.plan}</span>
        {/if}
      {:else if column.key === 'country'}
        <span class="text-secondary inline-flex items-center gap-1.5">
          <Globe class="text-muted" size={12} />
          {row.country}
        </span>
      {:else if column.key === 'joinedAt'}
        <span class="font-mono-num text-muted inline-flex items-center gap-1.5 text-[11px]">
          <Calendar size={12} />
          {formatDate(row.joinedAt)}
        </span>
      {:else if column.key === 'status'}
        <button
          type="button"
          title="Click to cycle status"
          class="cursor-pointer transition hover:opacity-80"
          onclick={(e) => {
            e.stopPropagation();
            cycleStatus(row);
          }}
        >
          <VBadge
            variant={row.status === 'Active' ? 'success' : row.status === 'Pending' ? 'warning' : 'neutral'}
            dot
          >
            {row.status}
          </VBadge>
        </button>
      {:else if column.key === 'actions'}
        <div
          class="vexa-row-actions inline-flex items-center justify-end gap-1"
          role="presentation"
          onclick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            title="Inspect"
            class="border-border bg-card text-secondary flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border"
            onclick={() => openInspect(row)}
          >
            <Eye size={13} />
          </button>
          <button
            type="button"
            title="Copy email"
            class="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border {copiedId ===
            row.id
              ? 'border-success bg-success-soft text-success'
              : 'border-border bg-card text-secondary'}"
            onclick={() => copyEmail(row)}
          >
            {#if copiedId === row.id}
              <Check size={13} />
            {:else}
              <Copy size={13} />
            {/if}
          </button>
          <button
            type="button"
            title="Cycle status"
            class="border-border bg-card text-secondary flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border"
            onclick={() => cycleStatus(row)}
          >
            <RefreshCw size={12} />
          </button>
        </div>
      {/if}
    {/snippet}
  </VDataTable>

  <VirtualEventFeed />

  <MemberInspectDrawer
    bind:open={drawerOpen}
    user={inspectedUser}
    onSetStatus={setInspectedStatus}
    onCopyEmail={copyEmail}
  />
</div>
