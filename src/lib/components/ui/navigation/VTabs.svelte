<script lang="ts">
  import type { Component } from 'svelte';

  export interface VTabItem {
    value: string;
    label: string;
    badge?: string | number;
    icon?: Component<{ size?: number; class?: string }>;
    disabled?: boolean;
  }

  let {
    value = $bindable(''),
    items,
    variant = 'pill',
    orientation = 'horizontal',
    grow = false,
    onchange
  }: {
    value: string;
    items: VTabItem[];
    variant?: 'pill' | 'underline';
    orientation?: 'horizontal' | 'vertical';
    grow?: boolean;
    onchange?: (value: string) => void;
  } = $props();

  let tablistEl = $state<HTMLElement | null>(null);
  let indicatorReady = $state(false);
  let indicatorStyle = $state('');

  const updateIndicator = () => {
    const container = tablistEl;
    if (!container) return;
    const activeIdx = items.findIndex((i) => i.value === value);
    const buttons = container.querySelectorAll<HTMLButtonElement>('button[role="tab"]');
    const activeBtn = buttons[activeIdx];
    if (!activeBtn || (activeBtn.offsetWidth === 0 && activeBtn.offsetHeight === 0)) {
      indicatorReady = false;
      return;
    }
    indicatorReady = true;
    if (variant === 'pill') {
      indicatorStyle = `transform: translate3d(${activeBtn.offsetLeft}px, ${activeBtn.offsetTop}px, 0); width: ${activeBtn.offsetWidth}px; height: ${activeBtn.offsetHeight}px;`;
    } else if (orientation === 'vertical') {
      indicatorStyle = `transform: translate3d(0, ${activeBtn.offsetTop}px, 0); height: ${activeBtn.offsetHeight}px; width: 2px;`;
    } else {
      indicatorStyle = `transform: translate3d(${activeBtn.offsetLeft}px, 0, 0); width: ${activeBtn.offsetWidth}px; height: 2px;`;
    }
  };

  $effect(() => {
    void value;
    void items.length;
    void variant;
    void orientation;
    void grow;
    const container = tablistEl;
    if (!container) return;
    updateIndicator();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateIndicator);
    ro.observe(container);
    return () => ro.disconnect();
  });

  const select = (next: string) => {
    value = next;
    onchange?.(next);
  };

  const focusAndSelect = (index: number) => {
    const target = items[index];
    if (!target || target.disabled) return;
    select(target.value);
    const buttons = tablistEl?.querySelectorAll<HTMLButtonElement>('button[role="tab"]');
    buttons?.[index]?.focus();
  };

  const handleKeydown = (e: KeyboardEvent, currentIdx: number) => {
    const enabledIndices = items.map((item, idx) => (item.disabled ? -1 : idx)).filter((idx) => idx !== -1);
    if (enabledIndices.length === 0) return;

    const nextKey = orientation === 'vertical' ? 'ArrowDown' : 'ArrowRight';
    const prevKey = orientation === 'vertical' ? 'ArrowUp' : 'ArrowLeft';
    const pos = enabledIndices.indexOf(currentIdx);

    if (e.key === nextKey) {
      e.preventDefault();
      focusAndSelect(enabledIndices[(pos + 1) % enabledIndices.length]);
    } else if (e.key === prevKey) {
      e.preventDefault();
      focusAndSelect(enabledIndices[(pos - 1 + enabledIndices.length) % enabledIndices.length]);
    } else if (e.key === 'Home') {
      e.preventDefault();
      focusAndSelect(enabledIndices[0]);
    } else if (e.key === 'End') {
      e.preventDefault();
      focusAndSelect(enabledIndices[enabledIndices.length - 1]);
    }
  };
</script>

<div
  bind:this={tablistEl}
  role="tablist"
  aria-orientation={orientation}
  class="vexa-no-scrollbar relative {orientation === 'vertical'
    ? variant === 'underline'
      ? 'border-border flex flex-col gap-0.5 border-l'
      : 'bg-subtle border-border flex flex-col gap-1 rounded-lg border p-1'
    : variant === 'underline'
      ? 'border-border flex flex-nowrap items-center gap-1 overflow-x-auto border-b'
      : grow
        ? 'bg-subtle border-border flex w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-lg border p-1'
        : 'bg-subtle border-border inline-flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-lg border p-1'}"
>
  {#if indicatorReady}
    <span
      aria-hidden="true"
      class="pointer-events-none absolute transition-all duration-200 ease-out {variant === 'underline'
        ? orientation === 'vertical'
          ? 'bg-primary top-0 -left-px rounded-full'
          : 'bg-primary bottom-0 left-0 rounded-full'
        : 'bg-primary-gradient shadow-brand top-0 left-0 rounded-md'}"
      style={indicatorStyle}
    ></span>
  {/if}

  {#each items as item, idx (item.value)}
    {@const active = value === item.value}
    {@const TabIcon = item.icon}
    <button
      type="button"
      role="tab"
      tabindex={active ? 0 : -1}
      aria-selected={active}
      disabled={item.disabled}
      class="vexa-btn-press vexa-focus-ring relative z-[1] inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-xs font-semibold whitespace-nowrap transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-45 {grow &&
      orientation === 'horizontal'
        ? 'flex-1 justify-center'
        : ''} {orientation === 'vertical' ? 'w-full justify-start text-left' : ''} {variant === 'underline'
        ? orientation === 'vertical'
          ? active
            ? indicatorReady
              ? 'text-primary -ml-px rounded-r-md border-l-2 border-transparent px-3.5 py-2'
              : 'border-primary text-primary -ml-px rounded-r-md border-l-2 px-3.5 py-2'
            : 'text-secondary hover:text-foreground hover:bg-subtle/60 -ml-px rounded-r-md border-l-2 border-transparent px-3.5 py-2'
          : active
            ? indicatorReady
              ? 'text-primary -mb-px rounded-t-md border-b-2 border-transparent px-3.5 py-2.5'
              : 'border-primary text-primary -mb-px rounded-t-md border-b-2 px-3.5 py-2.5'
            : 'text-secondary hover:text-foreground hover:bg-subtle/60 -mb-px rounded-t-md border-b-2 border-transparent px-3.5 py-2.5'
        : active
          ? indicatorReady
            ? 'text-primary-foreground rounded-md px-3 py-1.5'
            : 'bg-primary-gradient text-primary-foreground shadow-brand rounded-md px-3 py-1.5'
          : 'text-secondary hover:text-foreground hover:bg-card/70 rounded-md px-3 py-1.5'}"
      onclick={() => select(item.value)}
      onkeydown={(e) => handleKeydown(e, idx)}
    >
      {#if TabIcon}
        <TabIcon size={14} class="shrink-0" />
      {/if}
      <span>{item.label}</span>
      {#if item.badge !== undefined}
        <span
          class="font-mono-num rounded-full px-1.5 py-0.5 text-[10px] leading-none font-semibold transition-colors {orientation ===
          'vertical'
            ? 'ml-auto'
            : ''} {active
            ? variant === 'pill'
              ? 'text-primary-foreground bg-white/20'
              : 'bg-primary-soft text-primary'
            : 'bg-card text-muted'}"
        >
          {item.badge}
        </span>
      {/if}
    </button>
  {/each}
</div>
