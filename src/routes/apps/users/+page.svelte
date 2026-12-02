<script lang="ts">
  import type { UserRecord } from '#lib/data';
  import { VexaValidationError } from '#lib/sdk';
  import { vexaClient } from '#lib/sdk/instance';
  import { tenantStore } from '#lib/stores/tenant.svelte';
  import { toast } from '#lib/stores/toast.svelte';
  import {
    VAlert,
    VAvatar,
    VBadge,
    VButton,
    VConfirmDialog,
    VEmptyState,
    VInput,
    VModal,
    VPageHeader,
    VSearchInput,
    VSelect,
    VStatCard
  } from '#lib/components/ui';
  import { Plus, Trash2, Users, UserCheck, UserPlus, Clock, Loader2 } from '@lucide/svelte';

  let users = $state<UserRecord[]>([]);
  let total = $state(0);
  let loading = $state(false);
  let search = $state('');
  let roleFilter = $state('All');
  let statusFilter = $state('All');
  let modalOpen = $state(false);
  let deleteTarget = $state<UserRecord | null>(null);
  let confirmOpen = $state(false);
  let deleting = $state(false);
  let formErrors = $state<Record<string, string[]>>({});
  let formMessage = $state('');

  const roleOptions = ['Admin', 'Editor', 'Author', 'Maintainer', 'Subscriber'];
  const planOptions = ['Enterprise', 'Team', 'Company', 'Basic'];

  let form = $state({
    name: '',
    email: '',
    role: 'Editor' as UserRecord['role'],
    plan: 'Team' as UserRecord['plan'],
    status: 'Active' as UserRecord['status'],
    country: 'Indonesia'
  });

  const loadUsers = async () => {
    loading = true;
    try {
      const res = await vexaClient.users.list({
        search,
        role: roleFilter,
        status: statusFilter,
        per_page: 50
      });
      users = res.data;
      total = res.meta.total;
    } finally {
      loading = false;
    }
  };

  $effect(() => {
    void search;
    void roleFilter;
    void statusFilter;
    void tenantStore.context.tenantId;
    void tenantStore.context.locationId;
    loadUsers();
  });

  const addUser = async (e: Event) => {
    e.preventDefault();
    formErrors = {};
    formMessage = '';
    try {
      const res = await vexaClient.users.create({ ...form });
      form = { name: '', email: '', role: 'Editor', plan: 'Team', status: 'Active', country: 'Indonesia' };
      modalOpen = false;
      await loadUsers();
      toast.success('User created', {
        description: `${res.data.name} added to ${tenantStore.context.tenantName}.`
      });
    } catch (err) {
      if (err instanceof VexaValidationError) {
        formErrors = err.errors;
        formMessage = err.message;
        toast.error(`Validation failed (${err.status})`, { description: err.message });
      } else {
        toast.error('Failed to create user', { description: 'Check your API connection.' });
      }
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    deleting = true;
    const target = deleteTarget;
    try {
      await vexaClient.users.remove(target.id);
      confirmOpen = false;
      deleteTarget = null;
      await loadUsers();
      toast.success('User removed', { description: `${target.name} (${target.email})` });
    } catch {
      toast.error('Failed to remove user');
    } finally {
      deleting = false;
    }
  };
</script>

<div class="vexa-page-enter space-y-6">
  <VPageHeader
    title="Users & Members"
    subtitle="Scoped to {tenantStore.context.tenantName} ({tenantStore.context.locationName})"
  >
    {#snippet actions()}
      <VBadge variant={vexaClient.mode === 'live' ? 'success' : 'neutral'}>
        SDK: {vexaClient.mode === 'live' ? 'Live API' : 'Mock Mode'}
      </VBadge>
    {/snippet}
  </VPageHeader>

  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <VStatCard label="Total Users" value={total} hero>
      {#snippet icon()}<Users size={15} />{/snippet}
    </VStatCard>
    <VStatCard label="Active" value={users.filter((u) => u.status === 'Active').length} tone="success">
      {#snippet icon()}<UserCheck size={15} />{/snippet}
    </VStatCard>
    <VStatCard label="Pending" value={users.filter((u) => u.status === 'Pending').length} tone="warning">
      {#snippet icon()}<Clock size={15} />{/snippet}
    </VStatCard>
    <VStatCard
      label="Enterprise Plans"
      value={users.filter((u) => u.plan === 'Enterprise').length}
      tone="info"
    >
      {#snippet icon()}<UserPlus size={15} />{/snippet}
    </VStatCard>
  </div>

  <div class="vexa-card p-5">
    <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-1 flex-wrap items-center gap-2.5">
        <div class="w-full max-w-xs flex-1 sm:w-auto sm:min-w-[200px]">
          <VSearchInput bind:value={search} placeholder="Search user..." />
        </div>
        <VSelect bind:value={roleFilter} options={[{ value: 'All', label: 'All Roles' }, ...roleOptions]} />
        <VSelect
          bind:value={statusFilter}
          options={[{ value: 'All', label: 'All Status' }, 'Active', 'Pending', 'Inactive']}
        />
        {#if loading}
          <Loader2 size={15} class="animate-spin" style="color: var(--primary)" />
        {/if}
      </div>
      <VButton onclick={() => (modalOpen = true)}>
        <Plus size={14} /> Add User
      </VButton>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full text-left text-xs">
        <thead>
          <tr
            class="border-b text-[10px] tracking-wider uppercase"
            style="border-color: var(--border-color); color: var(--text-muted)"
          >
            <th class="pb-2.5 pl-2">User</th>
            <th class="pb-2.5">Role</th>
            <th class="pb-2.5">Plan</th>
            <th class="pb-2.5">Billing</th>
            <th class="pb-2.5">Status</th>
            <th class="pr-2 pb-2.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y" style="border-color: var(--border-color)">
          {#each users as u (u.id)}
            <tr class="vexa-table-row">
              <td class="py-3 pl-2">
                <div class="flex items-center gap-2.5">
                  <VAvatar initials={u.initials} color={u.avatarBg} />
                  <div>
                    <p class="font-semibold">{u.name}</p>
                    <p class="text-[11px]" style="color: var(--text-muted)">{u.email}</p>
                  </div>
                </div>
              </td>
              <td class="py-3">{u.role}</td>
              <td class="py-3 font-medium">{u.plan}</td>
              <td class="py-3" style="color: var(--text-secondary)">{u.billing}</td>
              <td class="py-3">
                <VBadge
                  variant={u.status === 'Active' ? 'success' : u.status === 'Pending' ? 'warning' : 'neutral'}
                >
                  {u.status}
                </VBadge>
              </td>
              <td class="py-3 pr-2 text-right">
                <button
                  type="button"
                  class="cursor-pointer rounded-md p-1.5 transition hover:opacity-80"
                  style="color: var(--danger)"
                  title="Delete user"
                  onclick={() => {
                    deleteTarget = u;
                    confirmOpen = true;
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </td>
            </tr>
          {:else}
            {#if !loading}
              <tr>
                <td colspan="6">
                  <VEmptyState
                    title="No users found"
                    description="No members match your current search or role/status filters."
                  />
                </td>
              </tr>
            {/if}
          {/each}
        </tbody>
      </table>
    </div>
  </div>

  <VModal
    bind:open={modalOpen}
    title="Add New User"
    description="Validated with Zod schema and HTTP 422 field error mapping."
  >
    <form class="space-y-3.5" onsubmit={addUser}>
      {#if formMessage}
        <VAlert variant="danger" description={formMessage} />
      {/if}
      <VInput
        bind:value={form.name}
        id="add-user-name"
        label="Full Name"
        placeholder="e.g. Reza Mahendra"
        error={formErrors.name}
      />
      <VInput
        bind:value={form.email}
        id="add-user-email"
        label="Email"
        type="email"
        placeholder="reza@company.com"
        error={formErrors.email}
      />
      <div class="grid grid-cols-2 gap-3">
        <VSelect bind:value={form.role} id="add-user-role" label="Role" options={roleOptions} />
        <VSelect bind:value={form.plan} id="add-user-plan" label="Plan" options={planOptions} />
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <VButton variant="secondary" onclick={() => (modalOpen = false)}>Cancel</VButton>
        <VButton type="submit">Create User</VButton>
      </div>
    </form>
  </VModal>

  <VConfirmDialog
    bind:open={confirmOpen}
    title="Remove User"
    description={deleteTarget
      ? `Remove ${deleteTarget.name} (${deleteTarget.email}) from ${tenantStore.context.tenantName}?`
      : ''}
    confirmText="Remove User"
    loading={deleting}
    onConfirm={confirmDelete}
  />
</div>
