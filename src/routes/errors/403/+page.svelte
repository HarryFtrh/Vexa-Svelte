<script lang="ts">
  import { ShieldAlert } from '@lucide/svelte';
  import { VErrorPage } from '#lib/components/ui';
</script>

<VErrorPage
  code="403"
  badge="Access Restricted"
  tone="danger"
  illustration="/illustrations/error-403.jpg"
  illustrationAlt="Architectural vault portal sealed by access barrier"
  title="Insufficient Role or Tenant Scope"
  description="Your active organization scope or RBAC policy does not grant permission to access this resource. Switch tenant in the sidebar or contact your workspace administrator."
>
  {#snippet icon()}
    <ShieldAlert size={13} strokeWidth={2} />
  {/snippet}
  <div
    class="mt-5 flex items-center justify-between rounded-lg border px-3.5 py-2.5 font-mono text-[11px]"
    style="border-color: var(--border-color); background: var(--bg-subtle); color: var(--text-muted)"
  >
    <span>Policy: rbac.tenant.enforce</span>
    <span style="color: var(--danger)">DENIED</span>
  </div>
  {#snippet actions()}
    <a
      href="/apps/roles"
      class="vexa-table-row rounded-lg border px-4 py-2.5 text-xs font-semibold"
      style="border-color: var(--border-color)"
    >
      Inspect RBAC
    </a>
  {/snippet}
</VErrorPage>
