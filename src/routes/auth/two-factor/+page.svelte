<script lang="ts">
  import { goto } from '$app/navigation';
  import { withBase } from '#lib/utils/paths';
  import { VexaValidationError } from '#lib/sdk';
  import { vexaClient } from '#lib/sdk/instance';
  import { validateTwoFactor } from '#lib/utils/validation';
  import { ShieldCheck } from '@lucide/svelte';
  import { VAlert, VAuthShell, VButton, VCopyButton, VInput, VOtpInput, VQrCode } from '#lib/components/ui';

  const TOTP_SECRET = 'JBSWY3DPEHPK3PXP';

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
      goto(withBase('/dashboards/analytics'));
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
    <ShieldCheck size={17} />
  {/snippet}

  {#if errorMsg}
    <VAlert variant="danger" description={errorMsg} />
  {/if}

  {#if !useRecovery}
    <div class="border-border/80 bg-card flex flex-col items-center gap-3.5 rounded-2xl border p-5 shadow-xs">
      <VQrCode value={`otpauth://totp/Vexa:harry@vexa.dev?secret=${TOTP_SECRET}&issuer=Vexa`} size={132} />
      <div
        class="border-border/70 bg-subtle/70 flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2"
      >
        <div class="min-w-0">
          <p class="text-muted text-[10px] font-medium tracking-wider uppercase">Setup Secret Key</p>
          <p class="text-foreground truncate font-mono text-xs font-semibold">JBSW Y3DP EHPK 3PXP</p>
        </div>
        <VCopyButton value={TOTP_SECRET} label="Copy" size="xs" />
      </div>
    </div>
  {/if}

  <form class="space-y-4" novalidate onsubmit={verify}>
    {#if !useRecovery}
      <div class="flex flex-col items-center gap-2">
        <span class="text-secondary text-xs font-medium">6-Digit Authenticator Code</span>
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
        class="text-primary cursor-pointer font-semibold hover:underline"
        onclick={() => {
          useRecovery = !useRecovery;
          errorMsg = '';
          fieldErrors = {};
        }}
      >
        {useRecovery ? 'Use 6-digit authenticator code' : 'Use a recovery code instead'}
      </button>
      <a class="text-muted hover:text-foreground transition-colors" href={withBase('/auth/login')}>
        Cancel
      </a>
    </div>
  {/snippet}
</VAuthShell>
