<script lang="ts">
  import {
    VAvatar,
    VBadge,
    VButton,
    VCard,
    VDescriptionList,
    VProgress,
    VStatCard,
    VTabs,
    VTimeline
  } from '#lib/components/ui';
  import { toast } from '#lib/stores/toast.svelte';
  import {
    Briefcase,
    Calendar,
    GitCommitHorizontal,
    GitPullRequest,
    Laptop,
    MapPin,
    ShieldCheck,
    Smartphone,
    Terminal,
    Activity
  } from '@lucide/svelte';

  let activeTab = $state('overview');
  const tabItems = [
    { value: 'overview', label: 'Overview' },
    { value: 'activity', label: 'Activity', badge: 5 },
    { value: 'teams', label: 'Teams', badge: 3 },
    { value: 'sessions', label: 'Active Sessions', badge: 3 }
  ];

  const accountDetails = [
    { label: 'Full Name', value: 'Harry Prasetyo' },
    { label: 'Work Email', value: 'harry@vexa.dev', mono: true, copyable: true },
    { label: 'Workspace ID', value: 'ws_vexa_jkt_01', mono: true, copyable: true },
    { label: 'Primary Role', value: 'Lead Architect · Super Admin' },
    { label: 'Location & Timezone', value: 'Jakarta, ID (UTC+07:00)' },
    { label: 'Authentication', value: 'WebAuthn Passkey + TOTP 2FA' }
  ];

  const timeline = [
    {
      title: 'Shipped Vexa UI Kit v2.4 (38 components)',
      description:
        'Completed Vue 3 & Svelte 5 parity with custom animated VSelect and Primitive/Semantic tokens.',
      time: '18m ago',
      tone: 'primary' as const,
      badge: 'Release',
      meta: 'commit 9a4f2c1 · main'
    },
    {
      title: 'Approved RBAC policy update for Enterprise Tenant',
      description: 'Granted queue:retry permission to Maintainer role across ap-southeast-3.',
      time: '2h ago',
      tone: 'success' as const,
      badge: 'Security',
      meta: 'syathir-audit · #AUD-4912'
    },
    {
      title: 'Rotated Production Webhook Signing Key',
      description: 'Dual-key grace window active for 24 hours with HMAC-SHA256 verification.',
      time: 'Yesterday',
      tone: 'info' as const,
      badge: 'Infra'
    },
    {
      title: 'Resolved DLQ spike on billing-worker',
      description: 'Re-queued 4 failed webhook jobs after upstream gateway timeout recovered.',
      time: '2d ago',
      tone: 'warning' as const,
      badge: 'Incident'
    },
    {
      title: 'Enrolled YubiKey 5C NFC Hardware Passkey',
      description: 'Added backup WebAuthn credential to account security profile.',
      time: '5d ago',
      tone: 'neutral' as const
    }
  ];

  const teams = [
    {
      name: 'Core Platform & Design System',
      role: 'Lead',
      variant: 'primary' as const,
      members: 6,
      sprintPct: 92,
      desc: 'Shared @vexa/tokens, Vue 3 + Svelte 5 UI primitives, and Vite 8 build pipeline.'
    },
    {
      name: 'Syathir Rust API & Multi-Tenant RLS',
      role: 'Architect',
      variant: 'info' as const,
      members: 5,
      sprintPct: 84,
      desc: 'PostgreSQL row-level security, WebAuthn auth, and queue telemetry.'
    },
    {
      name: 'Enterprise Billing & Geo Analytics',
      role: 'Reviewer',
      variant: 'success' as const,
      members: 4,
      sprintPct: 76,
      desc: 'Indonesia regional map intelligence, invoicing, and subscription metering.'
    }
  ];

  let sessions = $state([
    {
      id: 's1',
      device: 'Linux Workstation · Chrome 131',
      location: 'Jakarta, Indonesia · 103.42.118.24',
      lastActive: 'Active now',
      current: true,
      icon: Laptop
    },
    {
      id: 's2',
      device: 'iPhone 16 Pro · Safari Mobile',
      location: 'Jakarta, Indonesia · 182.253.90.11',
      lastActive: '14 minutes ago',
      current: false,
      icon: Smartphone
    },
    {
      id: 's3',
      device: 'Syathir CLI · Bearer Token',
      location: 'Singapore (ap-southeast-1) · CI Runner',
      lastActive: '2 hours ago',
      current: false,
      icon: Terminal
    }
  ]);

  const revokeSession = (id: string) => {
    const target = sessions.find((s) => s.id === id);
    sessions = sessions.filter((s) => s.id !== id);
    if (target) {
      toast.success('Session revoked', { description: `Signed out ${target.device}.` });
    }
  };
</script>

<div class="vexa-page-enter space-y-6">
  <div class="vexa-card overflow-hidden">
    <div
      class="h-28 w-full border-b"
      style="
        border-color: var(--border-color);
        background-color: var(--bg-subtle);
        background-image:
          radial-gradient(ellipse 70% 100% at 15% 0%, color-mix(in srgb, var(--primary) 22%, transparent), transparent 70%),
          radial-gradient(circle, color-mix(in srgb, var(--border-strong) 45%, transparent) 1px, transparent 1px);
        background-size: 100% 100%, 20px 20px;
      "
    ></div>
    <div class="px-6 pb-6">
      <div class="-mt-9 flex flex-wrap items-end justify-between gap-4">
        <div class="flex items-end gap-4">
          <div
            class="rounded-2xl border-4 shadow-md"
            style="border-color: var(--bg-card); background-color: var(--bg-card)"
          >
            <VAvatar initials="HA" size="lg" shape="rounded" />
          </div>
          <div class="pb-0.5">
            <div class="flex flex-wrap items-center gap-2">
              <h1 class="text-xl font-bold tracking-tight">Harry Prasetyo</h1>
              <VBadge variant="success">Active</VBadge>
              <VBadge variant="primary">Admin</VBadge>
            </div>
            <div
              class="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs"
              style="color: var(--text-muted)"
            >
              <span class="inline-flex items-center gap-1"><Briefcase size={13} /> Lead Architect</span>
              <span class="inline-flex items-center gap-1"><MapPin size={13} /> Jakarta, Indonesia</span>
              <span class="inline-flex items-center gap-1"><Calendar size={13} /> Joined Jan 2025</span>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <a href="/pages/billing">
            <VButton variant="secondary" size="sm">Billing &amp; Plan</VButton>
          </a>
          <a href="/pages/settings">
            <VButton variant="primary" size="sm">Edit Profile</VButton>
          </a>
        </div>
      </div>
    </div>
  </div>

  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <VStatCard hero label="Commits (30d)" value="148" delta="+22%" subtitle="Across 4 monorepo packages">
      {#snippet icon()}<GitCommitHorizontal size={15} />{/snippet}
    </VStatCard>
    <VStatCard label="PRs Reviewed" value="39" delta="+14%" tone="info" subtitle="Avg review turnaround 1.8h">
      {#snippet icon()}<GitPullRequest size={15} />{/snippet}
    </VStatCard>
    <VStatCard label="Cluster Uptime" value="99.98%" tone="success" subtitle="Last 90 days · ap-southeast-3">
      {#snippet icon()}<Activity size={15} />{/snippet}
    </VStatCard>
    <VStatCard label="Security Score" value="100/100" tone="primary" subtitle="Passkey + TOTP enforced">
      {#snippet icon()}<ShieldCheck size={15} />{/snippet}
    </VStatCard>
  </div>

  <div class="space-y-4">
    <VTabs bind:value={activeTab} variant="underline" items={tabItems} />

    {#if activeTab === 'overview'}
      <div class="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <VCard
          class="lg:col-span-7"
          title="Account & Workspace Metadata"
          subtitle="Click copy icon to copy email or workspace identifier"
        >
          <VDescriptionList items={accountDetails} columns={2} />
        </VCard>

        <VCard
          class="lg:col-span-5"
          title="Recent Highlights"
          subtitle="Latest actions across your workspaces"
        >
          <VTimeline items={timeline.slice(0, 3)} />
        </VCard>
      </div>
    {:else if activeTab === 'activity'}
      <VCard
        title="Full Activity Timeline"
        subtitle="Chronological log of releases, reviews, and security events"
      >
        <VTimeline items={timeline} />
      </VCard>
    {:else if activeTab === 'teams'}
      <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
        {#each teams as t (t.name)}
          <VCard interactive>
            <div class="space-y-3">
              <div class="flex items-start justify-between gap-2">
                <h3 class="text-sm font-semibold tracking-tight">{t.name}</h3>
                <VBadge variant={t.variant}>{t.role}</VBadge>
              </div>
              <p class="text-xs leading-relaxed" style="color: var(--text-secondary)">{t.desc}</p>
              <VProgress value={t.sprintPct} label="Sprint Progress" showValue size="sm" />
              <p class="font-mono-num text-[11px]" style="color: var(--text-muted)">
                {t.members} engineers assigned
              </p>
            </div>
          </VCard>
        {/each}
      </div>
    {:else}
      <VCard
        title="Active Devices & Sessions"
        subtitle="Manage browser and CLI sessions signed in to your account"
      >
        <div class="divide-y rounded-lg border" style="border-color: var(--border-color)">
          {#each sessions as s (s.id)}
            {@const DeviceIcon = s.icon}
            <div class="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
              <div class="flex items-center gap-3">
                <div
                  class="flex h-9 w-9 items-center justify-center rounded-lg border"
                  style="border-color: var(--border-color); background: var(--bg-subtle); color: var(--primary)"
                >
                  <DeviceIcon size={16} />
                </div>
                <div>
                  <div class="flex items-center gap-2">
                    <p class="text-xs font-semibold">{s.device}</p>
                    {#if s.current}
                      <VBadge variant="success">Current</VBadge>
                    {/if}
                  </div>
                  <p class="mt-0.5 font-mono text-[11px]" style="color: var(--text-muted)">
                    {s.location} · {s.lastActive}
                  </p>
                </div>
              </div>
              {#if !s.current}
                <VButton variant="danger" size="xs" onclick={() => revokeSession(s.id)}>Revoke</VButton>
              {/if}
            </div>
          {/each}
        </div>
      </VCard>
    {/if}
  </div>
</div>
