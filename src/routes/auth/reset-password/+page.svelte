<script lang="ts">
  import { goto } from '$app/navigation';
  import { withBase } from '#lib/utils/paths';
  import { VexaValidationError } from '#lib/sdk';
  import { vexaClient } from '#lib/sdk/instance';
  import { validateResetPassword } from '#lib/utils/validation';
  import { CheckCircle2 } from '@lucide/svelte';
  import { VAlert, VAuthShell, VButton, VInput } from '#lib/components/ui';

  let email = $state('harry@vexa.dev');
  let token = $state('rst_vexa_demo_token');
  let showTokenInput = $state(false);
  let password = $state('');
  let passwordConfirmation = $state('');
  let loading = $state(false);
  let errorMsg = $state('');
  let fieldErrors = $state<Record<string, string[]>>({});

  let strengthScore = $derived.by(() => {
    if (!password) return 0;
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) score += 1;
    return Math.min(4, Math.max(1, score));
  });

  const strengthMeta: Record<number, { label: string; bar: string; text: string }> = {
    1: { label: 'Weak', bar: 'bg-danger', text: 'text-danger' },
    2: { label: 'Fair', bar: 'bg-warning', text: 'text-warning' },
    3: { label: 'Good', bar: 'bg-info', text: 'text-info' },
    4: { label: 'Strong', bar: 'bg-success', text: 'text-success' }
  };

  let currentStrength = $derived(strengthScore > 0 ? strengthMeta[strengthScore] : null);

  const submitReset = async (e: Event) => {
    e.preventDefault();
    errorMsg = '';
    fieldErrors = {};
    const check = validateResetPassword({ password, confirm: passwordConfirmation });
    if (!check.ok) {
      fieldErrors = {
        password: check.errors.password ?? [],
        password_confirmation: check.errors.confirm ?? []
      };
      return;
    }
    loading = true;
    try {
      await vexaClient.auth.resetPassword({
        token,
        email,
        password: check.data.password,
        password_confirmation: check.data.confirm
      });
      goto(withBase('/auth/login'));
    } catch (err) {
      if (err instanceof VexaValidationError) {
        errorMsg = err.message;
        fieldErrors = err.errors;
      } else {
        errorMsg = 'Failed to reset password.';
      }
    } finally {
      loading = false;
    }
  };
</script>

<VAuthShell
  title="Set new password"
  subtitle="Minimum 8 characters with uppercase, number, and symbol."
  brandLabel="Vexa"
>
  {#if errorMsg}
    <VAlert variant="danger" description={errorMsg} />
  {/if}

  <form class="space-y-4" novalidate onsubmit={submitReset}>
    <VInput bind:value={email} label="Account Email" type="email" autocomplete="email" floating required />

    <div class="space-y-2.5">
      <div
        class="border-border bg-subtle/60 flex items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-xs"
      >
        <div class="flex min-w-0 items-center gap-2">
          <CheckCircle2 size={14} class="text-success shrink-0" />
          <span class="text-foreground truncate font-medium">Reset token verified</span>
        </div>
        <button
          type="button"
          class="text-primary shrink-0 cursor-pointer text-[11px] font-semibold hover:underline"
          onclick={() => {
            showTokenInput = !showTokenInput;
          }}
        >
          {showTokenInput ? 'Hide token' : 'Edit token'}
        </button>
      </div>
      {#if showTokenInput}
        <VInput bind:value={token} label="Reset Token" floating required />
      {/if}
    </div>

    <div class="space-y-2">
      <VInput
        bind:value={password}
        label="New Password (min. 8 chars)"
        type="password"
        revealable
        autocomplete="new-password"
        floating
        required
        error={fieldErrors.password}
      />
      {#if currentStrength}
        <div class="space-y-1.5 px-0.5">
          <div class="flex gap-1.5" aria-label="Password strength">
            {#each [1, 2, 3, 4] as segment (segment)}
              <div
                class="h-1.5 flex-1 rounded-full transition-colors duration-200 {segment <= strengthScore
                  ? currentStrength.bar
                  : 'bg-border/70'}"
              ></div>
            {/each}
          </div>
          <div class="flex items-center justify-between text-[11px]">
            <span class="text-muted">Password strength</span>
            <span class="font-semibold {currentStrength.text}">{currentStrength.label}</span>
          </div>
        </div>
      {/if}
    </div>

    <VInput
      bind:value={passwordConfirmation}
      label="Confirm New Password"
      type="password"
      revealable
      autocomplete="new-password"
      floating
      required
      error={fieldErrors.password_confirmation}
    />
    <VButton type="submit" variant="primary" size="lg" block {loading}>
      {loading ? 'Updating password...' : 'Reset password'}
    </VButton>
  </form>

  {#snippet footer()}
    <a href={withBase('/auth/login')} class="text-primary font-medium hover:underline">Back to sign in</a>
  {/snippet}
</VAuthShell>
