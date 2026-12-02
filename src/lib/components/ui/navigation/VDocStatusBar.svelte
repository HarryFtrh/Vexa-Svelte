<script module lang="ts">
  export interface DocWorkflowStep {
    key: string;
    label: string;
  }
</script>

<script lang="ts">
  import type { Snippet } from 'svelte';
  import { Check, Lock } from '@lucide/svelte';

  let {
    steps,
    currentStep,
    docNumber = '',
    lockedPeriod = false,
    voided = false,
    actions
  }: {
    steps: DocWorkflowStep[];
    currentStep: string;
    docNumber?: string;
    lockedPeriod?: boolean;
    voided?: boolean;
    actions?: Snippet;
  } = $props();

  function stepState(index: number): 'done' | 'current' | 'upcoming' {
    const currentIdx = steps.findIndex((s) => s.key === currentStep);
    if (currentIdx < 0) return 'upcoming';
    if (index < currentIdx) return 'done';
    if (index === currentIdx) return 'current';
    return 'upcoming';
  }
</script>

<div
  class="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3"
>
  <div class="flex flex-wrap items-center gap-2">
    {#if docNumber}
      <span
        class="mr-1 rounded bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-xs font-semibold text-[var(--text-primary)]"
      >
        {docNumber}
      </span>
    {/if}
    {#if lockedPeriod}
      <span
        class="inline-flex items-center gap-1 rounded bg-[var(--warning-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--warning)]"
      >
        <Lock class="h-3 w-3" />
        Period Locked
      </span>
    {/if}
    {#if voided}
      <span
        class="rounded bg-[var(--danger-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--danger)]"
      >
        VOID
      </span>
    {/if}

    <ol class="flex flex-wrap items-center gap-1.5">
      {#each steps as step, idx (step.key)}
        {@const st = stepState(idx)}
        <li class="flex items-center gap-1.5 text-xs">
          <span
            class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-medium transition-colors {st ===
            'done'
              ? 'bg-[var(--success-soft)] text-[var(--success)]'
              : st === 'current' && !voided
                ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'}"
          >
            {#if st === 'done'}
              <Check class="h-3 w-3" />
            {/if}
            {step.label}
          </span>
          {#if idx < steps.length - 1}
            <span class="text-[var(--text-muted)]">/</span>
          {/if}
        </li>
      {/each}
    </ol>
  </div>

  {#if actions}
    <div class="flex items-center gap-2">
      {@render actions()}
    </div>
  {/if}
</div>
