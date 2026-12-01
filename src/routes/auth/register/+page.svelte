<script lang="ts">
  import { goto } from '$app/navigation';
  import { VAuthShell, VButton, VInput } from '#lib/components/ui';

  let name = $state('');
  let email = $state('');
  let password = $state('');

  const register = (e: Event) => {
    e.preventDefault();
    goto('/dashboards/analytics');
  };
</script>

<VAuthShell
  title="Create your workspace"
  subtitle="Start managing tenants, branches, and operations in seconds."
>
  <form class="space-y-4" onsubmit={register}>
    <VInput id="reg-name" bind:value={name} label="Full Name" placeholder="Harry Prasetyo" required />
    <VInput
      id="reg-email"
      bind:value={email}
      label="Work Email"
      type="email"
      placeholder="harry@vexa.dev"
      required
    />
    <VInput
      id="reg-pass"
      bind:value={password}
      label="Password"
      type="password"
      placeholder="••••••••"
      required
    />
    <VButton type="submit" variant="primary" size="lg" block>Create account</VButton>
  </form>

  {#snippet footer()}
    Already have an account?
    <a href="/auth/login" class="font-semibold" style="color: var(--primary)">Sign in instead</a>
  {/snippet}
</VAuthShell>
