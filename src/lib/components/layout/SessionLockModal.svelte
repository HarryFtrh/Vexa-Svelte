<script lang="ts">
  import { onMount } from 'svelte';
  import { withBase } from '#lib/utils/paths';
  import { trapFocus } from '#lib/utils/focusTrap';
  import { portal } from '#lib/utils/portal';
  import { VButton, VInput } from '#lib/components/ui';
  import { Lock, LogOut } from '@lucide/svelte';

  let {
    open = $bindable(false),
    userName = 'Harry',
    userEmail = 'harry@vexa.dev',
    userInitials = 'HA'
  }: {
    open?: boolean;
    userName?: string;
    userEmail?: string;
    userInitials?: string;
  } = $props();

  let password = $state('');
  let error = $state('');
  let panelEl = $state<HTMLElement | null>(null);

  $effect(() => {
    if (!open || !panelEl) return;
    return trapFocus(panelEl);
  });

  const handleLockEvent = () => {
    password = '';
    error = '';
    open = true;
  };

  onMount(() => {
    window.addEventListener('vexa:session-lock', handleLockEvent);
    return () => window.removeEventListener('vexa:session-lock', handleLockEvent);
  });

  const unlock = (e: Event) => {
    e.preventDefault();
    if (!password.trim()) {
      error = 'Please enter your password to unlock.';
      return;
    }
    password = '';
    error = '';
    open = false;
  };
</script>

{#if open}
  <div
    {@attach portal()}
    role="dialog"
    aria-modal="true"
    aria-labelledby="vexa-session-lock-title"
    tabindex="-1"
    class="vexa-backdrop-in fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-md"
  >
    <div
      bind:this={panelEl}
      tabindex="-1"
      class="vexa-modal-in bg-card text-foreground border-border shadow-popover w-full max-w-sm overflow-hidden rounded-2xl border p-6 focus:outline-none"
    >
      <div class="flex flex-col items-center text-center">
        <div
          class="bg-primary text-primary-foreground shadow-brand flex h-12 w-12 items-center justify-center rounded-xl font-mono text-sm font-bold"
        >
          {userInitials}
        </div>
        <h2 id="vexa-session-lock-title" class="mt-3 text-base font-bold tracking-tight">Session Locked</h2>
        <p class="text-secondary mt-1 text-xs font-medium">{userName}</p>
        <p class="text-muted text-[11px]">{userEmail}</p>
      </div>

      <form class="mt-5 space-y-4" novalidate onsubmit={unlock}>
        <VInput
          id="vexa-lock-password"
          bind:value={password}
          label="Password"
          type="password"
          required
          validateOnBlur={false}
          {error}
        />

        <VButton type="submit" variant="primary" size="md" block>
          <Lock size={14} /> Unlock Session
        </VButton>
      </form>

      <div class="border-border mt-4 flex items-center justify-center border-t pt-3.5">
        <a
          href={withBase('/auth/login')}
          class="text-muted hover:text-danger inline-flex items-center gap-1.5 text-xs font-medium transition"
          onclick={() => (open = false)}
        >
          <LogOut size={13} /> Sign out
        </a>
      </div>
    </div>
  </div>
{/if}
