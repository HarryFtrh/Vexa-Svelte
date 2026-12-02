<script lang="ts">
  import type { UserRecord } from '#lib/data';
  import { VAvatar, VBadge, VButton, VDrawer } from '#lib/components/ui';
  import { Calendar, Crown, Feather, Globe, Mail, PenTool, Shield, User, Wrench } from '@lucide/svelte';

  let {
    open = $bindable(false),
    user,
    onSetStatus,
    onCopyEmail
  }: {
    open: boolean;
    user: UserRecord | null;
    onSetStatus: (status: UserRecord['status']) => void;
    onCopyEmail: (user: UserRecord) => void;
  } = $props();

  const roleIcon = (role: UserRecord['role']) => {
    if (role === 'Admin') return Shield;
    if (role === 'Editor') return PenTool;
    if (role === 'Author') return Feather;
    if (role === 'Maintainer') return Wrench;
    return User;
  };

  const roleAccent = (role: UserRecord['role']) => {
    if (role === 'Admin') return 'var(--primary)';
    if (role === 'Editor') return 'var(--info)';
    if (role === 'Author') return 'var(--warning)';
    if (role === 'Maintainer') return 'var(--success)';
    return 'var(--text-muted)';
  };

  const statusOptions: UserRecord['status'][] = ['Active', 'Pending', 'Inactive'];
</script>

<VDrawer
  bind:open
  title={user?.name ?? 'Member Details'}
  description="Quick-inspect row details and live status controls."
>
  {#if user}
    {@const RoleIcon = roleIcon(user.role)}
    <div class="space-y-5">
      <div
        class="flex items-center gap-3.5 rounded-xl border p-4"
        style="border-color: var(--border-color); background-color: var(--bg-subtle)"
      >
        <VAvatar initials={user.initials} color={user.avatarBg} size="lg" />
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-2">
            <p class="truncate text-sm font-semibold">{user.name}</p>
            <VBadge
              variant={user.status === 'Active'
                ? 'success'
                : user.status === 'Pending'
                  ? 'warning'
                  : 'neutral'}
              dot
            >
              {user.status}
            </VBadge>
          </div>
          <p class="mt-0.5 truncate text-xs" style="color: var(--text-muted)">{user.email}</p>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-3 text-xs">
        <div
          class="rounded-xl border p-3"
          style="border-color: var(--border-color); background-color: var(--bg-card)"
        >
          <p class="text-[10.5px] uppercase" style="color: var(--text-muted)">Role</p>
          <p class="mt-1 flex items-center gap-1.5 font-semibold">
            <RoleIcon size={13} style="color: {roleAccent(user.role)}" />
            {user.role}
          </p>
        </div>
        <div
          class="rounded-xl border p-3"
          style="border-color: var(--border-color); background-color: var(--bg-card)"
        >
          <p class="text-[10.5px] uppercase" style="color: var(--text-muted)">Subscription</p>
          <p class="mt-1 flex items-center gap-1.5 font-semibold">
            {#if user.plan === 'Enterprise'}
              <Crown size={13} style="color: var(--warning)" />
            {/if}
            {user.plan}
          </p>
        </div>
        <div
          class="rounded-xl border p-3"
          style="border-color: var(--border-color); background-color: var(--bg-card)"
        >
          <p class="text-[10.5px] uppercase" style="color: var(--text-muted)">Region</p>
          <p class="mt-1 flex items-center gap-1.5 font-medium">
            <Globe size={13} style="color: var(--text-muted)" />
            {user.country}
          </p>
        </div>
        <div
          class="rounded-xl border p-3"
          style="border-color: var(--border-color); background-color: var(--bg-card)"
        >
          <p class="text-[10.5px] uppercase" style="color: var(--text-muted)">Joined Date</p>
          <p class="font-mono-num mt-1 flex items-center gap-1.5 font-medium">
            <Calendar size={13} style="color: var(--text-muted)" />
            {user.joinedAt}
          </p>
        </div>
      </div>

      <div class="space-y-2">
        <p class="text-[11px] font-semibold uppercase" style="color: var(--text-muted)">
          Quick Status Override
        </p>
        <div class="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {#each statusOptions as st (st)}
            <button
              type="button"
              class="vexa-btn-press cursor-pointer rounded-lg border px-2.5 py-2 text-xs font-medium transition"
              style={user.status === st
                ? 'border-color: var(--primary); background-color: var(--primary-soft); color: var(--primary);'
                : 'border-color: var(--border-color); background-color: var(--bg-card); color: var(--text-secondary);'}
              onclick={() => onSetStatus(st)}
            >
              {st}
            </button>
          {/each}
        </div>
      </div>
    </div>
  {/if}

  {#snippet footer()}
    {#if user}
      <VButton variant="secondary" size="sm" onclick={() => onCopyEmail(user)}>
        <Mail size={13} /> Copy Email
      </VButton>
    {/if}
    <VButton size="sm" onclick={() => (open = false)}>Done</VButton>
  {/snippet}
</VDrawer>
