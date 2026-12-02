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
</script>

<div
  class="inline-flex max-w-full flex-wrap rounded-lg border p-0.5 {size === 'xs' ? 'text-[11px]' : 'text-xs'}"
  style="border-color: var(--border-color); background-color: var(--bg-subtle)"
>
  {#each normalized as opt (opt.value)}
    <button
      type="button"
      class="vexa-btn-press vexa-focus-ring cursor-pointer rounded-md font-medium {size === 'xs'
        ? 'px-2.5 py-1'
        : 'px-3 py-1.5'}"
      style={value === opt.value
        ? accent
          ? 'background: var(--primary-gradient); color: var(--primary-foreground); box-shadow: var(--shadow-primary);'
          : 'background-color: var(--bg-card); color: var(--text-primary); box-shadow: 0 2px 6px rgba(0, 0, 0, 0.14), 0 0 0 1px var(--border-strong), var(--card-specular);'
        : 'color: var(--text-muted);'}
      onclick={() => {
        value = opt.value;
        onchange?.(opt.value);
      }}
    >
      {opt.label}
    </button>
  {/each}
</div>
