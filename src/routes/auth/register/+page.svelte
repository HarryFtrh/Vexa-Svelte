<script lang="ts">
  import { goto } from '$app/navigation';
  import { withBase } from '#lib/utils/paths';
  import { validateRegister } from '#lib/utils/validation';
  import { toast } from '#lib/stores/toast.svelte';
  import { VAuthShell, VButton, VInput } from '#lib/components/ui';

  let name = $state('');
  let email = $state('');
  let password = $state('');
  let fieldErrors = $state<Record<string, string[]>>({});

  const register = (e: Event) => {
    e.preventDefault();
    fieldErrors = {};
    const check = validateRegister({ name, email, password });
    if (!check.ok) {
      fieldErrors = check.errors;
      return;
    }
    toast.success('Workspace created', { description: `Welcome aboard, ${check.data.name}.` });
    goto(withBase('/dashboards/analytics'));
  };
</script>

<VAuthShell title="Create your account" subtitle="Get started with your workspace in a few seconds.">
  <form class="space-y-4" novalidate onsubmit={register}>
    <VInput bind:value={name} label="Full Name" floating required error={fieldErrors.name} />
    <VInput bind:value={email} label="Work Email" type="email" floating required error={fieldErrors.email} />
    <VInput
      bind:value={password}
      label="Password (min. 8 chars)"
      type="password"
      floating
      required
      error={fieldErrors.password}
    />
    <VButton type="submit" variant="primary" size="lg" block>Create account</VButton>
  </form>

  {#snippet footer()}
    Already have an account?
    <a href={withBase('/auth/login')} class="text-primary font-semibold">Sign in instead</a>
  {/snippet}
</VAuthShell>
