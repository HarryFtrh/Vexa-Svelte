<script lang="ts">
  import type { Snippet } from 'svelte';
  import { AlertCircle, CheckCircle2, Cloud, Loader2, WifiOff } from '@lucide/svelte';
  import { cn } from '#lib/utils/cn';

  export type StatusBarState = 'idle' | 'saving' | 'saved' | 'error' | 'offline';

  let {
    status,
    label = '',
    timestamp = '',
    class: className = '',
    actions
  }: {
    status: StatusBarState;
    label?: string;
    timestamp?: string;
    class?: string;
    actions?: Snippet;
  } = $props();

  const DEFAULT_LABELS: Record<StatusBarState, string> = {
    idle: 'Ready',
    saving: 'Saving changes...',
    saved: 'All changes saved',
    error: 'Failed to save changes',
    offline: 'Offline — changes queued locally'
  };

  const TONE_CLASSES: Record<StatusBarState, string> = {
    idle: 'border-border bg-subtle text-secondary',
    saving: 'border-primary/25 bg-primary-soft text-primary',
    saved: 'border-success/25 bg-success-soft text-success',
    error: 'border-danger/28 bg-danger-soft text-danger',
    offline: 'border-warning/28 bg-warning-soft text-warning'
  };

  let resolvedLabel = $derived(label || DEFAULT_LABELS[status]);
</script>

<div
  role="status"
  aria-live="polite"
  class={cn(
    'flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs transition-colors',
    TONE_CLASSES[status],
    className
  )}
>
  <div class="flex min-w-0 items-center gap-2 font-medium">
    {#if status === 'saving'}
      <Loader2 size={14} class="shrink-0 animate-spin" />
    {:else if status === 'saved'}
      <CheckCircle2 size={14} class="shrink-0" />
    {:else if status === 'error'}
      <AlertCircle size={14} class="shrink-0" />
    {:else if status === 'offline'}
      <WifiOff size={14} class="shrink-0" />
    {:else}
      <Cloud size={14} class="shrink-0 opacity-70" />
    {/if}
    <span class="truncate">{resolvedLabel}</span>
    {#if timestamp}
      <span class="font-mono text-[11px] opacity-75">· {timestamp}</span>
    {/if}
  </div>
  {#if actions}
    <div class="flex shrink-0 items-center gap-1.5">
      {@render actions()}
    </div>
  {/if}
</div>
