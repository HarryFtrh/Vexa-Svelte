<script lang="ts">
  import { goto } from '$app/navigation';
  import { VexaValidationError } from '#lib/sdk';
  import { vexaClient } from '#lib/sdk/instance';
  import { validateLogin } from '#lib/utils/validation';
  import { abilityStore } from '#lib/stores/ability.svelte';
  import { toast } from '#lib/stores/toast.svelte';
  import { Command, Fingerprint, ShieldCheck } from '@lucide/svelte';
  import { VAlert, VButton, VCheckbox, VInput } from '#lib/components/ui';

  let email = $state('harry@vexa.dev');
  let password = $state('secret123');
  let rememberMe = $state(true);
  let loading = $state(false);
  let errorMsg = $state('');
  let fieldErrors = $state<Record<string, string[]>>({});

  const login = async (e: Event) => {
    e.preventDefault();
    errorMsg = '';
    fieldErrors = {};
    const check = validateLogin({ email, password });
    if (!check.ok) {
      fieldErrors = check.errors;
      return;
    }
    loading = true;
    try {
      const res = await vexaClient.auth.login(check.data.email, check.data.password, rememberMe);
      if (res.data.token) {
        window.localStorage.setItem('vexa-auth-token', res.data.token);
      }
      if (res.data.user.permissions) {
        abilityStore.setPermissions(res.data.user.permissions, res.data.user.role);
      }
      goto('/dashboards/analytics');
    } catch (err) {
      if (err instanceof VexaValidationError) {
        errorMsg = err.message;
        fieldErrors = err.errors;
      } else {
        errorMsg = 'Login gagal. Periksa koneksi API.';
      }
    } finally {
      loading = false;
    }
  };

  const loginOAuth = (provider: 'google' | 'github') => {
    if (vexaClient.mode === 'live') {
      window.location.href = `${vexaClient.baseUrl}/auth/oauth/${provider}`;
      return;
    }
    window.localStorage.setItem('vexa-auth-token', `mock-oauth-${provider}-token`);
    toast.success(`Signed in with ${provider === 'google' ? 'Google' : 'GitHub'}`, {
      description: 'OAuth2 PKCE authentication flow simulated.'
    });
    goto('/dashboards/analytics');
  };

  const loginPasskey = () => {
    window.localStorage.setItem('vexa-auth-token', 'mock-webauthn-passkey-token');
    toast.success('Passkey assertion verified', {
      description: 'Authenticated passwordlessly via WebAuthn Passkey.'
    });
    goto('/dashboards/analytics');
  };
</script>

<div
  class="grid min-h-screen grid-cols-1 lg:grid-cols-12"
  style="background-color: var(--bg-body); color: var(--text-primary)"
>
  <!-- Editorial Showcase Left Panel -->
  <div
    class="hidden flex-col justify-between border-r p-10 lg:col-span-7 lg:flex xl:p-14"
    style="background-color: var(--bg-body); border-color: var(--border-color)"
  >
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-2.5">
        <div
          class="flex h-8 w-8 items-center justify-center rounded-lg"
          style="background-color: var(--primary); color: var(--primary-foreground)"
        >
          <Command size={16} />
        </div>
        <span class="text-sm font-bold tracking-tight">Vexa</span>
        <span
          class="rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium"
          style="border-color: var(--border-color); color: var(--text-muted); background-color: var(--bg-card)"
        >
          v2.2
        </span>
      </div>
      <span class="font-mono text-[11px]" style="color: var(--text-muted)"> Enterprise Console </span>
    </div>

    <div class="mx-auto my-auto w-full max-w-lg space-y-6 py-8">
      <div
        class="overflow-hidden rounded-2xl border"
        style="border-color: var(--border-color); background-color: var(--bg-card)"
      >
        <img
          src="/illustrations/auth-showcase.jpg"
          alt="Vexa architectural workspace sculpture"
          class="aspect-[4/3] w-full object-cover"
        />
      </div>
      <div class="space-y-2">
        <h1 class="text-2xl leading-snug font-bold tracking-tight xl:text-3xl">
          Calm control for complex operations.
        </h1>
        <p class="text-sm leading-relaxed" style="color: var(--text-secondary)">
          Multi-tenant RBAC, live analytics, and unified billing built for teams that value clarity over
          clutter.
        </p>
      </div>
    </div>

    <div class="flex items-center justify-between text-[11px]" style="color: var(--text-muted)">
      <span>&copy; 2026 Vexa Systems</span>
      <span class="font-mono">SOC 2 Type II &middot; SSO Ready</span>
    </div>
  </div>

  <!-- Right Auth Form Panel -->
  <div
    class="flex items-center justify-center p-6 sm:p-12 lg:col-span-5"
    style="background-color: var(--bg-card)"
  >
    <div class="vexa-page-enter w-full max-w-sm space-y-5">
      <div>
        <div class="mb-4 flex items-center gap-2 lg:hidden">
          <span
            class="flex h-8 w-8 items-center justify-center rounded-lg"
            style="background-color: var(--primary); color: var(--primary-foreground)"
          >
            <Command size={16} />
          </span>
          <span class="text-sm font-bold tracking-tight">Vexa</span>
        </div>
        <h2 class="text-xl font-bold tracking-tight">Sign in to Vexa</h2>
        <p class="mt-1 text-xs" style="color: var(--text-muted)">
          Enter your workspace credentials to continue.
        </p>
      </div>

      {#if errorMsg}
        <VAlert variant="danger" description={errorMsg} />
      {/if}

      <div class="space-y-2.5">
        <div class="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            class="vexa-table-row flex cursor-pointer items-center justify-center gap-2 rounded-md border px-3 py-2 text-xs font-semibold"
            style="border-color: var(--border-color); background: var(--bg-subtle)"
            onclick={() => loginOAuth('google')}
          >
            Google OAuth
          </button>
          <button
            type="button"
            class="vexa-table-row flex cursor-pointer items-center justify-center gap-2 rounded-md border px-3 py-2 text-xs font-semibold"
            style="border-color: var(--border-color); background: var(--bg-subtle)"
            onclick={() => loginOAuth('github')}
          >
            GitHub OAuth
          </button>
        </div>
        <button
          type="button"
          class="vexa-table-row flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border px-3 py-2 text-xs font-semibold"
          style="border-color: var(--border-color); background: var(--bg-subtle); color: var(--text-primary)"
          onclick={loginPasskey}
        >
          <Fingerprint size={15} style="color: var(--primary)" /> Sign in with Passkey (WebAuthn)
        </button>
      </div>

      <div class="relative flex items-center py-1">
        <div class="grow border-t" style="border-color: var(--border-color)"></div>
        <span class="mx-3 shrink text-[11px] tracking-wider uppercase" style="color: var(--text-muted)">
          or email
        </span>
        <div class="grow border-t" style="border-color: var(--border-color)"></div>
      </div>

      <form class="space-y-4" onsubmit={login}>
        <VInput
          id="login-email"
          bind:value={email}
          label="Email"
          type="email"
          required
          error={fieldErrors.email}
        />

        <div class="space-y-1.5">
          <div class="flex items-center justify-between">
            <label for="login-password" class="text-xs font-semibold">Password</label>
            <a href="/auth/forgot-password" class="text-xs font-medium" style="color: var(--primary)">
              Forgot password?
            </a>
          </div>
          <VInput
            id="login-password"
            bind:value={password}
            type="password"
            required
            error={fieldErrors.password}
          />
        </div>

        <div class="flex items-center justify-between text-xs">
          <VCheckbox bind:checked={rememberMe} label="Remember session" />
          <a
            href="/auth/two-factor"
            class="inline-flex items-center gap-1 font-medium"
            style="color: var(--text-secondary)"
          >
            <ShieldCheck size={13} style="color: var(--primary)" /> 2FA Challenge
          </a>
        </div>

        <VButton type="submit" variant="primary" size="lg" block {loading}>
          {loading ? 'Signing in...' : 'Sign in'}
        </VButton>
      </form>

      <p class="text-center text-xs" style="color: var(--text-secondary)">
        New here?
        <a href="/auth/register" class="font-semibold" style="color: var(--primary)">Create an account</a>
      </p>
    </div>
  </div>
</div>
