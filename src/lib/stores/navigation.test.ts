import { afterEach, describe, expect, it } from 'vitest';
import { abilityStore } from './ability.svelte';
import { navigationStore } from './navigation.svelte';

afterEach(() => {
  abilityStore.setPermissions(['*']);
});

describe('navigationStore', () => {
  it('exposes starter navigation routes in visibleNavGroups and allRoutes', () => {
    abilityStore.setPermissions(['*']);
    const fullRoutePaths = navigationStore.allRoutes.map((r) => r.to);
    expect(fullRoutePaths).toContain('/dashboard');
    expect(fullRoutePaths).toContain('/settings');
    expect(fullRoutePaths).toContain('/auth/login');

    const visibleItemTitles = navigationStore.visibleNavGroups.flatMap((g) => g.items.map((i) => i.title));
    expect(visibleItemTitles).toContain('Dashboard');
    expect(visibleItemTitles).toContain('Settings');
    expect(visibleItemTitles).toContain('Sign In');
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
