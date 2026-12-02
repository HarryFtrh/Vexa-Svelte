<script lang="ts">
  import { goto } from '$app/navigation';
  import { VexaValidationError } from '#lib/sdk';
  import { vexaClient } from '#lib/sdk/instance';
  import { validateTwoFactor } from '#lib/utils/validation';
  import { toast } from '#lib/stores/toast.svelte';
  import { ShieldCheck } from '@lucide/svelte';
  import { VAlert, VAuthShell, VButton, VInput, VOtpInput, VQrCode } from '#lib/components/ui';

  let useRecovery = $state(false);
  let otpCode = $state('');
  let recoveryCode = $state('');
  let loading = $state(false);
  let errorMsg = $state('');
  let fieldErrors = $state<Record<string, string[]>>({});

  const verify = async (e: Event) => {
    e.preventDefault();
    errorMsg = '';
    fieldErrors = {};
    if (!useRecovery) {
      const check = validateTwoFactor({ code: otpCode });
      if (!check.ok) {
        fieldErrors = check.errors;
        return;
      }
    } else if (recoveryCode.trim().length < 6) {
      fieldErrors = { recovery: ['Enter a valid recovery code.'] };
      return;
    }
    loading = true;
    try {
      await vexaClient.auth.verifyTwoFactor(
        useRecovery ? { recovery_code: recoveryCode } : { code: otpCode }
      );
      toast.success('2FA verified', { description: 'TOTP challenge verified successfully.' });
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
  brandLabel="Vexa"
>
  {#snippet logoIcon()}
    <ShieldCheck size={16} />
  {/snippet}

  {#if errorMsg}
    <VAlert variant="danger" description={errorMsg} />
  {/if}

  {#if !useRecovery}
    <div
      class="flex flex-col items-center gap-2 rounded-xl border p-4"
      style="border-color: var(--border-color); background-color: var(--bg-subtle)"
    >
      <VQrCode
        value="otpauth://totp/Vexa:harry@vexa.dev?secret=JBSWY3DPEHPK3PXP&issuer=Vexa"
        size={124}
        caption="Secret: JBSW Y3DP EHPK 3PXP"
      />
    </div>
  {/if}

  <form class="space-y-4" novalidate onsubmit={verify}>
    {#if !useRecovery}
      <div class="flex flex-col items-center gap-2">
        <span class="text-xs font-medium" style="color: var(--text-secondary)">
          6-Digit Authenticator Code
        </span>
        <VOtpInput bind:value={otpCode} error={fieldErrors.code?.[0] ?? ''} />
      </div>
    {:else}
      <VInput
        bind:value={recoveryCode}
        label="Emergency Recovery Code"
        floating
        required
        error={fieldErrors.recovery}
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
          fieldErrors = {};
        }}
      >
        {useRecovery ? 'Use 6-digit authenticator code' : 'Use a recovery code instead'}
      </button>
      <a href="/auth/login" style="color: var(--text-muted)">Cancel</a>
    </div>
  {/snippet}
</VAuthShell>
