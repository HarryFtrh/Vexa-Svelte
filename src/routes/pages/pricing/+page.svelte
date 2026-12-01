<script lang="ts">
  import { PRICING_PLANS } from '#lib/data';
  import { toast } from '#lib/stores/toast.svelte';
  import VBadge from '#lib/components/ui/primitives/VBadge.svelte';
  import VButton from '#lib/components/ui/primitives/VButton.svelte';
  import VSwitch from '#lib/components/ui/primitives/VSwitch.svelte';
  import { Check, Sparkles } from '@lucide/svelte';

  let annual = $state(true);

  const selectPlan = (name: string, price: number) => {
    if (price === 0) {
      toast.info('Current plan active', { description: `You are currently on the ${name} tier.` });
      return;
    }
    toast.success(`Switched to ${name} plan`, {
      description: `Billed ${annual ? 'annually' : 'monthly'} ($${price}/mo).`
    });
  };
</script>

<div class="vexa-page-enter space-y-8">
  <div class="mx-auto max-w-xl space-y-3 pt-2 text-center">
    <div
      class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium"
      style="border-color: var(--border-color); background-color: var(--bg-card); color: var(--text-secondary)"
    >
      <Sparkles size={12} style="color: var(--primary)" />
      Transparent SaaS Licensing
    </div>
    <h1 class="text-2xl font-bold tracking-tight sm:text-3xl">Pricing Plans</h1>
    <p class="text-xs sm:text-sm" style="color: var(--text-secondary)">
      All plans include full SvelteKit + Svelte 5 source access, semantic design tokens, and lifetime updates.
    </p>
    <div class="flex items-center justify-center gap-3 pt-2 text-xs sm:text-sm">
      <span
        class={!annual ? 'font-semibold' : ''}
        style="color: {!annual ? 'var(--text-primary)' : 'var(--text-muted)'}"
      >
        Monthly
      </span>
      <VSwitch bind:checked={annual} ariaLabel="Toggle billing period" />
      <span
        class={annual ? 'font-semibold' : ''}
        style="color: {annual ? 'var(--text-primary)' : 'var(--text-muted)'}"
      >
        Annually
      </span>
      <VBadge variant="primary">Save 20%</VBadge>
    </div>
  </div>

  <div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
    {#each PRICING_PLANS as plan}
      <div
        class="flex flex-col justify-between p-6 {plan.popular ? 'vexa-card-hero' : 'vexa-card-interactive'}"
      >
        <div>
          <div class="flex items-center justify-between gap-2">
            <h2 class="text-base font-bold tracking-tight">{plan.name}</h2>
            {#if plan.popular}
              <VBadge variant="primary">Most Popular</VBadge>
            {/if}
          </div>
          <p class="mt-1 text-xs" style="color: var(--text-secondary)">{plan.subtitle}</p>

          <div
            class="my-6 flex items-baseline gap-1.5 border-b pb-6"
            style="border-color: var(--border-color)"
          >
            <span
              class="font-mono-num text-4xl font-bold tracking-tight"
              style={plan.popular ? 'color: var(--primary);' : ''}
            >
              ${annual ? plan.yearly : plan.monthly}
            </span>
            <span class="text-xs" style="color: var(--text-muted)">/month</span>
          </div>

          <ul class="space-y-3 text-xs">
            {#each plan.features as f}
              <li class="flex items-center gap-2.5">
                <span
                  class="flex h-4 w-4 shrink-0 items-center justify-center rounded-full"
                  style="background-color: var(--primary-soft); color: var(--primary)"
                >
                  <Check size={11} />
                </span>
                <span style="color: var(--text-secondary)">{f}</span>
              </li>
            {/each}
          </ul>
        </div>

        <VButton
          variant={plan.popular ? 'primary' : 'secondary'}
          size="md"
          class="mt-7 w-full"
          onclick={() => selectPlan(plan.name, annual ? plan.yearly : plan.monthly)}
        >
          {plan.monthly === 0 ? 'Your Current Plan' : `Upgrade to ${plan.name}`}
        </VButton>
      </div>
    {/each}
  </div>
</div>
