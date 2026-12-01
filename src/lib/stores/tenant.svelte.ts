import { DEFAULT_TENANTS, loadTenantContext, saveTenantContext, type TenantContext } from '@vexa/sdk';

class TenantStore {
  context = $state<TenantContext>(loadTenantContext());
  tenants = DEFAULT_TENANTS;

  selectTenant(tenantId: string) {
    const found = this.tenants.find((t) => t.id === tenantId);
    if (!found) return;
    this.context.tenantId = found.id;
    this.context.tenantName = found.name;
    this.context.locationId = found.branches[0].id;
    this.context.locationName = found.branches[0].name;
    saveTenantContext(this.context);
  }

  selectBranch(locationId: string) {
    const tenant = this.tenants.find((t) => t.id === this.context.tenantId);
    const branch = tenant?.branches.find((b) => b.id === locationId);
    if (!branch) return;
    this.context.locationId = branch.id;
    this.context.locationName = branch.name;
    saveTenantContext(this.context);
  }
}

export const tenantStore = new TenantStore();
