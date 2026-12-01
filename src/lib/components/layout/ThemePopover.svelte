<script lang="ts">
  import { onMount } from 'svelte';
  import {
    DEFAULT_PRIMARY_COLOR,
    THEME_FONTS,
    THEME_PRESETS,
    type ThemeMode,
    type ThemePreset
  } from '#lib/utils/theme';
  import { themeStore } from '#lib/stores/theme.svelte';
  import { Check, Moon, RotateCcw, SlidersHorizontal, Sun, SunMoon } from '@lucide/svelte';

  let { onNavigate }: { onNavigate: (to: string) => void } = $props();

  let theme = $derived(themeStore.config);
  let open = $state(false);
  let rootEl: HTMLDivElement | null = $state(null);

  const modes: Array<{ id: ThemeMode; label: string; icon: typeof Sun }> = [
    { id: 'dark', label: 'Dark', icon: Moon },
    { id: 'light', label: 'Light', icon: Sun },
    { id: 'semi-dark', label: 'Semi', icon: SunMoon }
  ];

  const pickPreset = (id: ThemePreset) => {
    themeStore.set('customColor', '');
    themeStore.set('preset', id);
  };

  const onCustomColor = (e: Event) => {
    themeStore.set('customColor', (e.target as HTMLInputElement).value);
  };

  const openFullSettings = () => {
    open = false;
    onNavigate('/pages/settings?tab=appearance');
  };

  onMount(() => {
    const onOutside = (e: MouseEvent) => {
      if (open && rootEl && !rootEl.contains(e.target as Node)) open = false;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) open = false;
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  });
</script>

<div bind:this={rootEl} class="relative">
  <button
    type="button"
    class="flex cursor-pointer items-center gap-1.5 rounded-md border p-1.5 transition hover:opacity-85"
    style="border-color: {open ? 'var(--primary)' : 'var(--border-color)'}; color: {open
      ? 'var(--primary)'
      : 'var(--text-secondary)'}; background-color: {open ? 'var(--primary-soft)' : 'transparent'}"
    aria-label="Theme & Palette"
    aria-expanded={open}
    onclick={() => (open = !open)}
  >
    {#if theme.mode === 'light'}
      <Sun size={15} />
    {:else if theme.mode === 'dark'}
      <Moon size={15} />
    {:else}
      <SunMoon size={15} />
    {/if}
  </button>

  {#if open}
    <div
      class="vexa-dropdown-in absolute -right-16 z-50 mt-2 w-72 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-xl border sm:right-0"
      style="background-color: var(--bg-card); border-color: var(--border-color); box-shadow: var(--shadow-dropdown)"
    >
      <div
        class="flex items-center justify-between border-b px-3.5 py-2.5"
        style="border-color: var(--border-color)"
      >
        <span class="text-[11px] font-semibold tracking-wider uppercase" style="color: var(--text-muted)">
          Theme &amp; Palette
        </span>
        <button
          type="button"
          class="flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-[11px] transition hover:opacity-80"
          style="color: var(--text-muted)"
          title="Reset defaults"
          onclick={() => themeStore.reset()}
        >
          <RotateCcw size={11} /> Reset
        </button>
      </div>

      <div class="space-y-4 p-3.5">
        <div
          class="grid grid-cols-3 gap-1 rounded-lg border p-1"
          style="border-color: var(--border-color); background-color: var(--bg-subtle)"
        >
          {#each modes as m (m.id)}
            {@const ModeIcon = m.icon}
            <button
              type="button"
              class="flex cursor-pointer items-center justify-center gap-1.5 rounded-md py-1.5 text-[11px] font-semibold transition"
              style={theme.mode === m.id
                ? 'background: var(--primary-gradient); color: var(--primary-foreground); box-shadow: var(--shadow-primary)'
                : 'color: var(--text-secondary)'}
              onclick={() => themeStore.set('mode', m.id)}
            >
              <ModeIcon size={12} />
              {m.label}
            </button>
          {/each}
        </div>

        <div>
          <div
            class="mb-2 flex items-center justify-between text-[10px] font-semibold tracking-wider uppercase"
            style="color: var(--text-muted)"
          >
            <span>Accent Palette</span>
            <span class="font-mono normal-case">{theme.customColor || theme.preset}</span>
          </div>
          <div class="grid grid-cols-6 gap-2">
            {#each THEME_PRESETS as p (p.id)}
              <button
                type="button"
                class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-white transition-transform hover:scale-110"
                style="background: {p.gradient}; box-shadow: {!theme.customColor && theme.preset === p.id
                  ? '0 0 0 2px var(--bg-card), 0 0 0 4px var(--primary)'
                  : 'none'}"
                title="{p.label} — {p.tagline}"
                onclick={() => pickPreset(p.id)}
              >
                {#if !theme.customColor && theme.preset === p.id}
                  <Check size={13} strokeWidth={2.75} />
                {/if}
              </button>
            {/each}
          </div>
        </div>

        <div
          class="flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs"
          style="border-color: var(--border-color); background-color: var(--bg-subtle)"
        >
          <span class="text-[11px] font-medium" style="color: var(--text-secondary)">Custom Hex</span>
          <label class="flex cursor-pointer items-center gap-1.5">
            <input
              type="color"
              value={theme.customColor || DEFAULT_PRIMARY_COLOR}
              class="h-4 w-5 cursor-pointer border-0 bg-transparent p-0"
              oninput={onCustomColor}
            />
            <span class="font-mono text-[10px] uppercase" style="color: var(--text-muted)">
              {theme.customColor || 'Pick'}
            </span>
          </label>
        </div>
        <div>
          <div
            class="mb-2 flex items-center justify-between text-[10px] font-semibold tracking-wider uppercase"
            style="color: var(--text-muted)"
          >
            <span>Font Family</span>
            <span class="font-mono normal-case">
              {THEME_FONTS.find((f) => f.id === (theme.font ?? 'public-sans'))?.label}
            </span>
          </div>
          <div class="flex flex-wrap gap-1.5">
            {#each THEME_FONTS as f (f.id)}
              <button
                type="button"
                class="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition"
                style={(theme.font ?? 'public-sans') === f.id
                  ? `border-color: var(--primary); background-color: var(--primary-soft); color: var(--primary); font-family: ${f.family}`
                  : `border-color: var(--border-color); background-color: var(--bg-subtle); color: var(--text-secondary); font-family: ${f.family}`}
                onclick={() => themeStore.set('font', f.id)}
              >
                {#if (theme.font ?? 'public-sans') === f.id}
                  <Check size={11} strokeWidth={2.5} />
                {/if}
                {f.label}
              </button>
            {/each}
          </div>
        </div>
      </div>

      <div
        class="border-t px-3.5 py-2"
        style="border-color: var(--border-color); background-color: var(--bg-subtle)"
      >
        <button
          type="button"
          class="flex w-full cursor-pointer items-center justify-between text-[11px] font-medium transition hover:opacity-80"
          style="color: var(--primary)"
          onclick={openFullSettings}
        >
          <span class="flex items-center gap-1.5">
            <SlidersHorizontal size={12} /> Radius, layout &amp; RTL settings
          </span>
          <span>→</span>
        </button>
      </div>
    </div>
  {/if}
</div>
