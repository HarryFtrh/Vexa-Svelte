<script lang="ts">
  import {
    THEME_FONTS,
    THEME_PRESETS,
    type ThemeMode,
    type ThemePreset,
    type ThemeRadius
  } from '#lib/utils/theme';
  import { themeStore } from '#lib/stores/theme.svelte';
  import { VBadge, VButton, VCard, VProgress } from '../ui';
  import { Check, Palette, RotateCcw, Sparkles } from '@lucide/svelte';

  let theme = $derived(themeStore.config);

  const modes: Array<{
    id: ThemeMode;
    label: string;
    desc: string;
    bg: string;
    rail: string;
    card: string;
  }> = [
    {
      id: 'dark',
      label: 'Obsidian Dark',
      desc: 'Deep dark glass + aurora glow',
      bg: '#090b12',
      rail: '#0e111b',
      card: '#181e30'
    },
    {
      id: 'light',
      label: 'Crisp Light',
      desc: 'Frosted studio zinc canvas',
      bg: '#f7f7f9',
      rail: '#ffffff',
      card: '#ffffff'
    },
    {
      id: 'semi-dark',
      label: 'Semi-Dark Rail',
      desc: 'Dark sidebar + light canvas',
      bg: '#f7f7f9',
      rail: '#0e111b',
      card: '#ffffff'
    }
  ];

  const radii: Array<{ id: ThemeRadius; label: string; px: string }> = [
    { id: 'sharp', label: 'Sharp', px: '4px' },
    { id: 'balanced', label: 'Balanced', px: '8px' },
    { id: 'rounded', label: 'Rounded', px: '12px' },
    { id: 'pill', label: 'Soft Pill', px: '16px' }
  ];

  const selectPreset = (id: ThemePreset) => {
    themeStore.set('customColor', '');
    themeStore.set('preset', id);
  };

  const onCustomColor = (e: Event) => {
    const val = (e.target as HTMLInputElement).value;
    themeStore.set('customColor', val);
  };

  const clearCustomColor = () => {
    themeStore.set('customColor', '');
  };

  const handleReset = () => {
    themeStore.reset();
  };
</script>

<div class="space-y-6">
  <VCard
    title="Surface Mode"
    subtitle="Choose your base atmospheric depth — Obsidian Dark, Crisp Light, or Semi-Dark Rail"
  >
    {#snippet actions()}
      <VButton variant="secondary" size="xs" onclick={handleReset}>
        <RotateCcw size={12} /> Reset Defaults
      </VButton>
    {/snippet}

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {#each modes as m (m.id)}
        <button
          type="button"
          class="group cursor-pointer overflow-hidden rounded-xl border p-3 text-left transition-all"
          style={theme.mode === m.id
            ? 'border-color: var(--primary); background-color: var(--primary-soft); box-shadow: 0 0 0 1px var(--primary-ring)'
            : 'border-color: var(--border-color); background-color: var(--bg-subtle)'}
          onclick={() => themeStore.set('mode', m.id)}
        >
          <div
            class="mb-3 flex h-20 overflow-hidden rounded-lg border p-1.5"
            style="background-color: {m.bg}; border-color: rgba(148, 163, 184, 0.22)"
          >
            <div class="mr-1.5 w-6 shrink-0 rounded" style="background-color: {m.rail}"></div>
            <div class="flex flex-1 flex-col gap-1.5">
              <div class="h-3 w-2/3 rounded" style="background: var(--primary-gradient)"></div>
              <div class="grid flex-1 grid-cols-2 gap-1.5">
                <div class="rounded" style="background-color: {m.card}"></div>
                <div class="rounded" style="background-color: {m.card}"></div>
              </div>
            </div>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold">{m.label}</span>
            {#if theme.mode === m.id}
              <Check size={14} style="color: var(--primary)" />
            {/if}
          </div>
          <p class="mt-0.5 text-[11px]" style="color: var(--text-muted)">{m.desc}</p>
        </button>
      {/each}
    </div>
  </VCard>

  <VCard
    title="Color Palette & Brand Accent"
    subtitle="12 curated multi-stop luxury gradients or pick any custom brand hex color"
  >
    {#snippet actions()}
      <VBadge variant="primary">12 Presets + Custom Hex</VBadge>
    {/snippet}

    <div class="space-y-5">
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {#each THEME_PRESETS as p (p.id)}
          <button
            type="button"
            class="flex cursor-pointer items-center gap-3 rounded-xl border p-2.5 text-left transition-all hover:-translate-y-0.5"
            style={!theme.customColor && theme.preset === p.id
              ? 'border-color: var(--primary); background-color: var(--primary-soft); box-shadow: 0 0 0 1px var(--primary-ring)'
              : 'border-color: var(--border-color); background-color: var(--bg-subtle)'}
            onclick={() => selectPreset(p.id)}
          >
            <span
              class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white shadow-sm"
              style="background: {p.gradient}"
            >
              {#if !theme.customColor && theme.preset === p.id}
                <Check size={15} strokeWidth={2.5} />
              {/if}
            </span>
            <div class="min-w-0">
              <p class="truncate text-xs font-semibold">{p.label}</p>
              <p class="truncate text-[10px]" style="color: var(--text-muted)">{p.tagline}</p>
            </div>
          </button>
        {/each}
      </div>

      <div
        class="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4"
        style="border-color: var(--border-color); background-color: var(--bg-subtle)"
      >
        <div class="flex items-center gap-3">
          <span
            class="flex h-9 w-9 items-center justify-center rounded-lg"
            style="background: var(--primary-gradient); color: var(--primary-foreground)"
          >
            <Palette size={16} />
          </span>
          <div>
            <p class="text-xs font-semibold">Custom Brand Hex</p>
            <p class="text-[11px]" style="color: var(--text-muted)">
              Pick any company color — soft tints, rings, and gradients adapt automatically.
            </p>
          </div>
        </div>

        <div class="flex items-center gap-2.5">
          <label
            class="flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs"
            style="border-color: var(--border-color); background-color: var(--bg-card)"
          >
            <input
              type="color"
              value={theme.customColor || '#6366f1'}
              class="h-5 w-6 cursor-pointer border-0 bg-transparent p-0"
              oninput={onCustomColor}
            />
            <span class="font-mono text-[11px] uppercase">
              {theme.customColor || 'Preset Active'}
            </span>
          </label>
          {#if theme.customColor}
            <VButton variant="ghost" size="xs" onclick={clearCustomColor}>Clear</VButton>
          {/if}
        </div>
      </div>
    </div>
  </VCard>

  <VCard
    title="Typography"
    subtitle="Switch the global UI typeface on demand — unused fonts are never downloaded"
  >
    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {#each THEME_FONTS as f (f.id)}
        <button
          type="button"
          class="flex cursor-pointer flex-col items-start rounded-xl border p-3 text-left transition"
          style={(theme.font ?? 'public-sans') === f.id
            ? 'border-color: var(--primary); background-color: var(--primary-soft)'
            : 'border-color: var(--border-color); background-color: var(--bg-card)'}
          onclick={() => themeStore.set('font', f.id)}
        >
          <div class="flex w-full items-center justify-between">
            <span class="text-lg font-bold tracking-tight" style="font-family: {f.family}">Aa</span>
            {#if (theme.font ?? 'public-sans') === f.id}
              <Check size={14} style="color: var(--primary)" />
            {/if}
          </div>
          <p class="mt-2 text-xs font-semibold">{f.label}</p>
          <p class="mt-0.5 text-[11px]" style="color: var(--text-muted)">{f.tagline}</p>
        </button>
      {/each}
    </div>
  </VCard>

  <div class="grid grid-cols-1 gap-5 lg:grid-cols-12">
    <VCard
      class="lg:col-span-7"
      title="Geometry & Workspace Layout"
      subtitle="Tune corner radius, card depth, navigation chrome, container width, and writing direction"
    >
      <div class="space-y-5 text-xs">
        <div>
          <p class="mb-2 text-[10px] font-semibold tracking-wider uppercase" style="color: var(--text-muted)">
            Corner Radius
          </p>
          <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {#each radii as r (r.id)}
              <button
                type="button"
                class="flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border p-2.5 transition"
                style={theme.radius === r.id
                  ? 'border-color: var(--primary); background-color: var(--primary-soft); color: var(--primary)'
                  : 'border-color: var(--border-color); color: var(--text-secondary)'}
                onclick={() => themeStore.set('radius', r.id)}
              >
                <span class="h-5 w-8 border-2" style="border-radius: {r.px}; border-color: currentColor"
                ></span>
                <span class="font-semibold">{r.label}</span>
              </button>
            {/each}
          </div>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <p
              class="mb-2 text-[10px] font-semibold tracking-wider uppercase"
              style="color: var(--text-muted)"
            >
              Surface Style
            </p>
            <div class="grid grid-cols-2 gap-1.5">
              {#each ['crisp', 'elevated'] as const as s (s)}
                <button
                  type="button"
                  class="cursor-pointer rounded-lg border px-3 py-2 font-medium capitalize transition"
                  style={theme.skin === s
                    ? 'border-color: var(--primary); background-color: var(--primary-soft); color: var(--primary)'
                    : 'border-color: var(--border-color); color: var(--text-secondary)'}
                  onclick={() => themeStore.set('skin', s)}
                >
                  {s}
                </button>
              {/each}
            </div>
          </div>

          <div>
            <p
              class="mb-2 text-[10px] font-semibold tracking-wider uppercase"
              style="color: var(--text-muted)"
            >
              Navigation Mode
            </p>
            <div class="grid grid-cols-2 gap-1.5">
              {#each ['vertical', 'horizontal'] as const as l (l)}
                <button
                  type="button"
                  class="cursor-pointer rounded-lg border px-3 py-2 font-medium capitalize transition"
                  style={theme.layout === l
                    ? 'border-color: var(--primary); background-color: var(--primary-soft); color: var(--primary)'
                    : 'border-color: var(--border-color); color: var(--text-secondary)'}
                  onclick={() => themeStore.set('layout', l)}
                >
                  {l}
                </button>
              {/each}
            </div>
          </div>

          <div>
            <p
              class="mb-2 text-[10px] font-semibold tracking-wider uppercase"
              style="color: var(--text-muted)"
            >
              Container Width
            </p>
            <div class="grid grid-cols-2 gap-1.5">
              {#each ['fluid', 'boxed'] as const as w (w)}
                <button
                  type="button"
                  class="cursor-pointer rounded-lg border px-3 py-2 font-medium capitalize transition"
                  style={theme.contentWidth === w
                    ? 'border-color: var(--primary); background-color: var(--primary-soft); color: var(--primary)'
                    : 'border-color: var(--border-color); color: var(--text-secondary)'}
                  onclick={() => themeStore.set('contentWidth', w)}
                >
                  {w}
                </button>
              {/each}
            </div>
          </div>

          <div>
            <p
              class="mb-2 text-[10px] font-semibold tracking-wider uppercase"
              style="color: var(--text-muted)"
            >
              Text Direction
            </p>
            <div class="grid grid-cols-2 gap-1.5">
              {#each ['ltr', 'rtl'] as const as d (d)}
                <button
                  type="button"
                  class="cursor-pointer rounded-lg border px-3 py-2 font-medium uppercase transition"
                  style={theme.direction === d
                    ? 'border-color: var(--primary); background-color: var(--primary-soft); color: var(--primary)'
                    : 'border-color: var(--border-color); color: var(--text-secondary)'}
                  onclick={() => themeStore.set('direction', d)}
                >
                  {d}
                </button>
              {/each}
            </div>
          </div>
        </div>
      </div>
    </VCard>

    <div class="vexa-card-hero flex flex-col justify-between gap-4 p-5 lg:col-span-5">
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <VBadge variant="primary" solid>
            <Sparkles size={11} class="mr-1 inline" /> Live Preview
          </VBadge>
          <span class="font-mono text-[11px]" style="color: var(--text-muted)">
            {theme.mode} · {theme.customColor || theme.preset}
          </span>
        </div>
        <h3 class="text-base font-bold tracking-tight">Vexa Luxury Surface</h3>
        <p class="text-xs leading-relaxed" style="color: var(--text-secondary)">
          Buttons, specular borders, glow badges, progress shimmer, and ECharts palettes adapt instantly
          across every view.
        </p>
        <VProgress value={76} label="Accent Shimmer Bar" showValue size="sm" />
      </div>

      <div class="flex flex-wrap items-center gap-2 pt-2">
        <VButton variant="primary" size="sm">Primary Action</VButton>
        <VButton variant="secondary" size="sm">Secondary</VButton>
        <VBadge variant="success">Healthy</VBadge>
      </div>
    </div>
  </div>
</div>
