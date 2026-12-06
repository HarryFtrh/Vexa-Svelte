<script lang="ts">
  import { ArrowLeft, Sparkles } from '@lucide/svelte';
  import { withBase } from '#lib/utils/paths';
  import { validateForgotPassword } from '#lib/utils/validation';
  import { VAlert, VAuthShell, VButton, VInput } from '#lib/components/ui';

  let email = $state('');
  let sent = $state(false);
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
  };
</script>

<VAuthShell
  title="Forgot Password?"
  subtitle="Enter your email and we'll send you instructions to reset your password."
>
  {#snippet logoIcon()}
    <Sparkles size={16} />
  {/snippet}

  {#if sent}
    <VAlert variant="success" description="Reset link sent! Check your inbox." />
  {/if}

  <form class="space-y-4" novalidate onsubmit={submit}>
    <VInput bind:value={email} label="Work Email" type="email" floating required error={fieldErrors.email} />
    <VButton type="submit" variant="primary" size="lg" block>Send Reset Link</VButton>
  </form>

  {#snippet footer()}
    <a
      href={withBase('/auth/login')}
      class="text-primary inline-flex items-center justify-center gap-1.5 font-medium"
    >
      <ArrowLeft size={14} /> Back to login
    </a>
  {/snippet}
</VAuthShell>
