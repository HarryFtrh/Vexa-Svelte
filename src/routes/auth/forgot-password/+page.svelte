<script lang="ts">
  import { ArrowLeft, Sparkles } from '@lucide/svelte';
  import { VAlert, VAuthShell, VButton, VInput } from '#lib/components/ui';

  let email = $state('');
  let sent = $state(false);
</script>

<VAuthShell
  title="Forgot Password?"
  subtitle="Enter your email and we'll send you instructions to reset your password."
>
  {#snippet logoIcon()}
    <Sparkles size={18} />
  {/snippet}

  {#if sent}
    <VAlert variant="success" description="Reset link sent! Check your inbox." />
  {/if}

  <form
    class="space-y-4"
    onsubmit={(e) => {
      e.preventDefault();
      sent = true;
    }}
  >
    <VInput
      id="fp-email"
      bind:value={email}
      label="Email"
      type="email"
      placeholder="john@vexa.dev"
      required
    />
    <VButton type="submit" variant="primary" size="lg" block>Send Reset Link</VButton>
  </form>

  {#snippet footer()}
    <a
      href="/auth/login"
      class="inline-flex items-center justify-center gap-1.5 font-medium"
      style="color: var(--primary)"
    >
      <ArrowLeft size={14} /> Back to login
    </a>
  {/snippet}
</VAuthShell>
