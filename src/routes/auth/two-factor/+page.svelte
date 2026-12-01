<script lang="ts">
  import { goto } from '$app/navigation';
  import { VexaValidationError } from '#lib/sdk';
  import { vexaClient } from '#lib/sdk/instance';
  import { toast } from '#lib/stores/toast.svelte';
  import { ShieldCheck } from '@lucide/svelte';
  import { VAlert, VAuthShell, VButton, VInput } from '#lib/components/ui';

  let useRecovery = $state(false);
  let otpCode = $state('');
  let recoveryCode = $state('');
  let loading = $state(false);
  let errorMsg = $state('');

  const verify = async (e: Event) => {
    e.preventDefault();
    loading = true;
    errorMsg = '';
    try {
      await vexaClient.auth.verifyTwoFactor(
        useRecovery ? { recovery_code: recoveryCode } : { code: otpCode }
      );
      toast.success('2FA verified', { description: 'TOTP challenge passed (`syathir-auth::totp`).' });
      goto('/dashboards/analytics');
    } catch (err) {
      errorMsg = err instanceof VexaValidationError ? err.message : 'Verification failed.';
    } finally {
      loading = false;
    }
  };
</script>

<VAuthShell
  title="Two-Factor Authentication"
  subtitle={useRecovery
    ? 'Enter one of your emergency 10-character recovery codes to regain access.'
    : 'Open your authenticator app and enter the 6-digit RFC 6238 TOTP code.'}
  brandLabel="syathir-auth"
>
  {#snippet logoIcon()}
    <ShieldCheck size={19} />
  {/snippet}

  {#if errorMsg}
    <VAlert variant="danger" description={errorMsg} />
  {/if}

  <form class="space-y-4" onsubmit={verify}>
    {#if !useRecovery}
      <VInput
        id="tfa-otp"
        bind:value={otpCode}
        label="6-Digit Authenticator Code"
        placeholder="123456"
        required
      />
    {:else}
      <VInput
        id="tfa-rec"
        bind:value={recoveryCode}
        label="Emergency Recovery Code"
        placeholder="ABCD-EFGH-12"
        required
      />
    {/if}

    <VButton type="submit" variant="primary" size="lg" block {loading}>
      {loading ? 'Verifying...' : 'Verify & Continue'}
    </VButton>
  </form>

  {#snippet footer()}
    <div class="flex items-center justify-between">
      <button
        type="button"
        class="cursor-pointer font-semibold"
        style="color: var(--primary)"
        onclick={() => {
          useRecovery = !useRecovery;
          errorMsg = '';
        }}
      >
        {useRecovery ? 'Use 6-digit authenticator code' : 'Use a recovery code instead'}
      </button>
      <a href="/auth/login" style="color: var(--text-muted)">Cancel</a>
    </div>
  {/snippet}
</VAuthShell>
