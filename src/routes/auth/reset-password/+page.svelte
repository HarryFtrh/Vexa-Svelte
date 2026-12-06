<script lang="ts">
  import { goto } from '$app/navigation';
  import { withBase } from '#lib/utils/paths';
  import { VexaValidationError } from '#lib/sdk';
  import { vexaClient } from '#lib/sdk/instance';
  import { validateResetPassword } from '#lib/utils/validation';
  import { toast } from '#lib/stores/toast.svelte';
  import { KeyRound } from '@lucide/svelte';
  import { VAlert, VAuthShell, VButton, VInput } from '#lib/components/ui';

  let email = $state('harry@vexa.dev');
  let token = $state('rst_vexa_demo_token');
  let password = $state('');
  let passwordConfirmation = $state('');
  let loading = $state(false);
  let errorMsg = $state('');
  let fieldErrors = $state<Record<string, string[]>>({});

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
      toast.success('Password updated', { description: 'You can now sign in with your new password.' });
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
  subtitle="Minimum 8 characters with uppercase, number, and symbol"
  brandLabel="Vexa"
>
  {#snippet logoIcon()}
    <KeyRound size={16} />
  {/snippet}

  {#if errorMsg}
    <VAlert variant="danger" description={errorMsg} />
  {/if}

  <form class="space-y-4" novalidate onsubmit={submitReset}>
    <VInput bind:value={email} label="Account Email" type="email" floating required />
    <VInput bind:value={token} label="Reset Token" floating required />
    <VInput
      bind:value={password}
      label="New Password (min. 8 chars)"
      type="password"
      floating
      required
      error={fieldErrors.password}
    />
    <VInput
      bind:value={passwordConfirmation}
      label="Confirm New Password"
      type="password"
      floating
      required
      error={fieldErrors.password_confirmation}
    />
    <VButton type="submit" variant="primary" size="lg" block {loading}>
      {loading ? 'Updating password...' : 'Reset Password'}
    </VButton>
  </form>

  {#snippet footer()}
    <a href={withBase('/auth/login')} class="text-primary font-semibold">Back to sign in</a>
  {/snippet}
</VAuthShell>
