import { afterEach, describe, expect, it } from 'vitest';
import { abilityStore } from './ability.svelte';
import { navigationStore } from './navigation.svelte';

afterEach(() => {
  abilityStore.setPermissions(['*']);
});

describe('navigationStore', () => {
  it('filters visibleNavGroups and allRoutes reactively when ability permissions change', () => {
    abilityStore.setPermissions(['*']);
    const fullRoutePaths = navigationStore.allRoutes.map((r) => r.to);
    expect(fullRoutePaths).toContain('/apps/users');
    expect(fullRoutePaths).toContain('/apps/invoice');
    expect(fullRoutePaths).toContain('/system/audit-logs');

    abilityStore.setPermissions(['users:view']);
    const restrictedPaths = navigationStore.allRoutes.map((r) => r.to);
    expect(restrictedPaths).toContain('/apps/users');
    expect(restrictedPaths).not.toContain('/apps/invoice');
    expect(restrictedPaths).not.toContain('/system/audit-logs');

    const visibleItemTitles = navigationStore.visibleNavGroups.flatMap((g) => g.items.map((i) => i.title));
    expect(visibleItemTitles).toContain('Apps');
    expect(visibleItemTitles).not.toContain('Operations');

    abilityStore.setPermissions(['*']);
    const restoredPaths = navigationStore.allRoutes.map((r) => r.to);
    expect(restoredPaths).toContain('/apps/invoice');
    expect(restoredPaths).toContain('/system/audit-logs');

    const restoredItemTitles = navigationStore.visibleNavGroups.flatMap((g) => g.items.map((i) => i.title));
    expect(restoredItemTitles).toContain('Operations');
  });

  it('toggles group expansion state via toggleGroup', () => {
    const initial = Boolean(navigationStore.expandedGroups.Apps);
    navigationStore.toggleGroup('Apps');
    expect(navigationStore.expandedGroups.Apps).toBe(!initial);

    navigationStore.toggleGroup('Apps');
    expect(navigationStore.expandedGroups.Apps).toBe(initial);
  });

  it('toggles locale between id and en via toggleLocale', () => {
    const initial = navigationStore.locale;
    const expectedNext = initial === 'id' ? 'en' : 'id';

    navigationStore.toggleLocale();
    expect(navigationStore.locale).toBe(expectedNext);

    navigationStore.toggleLocale();
    expect(navigationStore.locale).toBe(initial);
  });
});
