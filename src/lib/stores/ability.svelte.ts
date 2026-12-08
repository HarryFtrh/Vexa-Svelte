import { INITIAL_ROLES, type RoleDefinition } from '#lib/data';
import { createAbility, permissionsFromRole } from '#lib/sdk';

const STORAGE_KEY = 'vexa-active-role-v1';

const defaultRole = INITIAL_ROLES[0];
const savedRoleId = typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY) : null;
const initialRole = INITIAL_ROLES.find((r) => r.id === savedRoleId) ?? defaultRole;

class AbilityStore {
  activeRoleId = $state(initialRole.id);
  activeRoleName = $state(initialRole.name);
  permissions = $state<string[]>(permissionsFromRole(initialRole));
  private ability = $derived(createAbility(this.permissions));

  get casl() {
    return this.ability.casl;
  }

  can(actionOrPerm: string, subject?: string): boolean {
    return this.ability.can(actionOrPerm, subject);
  }

  cannot(actionOrPerm: string, subject?: string): boolean {
    return this.ability.cannot(actionOrPerm, subject);
  }

  applyRole(role: RoleDefinition): void {
    this.activeRoleId = role.id;
    this.activeRoleName = role.name;
    this.permissions = permissionsFromRole(role);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, role.id);
    }
  }

  setPermissions(perms: string[], roleName?: string): void {
    this.activeRoleId = 'custom';
    if (roleName) this.activeRoleName = roleName;
    this.permissions = perms.length > 0 ? perms : ['*'];
  }
}

export const abilityStore = new AbilityStore();
