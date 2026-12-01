<script lang="ts">
  let {
    value = $bindable(0),
    min = 0,
    max = 100,
    step = 1,
    label = '',
    prefix = '',
    suffix = '',
    disabled = false
  }: {
    value?: number;
    min?: number;
    max?: number;
    step?: number;
    label?: string;
    prefix?: string;
    suffix?: string;
    disabled?: boolean;
  } = $props();

  let pct = $derived(Math.min(100, Math.max(0, ((value - min) / Math.max(1, max - min)) * 100)));
</script>

<div class="space-y-1.5">
  {#if label}
    <div class="flex items-center justify-between text-xs">
      <span class="font-medium" style="color: var(--text-secondary)">{label}</span>
      <span class="font-mono-num font-semibold" style="color: var(--text-primary)">
        {prefix}{value}{suffix}
      </span>
    </div>
  {/if}
  <div class="relative flex items-center py-1">
    <div class="h-1.5 w-full overflow-hidden rounded-full" style="background-color: var(--bg-subtle)">
      <div
        class="h-full rounded-full transition-all"
        style="width: {pct}%; background-color: var(--primary)"
      ></div>
    </div>
    <input
      type="range"
      {min}
      {max}
      {step}
      bind:value
      {disabled}
      class="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
    />
    <span
      class="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 shadow-sm transition-all"
      style="left: {pct}%; background-color: var(--bg-card); border-color: var(--primary)"
    ></span>
  </div>
</div>
