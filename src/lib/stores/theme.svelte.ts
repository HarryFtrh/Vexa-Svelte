import { DEFAULT_THEME_CONFIG, applyThemeConfig, loadThemeConfig, type ThemeConfig } from '#lib/utils/theme';

class ThemeStore {
  config = $state<ThemeConfig>(loadThemeConfig());

  constructor() {
    if (typeof document !== 'undefined') {
      applyThemeConfig(this.config);
    }
  }

  sync() {
    applyThemeConfig(this.config);
  }

  set<K extends keyof ThemeConfig>(key: K, value: ThemeConfig[K]) {
    this.config[key] = value;
    this.sync();
  }

  toggleSidebar() {
    this.config.sidebarCollapsed = !this.config.sidebarCollapsed;
    this.sync();
  }

  cycleMode() {
    const order: ThemeConfig['mode'][] = ['light', 'dark', 'semi-dark'];
    const idx = order.indexOf(this.config.mode);
    this.config.mode = order[(idx + 1) % order.length];
    this.sync();
  }

  reset() {
    Object.assign(this.config, DEFAULT_THEME_CONFIG);
    this.sync();
  }
}

export const themeStore = new ThemeStore();
