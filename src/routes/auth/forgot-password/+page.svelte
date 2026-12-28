<script lang="ts">
  import { ArrowLeft, CheckCircle2, RotateCw, Sparkles } from '@lucide/svelte';
  import { withBase } from '#lib/utils/paths';
  import { validateForgotPassword } from '#lib/utils/validation';
  import { VAuthShell, VButton, VInput } from '#lib/components/ui';

  let email = $state('');
  let sent = $state(false);
  let resendCount = $state(0);
  let fieldErrors = $state<Record<string, string[]>>({});

  const submit = (e: Event) => {
    e.preventDefault();
    sent = false;
    fieldErrors = {};
    const check = validateForgotPassword({ email });
    if (!check.ok) {
      fieldErrors = check.errors;
      return;
    }
    sent = true;
    resendCount = 0;
  };

  const resend = () => {
    resendCount += 1;
  };
</script>

<VAuthShell
  title="Forgot Password?"
  subtitle="Enter your email and we'll send you instructions to reset your password."
>
  {#snippet logoIcon()}
    <Sparkles size={17} />
  {/snippet}

  {#if sent}
    <div class="border-success/30 bg-success-soft/60 space-y-3 rounded-2xl border p-4">
      <div class="flex items-start gap-3">
        <span
          class="bg-success/15 text-success mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
        >
          <CheckCircle2 size={16} />
        </span>
        <div class="min-w-0 space-y-1">
          <p class="text-foreground text-xs font-semibold">Reset instructions sent</p>
          <p class="text-secondary text-xs leading-relaxed">
            We sent a password reset link to <span class="text-foreground font-medium">{email}</span>.
            {#if resendCount > 0}
              <span class="text-success font-medium"> Resent ({resendCount})!</span>
            {/if}
          </p>
        </div>
      </div>
      <div class="flex items-center justify-between gap-2 pt-1">
        <VButton type="button" variant="secondary" size="xs" onclick={resend}>
          <RotateCw size={12} /> Resend email
        </VButton>
        <button
          type="button"
          class="text-muted hover:text-foreground cursor-pointer text-[11px] font-medium transition-colors"
          onclick={() => {
            sent = false;
          }}
        >
          Use another email
        </button>
      </div>
    </div>
  {/if}

  <form class="space-y-4" novalidate onsubmit={submit}>
    <VInput bind:value={email} label="Work Email" type="email" floating required error={fieldErrors.email} />
    <VButton type="submit" variant="primary" size="lg" block>Send Reset Link</VButton>
  </form>

  {#snippet footer()}
    <a
      href={withBase('/auth/login')}
      class="text-primary inline-flex items-center justify-center gap-1.5 font-semibold hover:underline"
    >
      <ArrowLeft size={14} /> Back to login
    </a>
  {/snippet}
</VAuthShell>
