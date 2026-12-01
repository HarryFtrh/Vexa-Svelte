<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { VexaValidationError } from '#lib/sdk';
  import { vexaClient } from '#lib/sdk/instance';
  import { toast } from '#lib/stores/toast.svelte';
  import { KeyRound } from '@lucide/svelte';
  import { VAlert, VAuthShell, VButton, VInput } from '#lib/components/ui';

  let email = $state(page.url.searchParams.get('email') || 'harry@vexa.dev');
  let token = $state(page.url.searchParams.get('token') || 'rst_vexa_demo_token');
  let password = $state('');
  let passwordConfirmation = $state('');
  let loading = $state(false);
  let errorMsg = $state('');
  let fieldErrors = $state<Record<string, string[]>>({});

  const submitReset = async (e: Event) => {
    e.preventDefault();
    loading = true;
    errorMsg = '';
    fieldErrors = {};
    try {
      await vexaClient.auth.resetPassword({
        token,
        email,
        password,
        password_confirmation: passwordConfirmation
      });
      toast.success('Password updated', { description: 'You can now sign in with your new password.' });
      goto('/auth/login');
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
  brandLabel="Vexa Auth"
>
  {#snippet logoIcon()}
    <KeyRound size={18} />
  {/snippet}

  {#if errorMsg}
    <VAlert variant="danger" description={errorMsg} />
  {/if}

  <form class="space-y-4" onsubmit={submitReset}>
    <VInput id="rst-email" bind:value={email} label="Account Email" type="email" required />
    <VInput id="rst-token" bind:value={token} label="Reset Token" required />
    <VInput
      id="rst-pass"
      bind:value={password}
      label="New Password (min. 8 chars)"
      type="password"
      placeholder="••••••••"
      required
      error={fieldErrors.password}
    />
    <VInput
      id="rst-confirm"
      bind:value={passwordConfirmation}
      label="Confirm New Password"
      type="password"
      placeholder="••••••••"
      required
      error={fieldErrors.password_confirmation}
    />
    <VButton type="submit" variant="primary" size="lg" block {loading}>
      {loading ? 'Updating password...' : 'Reset Password'}
    </VButton>
  </form>

  {#snippet footer()}
    <a href="/auth/login" class="font-semibold" style="color: var(--primary)">Back to sign in</a>
  {/snippet}
</VAuthShell>
