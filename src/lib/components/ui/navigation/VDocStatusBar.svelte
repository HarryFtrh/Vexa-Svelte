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
  class="border-border bg-card rounded-panel flex flex-wrap items-center justify-between gap-3 border px-4 py-3"
>
  <div class="flex flex-wrap items-center gap-2">
    {#if docNumber}
      <span class="bg-subtle text-foreground mr-1 rounded px-2 py-0.5 font-mono text-xs font-semibold">
        {docNumber}
      </span>
    {/if}
    {#if lockedPeriod}
      <span
        class="bg-warning-soft text-warning inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold"
      >
        <Lock class="h-3 w-3" />
        Period Locked
      </span>
    {/if}
    {#if voided}
      <span class="bg-danger-soft text-danger rounded px-2 py-0.5 text-[11px] font-semibold"> VOID </span>
    {/if}

    <ol class="flex flex-wrap items-center gap-1.5">
      {#each steps as step, idx (step.key)}
        <li class="flex items-center gap-1.5 text-xs">
          <span
            class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-medium transition-colors {stepState(
              idx
            ) === 'done'
              ? 'bg-success-soft text-success'
              : stepState(idx) === 'current' && !voided
                ? 'bg-primary text-primary-foreground'
                : 'bg-subtle text-muted'}"
          >
            {#if stepState(idx) === 'done'}
              <Check class="h-3 w-3" />
            {/if}
            {step.label}
          </span>
          {#if idx < steps.length - 1}
            <span class="text-muted">/</span>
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
