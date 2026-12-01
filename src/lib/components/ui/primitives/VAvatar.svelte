<script lang="ts">
  let {
    initials,
    color = 'var(--primary)',
    size = 'md',
    shape = 'rounded',
    ring = false
  }: {
    initials: string;
    color?: string;
    size?: 'xs' | 'sm' | 'md' | 'lg';
    shape?: 'rounded' | 'circle';
    ring?: boolean;
  } = $props();

  let sizeClass = $derived(
    size === 'xs'
      ? 'h-5 w-5 text-[9px]'
      : size === 'sm'
        ? 'h-6 w-6 text-[10px]'
        : size === 'lg'
          ? 'h-10 w-10 text-xs'
          : 'h-8 w-8 text-[11px]'
  );
</script>

<span
  class="inline-flex shrink-0 items-center justify-center font-mono font-bold text-white shadow-xs {sizeClass} {shape ===
  'circle'
    ? 'rounded-full'
    : 'rounded-md'} {ring ? 'ring-2' : ''}"
  style="background-color: {color}; {ring ? '--tw-ring-color: var(--bg-card);' : ''}"
>
  {initials}
</span>
