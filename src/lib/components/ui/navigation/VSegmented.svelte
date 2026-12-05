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
  class="inline-flex max-w-full flex-wrap rounded-lg border p-0.5 {size === 'xs'
    ? 'text-[11px]'
    : 'text-xs'} border-border bg-subtle"
>
  {#each normalized as opt (opt.value)}
    <button
      type="button"
      class="vexa-btn-press vexa-focus-ring cursor-pointer rounded-md font-medium whitespace-nowrap {size ===
      'xs'
        ? 'px-2.5 py-1'
        : 'px-3 py-1.5'} {value === opt.value
        ? accent
          ? 'bg-primary-gradient text-primary-foreground shadow-brand'
          : 'bg-card text-foreground shadow-subtle ring-border-strong ring-1'
        : 'text-muted'}"
      onclick={() => {
        value = opt.value;
        onchange?.(opt.value);
      }}
    >
      {opt.label}
    </button>
  {/each}
</div>
