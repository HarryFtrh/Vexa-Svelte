<script lang="ts">
  import { ShieldAlert } from '@lucide/svelte';
  import { VErrorPage } from '#lib/components/ui';
</script>

<VErrorPage
  code="403"
  badge="Forbidden"
  tone="danger"
  title="Insufficient Role or Tenant Scope"
  description="Your active organization scope or RBAC policy does not grant permission to access this resource. Switch tenant in the sidebar or contact your workspace administrator."
>
  {#snippet icon()}
    <ShieldAlert size={26} strokeWidth={1.75} />
  {/snippet}
  {#snippet actions()}
    <a
      href="/apps/roles"
      class="vexa-table-row rounded-lg border px-4 py-2 text-xs font-semibold"
      style="border-color: var(--border-color)"
    >
      Inspect RBAC
    </a>
  {/snippet}
</VErrorPage>
