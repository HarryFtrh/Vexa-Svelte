<script lang="ts">
  export interface VTabItem {
    value: string;
    label: string;
    badge?: string | number;
    disabled?: boolean;
  }

  let {
    value = $bindable(''),
    items,
    variant = 'pill',
    onchange
  }: {
    value: string;
    items: VTabItem[];
    variant?: 'pill' | 'underline';
    onchange?: (value: string) => void;
  } = $props();

  const select = (next: string) => {
    value = next;
    onchange?.(next);
  };
</script>

<div
  role="tablist"
  class="flex flex-wrap items-center gap-1 border-b {variant === 'underline' ? '' : 'pb-2'} border-border"
>
  {#each items as item (item.value)}
    {@const active = value === item.value}
    <button
      type="button"
      role="tab"
      aria-selected={active}
      disabled={item.disabled}
      class="vexa-btn-press vexa-focus-ring inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-45 {variant ===
      'underline'
        ? active
          ? 'border-primary text-primary -mb-px border-b-2 px-3 py-2'
          : 'text-secondary -mb-px border-b-2 border-transparent px-3 py-2'
        : active
          ? 'bg-primary-gradient text-primary-foreground shadow-brand rounded-md px-3 py-1.5'
          : 'text-secondary rounded-md px-3 py-1.5'}"
      onclick={() => select(item.value)}
    >
      <span>{item.label}</span>
      {#if item.badge !== undefined}
        <span
          class="font-mono-num rounded-full px-1.5 py-0.5 text-[10px] font-semibold {variant === 'pill' &&
          active
            ? 'text-primary-foreground bg-white/20'
            : 'bg-subtle text-muted'}"
        >
          {item.badge}
        </span>
      {/if}
    </button>
  {/each}
</div>
