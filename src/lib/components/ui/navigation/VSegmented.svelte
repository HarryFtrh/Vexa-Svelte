<script lang="ts">
  type SegmentedOption = string | { value: string; label: string };

  let {
    options,
    value = $bindable(''),
    size = 'xs',
    accent = false,
    onchange
  }: {
    options: SegmentedOption[];
    value: string;
    size?: 'xs' | 'sm';
    accent?: boolean;
    onchange?: (val: string) => void;
  } = $props();

  let normalized = $derived(
    options.map((opt) => (typeof opt === 'string' ? { value: opt, label: opt } : opt))
  );

  let containerEl = $state<HTMLElement | null>(null);
  let indicatorReady = $state(false);
  let indicatorStyle = $state('');

  const updateIndicator = () => {
    const container = containerEl;
    if (!container) return;
    const idx = normalized.findIndex((o) => o.value === value);
    const buttons = container.querySelectorAll<HTMLButtonElement>('button[data-seg-item]');
    const activeBtn = buttons[idx];
    if (!activeBtn || (activeBtn.offsetWidth === 0 && activeBtn.offsetHeight === 0)) {
      indicatorReady = false;
      return;
    }
    indicatorReady = true;
    indicatorStyle = `transform: translate3d(${activeBtn.offsetLeft}px, ${activeBtn.offsetTop}px, 0); width: ${activeBtn.offsetWidth}px; height: ${activeBtn.offsetHeight}px;`;
  };

  $effect(() => {
    void value;
    void normalized.length;
    void size;
    void accent;
    const container = containerEl;
    if (!container) return;
    updateIndicator();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateIndicator);
    ro.observe(container);
    return () => ro.disconnect();
  });
</script>

<div
  bind:this={containerEl}
  role="group"
  class="vexa-no-scrollbar border-border bg-subtle relative inline-flex max-w-full flex-nowrap overflow-x-auto rounded-lg border p-0.5 {size ===
  'xs'
    ? 'text-[11px]'
    : 'text-xs'}"
>
  {#if indicatorReady}
    <span
      aria-hidden="true"
      class="vexa-morph-pill pointer-events-none absolute top-0 left-0 rounded-md {accent
        ? 'bg-primary-gradient shadow-brand'
        : 'bg-card shadow-subtle ring-border-strong ring-1'}"
      style={indicatorStyle}
    ></span>
  {/if}
  {#each normalized as opt (opt.value)}
    {@const active = value === opt.value}
    <button
      data-seg-item
      type="button"
      aria-pressed={active}
      class="vexa-btn-press vexa-focus-ring relative z-[1] shrink-0 cursor-pointer rounded-md font-medium whitespace-nowrap transition-colors duration-150 {size ===
      'xs'
        ? 'px-2.5 py-1'
        : 'px-3 py-1.5'} {active
        ? indicatorReady
          ? accent
            ? 'text-primary-foreground'
            : 'text-foreground'
          : accent
            ? 'bg-primary-gradient text-primary-foreground shadow-brand'
            : 'bg-card text-foreground shadow-subtle ring-border-strong ring-1'
        : 'text-muted hover:text-foreground'}"
      onclick={() => {
        value = opt.value;
        onchange?.(opt.value);
      }}
    >
      {opt.label}
    </button>
  {/each}
</div>
