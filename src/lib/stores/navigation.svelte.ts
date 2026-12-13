import { NAVIGATION_GROUPS } from '#lib/data';
import { loadLocale, saveLocale } from '#lib/sdk';
import { setAutoTranslateLocale } from '#lib/utils/theme';
import { abilityStore } from './ability.svelte';

const canAccessItem = (item: { action?: string; subject?: string; permission?: string }): boolean => {
  if (item.action && item.subject) return abilityStore.can(item.action, item.subject);
  if (item.permission) return abilityStore.can(item.permission);
  return true;
};

class NavigationStore {
  expandedGroups = $state<Record<string, boolean>>({ Dashboards: true });
  mobileMenuOpen = $state(false);
  searchOpen = $state(false);
  shortcutsOpen = $state(false);
  locale = $state<'id' | 'en'>(loadLocale());

  visibleNavGroups = $derived(
    NAVIGATION_GROUPS.map((group) => ({
      ...group,
      items: group.items
        .filter(canAccessItem)
        .map((item) => (item.children ? { ...item, children: item.children.filter(canAccessItem) } : item))
        .filter((item) => !item.children || item.children.length > 0)
    })).filter((group) => group.items.length > 0)
  );

  allRoutes = $derived.by(() => {
    const list: Array<{ title: string; to: string; group: string }> = [];
    for (const group of this.visibleNavGroups) {
      const label = group.heading ?? 'Dashboards';
      for (const item of group.items) {
        if (item.to) list.push({ title: item.title, to: item.to, group: label });
        if (item.children) {
          for (const child of item.children) {
            list.push({ title: `${item.title} / ${child.title}`, to: child.to, group: label });
          }
        }
      }
    }
    return list;
  });

  toggleGroup(title: string): void {
    this.expandedGroups[title] = !this.expandedGroups[title];
  }

  toggleLocale(): void {
    const next = this.locale === 'id' ? 'en' : 'id';
    this.locale = next;
    saveLocale(next);
    setAutoTranslateLocale(next);
  }

  closeOverlays(): void {
    this.mobileMenuOpen = false;
    this.searchOpen = false;
  }
}

export const navigationStore = new NavigationStore();
