import { onDestroy, onMount } from 'svelte';

export interface SessionGuardOptions {
  /** Idle duration in milliseconds before locking screen (default 15 minutes). */
  idleTimeoutMs?: number;
  /** BroadcastChannel name for cross-tab logout/revoke sync. */
  channelName?: string;
  /** Called when another tab broadcasts a logout or session revoke event. */
  onRemoteLogout?: () => void;
  /** Called when the local session locks due to inactivity. */
  onIdleLock?: () => void;
}

const ACTIVITY_EVENTS = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart'] as const;

/**
 * Session Guard:
 * 1. Auto-locks the UI after `idleTimeoutMs` of inactivity (enterprise security compliance).
 * 2. Syncs logout / revoke-session events across all open browser tabs via BroadcastChannel.
 */
export function createSessionGuard(options: SessionGuardOptions = {}) {
  const idleTimeoutMs = options.idleTimeoutMs ?? 15 * 60 * 1000;
  const channelName = options.channelName ?? 'vexa-erp-session';

  let isLocked = $state(false);
  let lastActivityAt = $state(Date.now());
  let timer: ReturnType<typeof setTimeout> | null = null;
  let channel: BroadcastChannel | null = null;

  const resetTimer = () => {
    lastActivityAt = Date.now();
    if (timer) clearTimeout(timer);
    if (isLocked) return;
    timer = setTimeout(() => {
      isLocked = true;
      options.onIdleLock?.();
    }, idleTimeoutMs);
  };

  const lockNow = () => {
    if (timer) clearTimeout(timer);
    isLocked = true;
    channel?.postMessage({ type: 'LOCK' });
  };

  const unlock = () => {
    isLocked = false;
    resetTimer();
  };

  const broadcastLogout = () => {
    channel?.postMessage({ type: 'LOGOUT' });
  };

  onMount(() => {
    if (typeof window === 'undefined') return;
    ACTIVITY_EVENTS.forEach((evt) => window.addEventListener(evt, resetTimer, { passive: true }));
    resetTimer();

    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(channelName);
      channel.onmessage = (event) => {
        if (event.data?.type === 'LOGOUT') {
          options.onRemoteLogout?.();
        } else if (event.data?.type === 'LOCK') {
          isLocked = true;
        }
      };
    }
  });

  onDestroy(() => {
    if (timer) clearTimeout(timer);
    if (typeof window !== 'undefined') {
      ACTIVITY_EVENTS.forEach((evt) => window.removeEventListener(evt, resetTimer));
    }
    channel?.close();
    channel = null;
  });

  return {
    get isLocked() {
      return isLocked;
    },
    get lastActivityAt() {
      return lastActivityAt;
    },
    lockNow,
    unlock,
    broadcastLogout
  };
}

export const useSessionGuard = createSessionGuard;
