import { onDestroy, onMount } from 'svelte';
import { beforeNavigate, goto } from '$app/navigation';
import { dialog } from './dialog.svelte';

export interface UnsavedGuardOptions {
  title?: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
}

/**
 * Protect long forms from accidental navigation or tab close while `getIsDirty()` returns true.
 * Uses Vexa's `dialog.confirm(...)` modal for in-app navigation (matching Vue's `useUnsavedGuard`).
 */
export function useUnsavedGuard(getIsDirty: () => boolean, options: string | UnsavedGuardOptions = {}) {
  const opts: UnsavedGuardOptions = typeof options === 'string' ? { description: options } : options;
  let allowNextNavigation = false;

  const handleBeforeUnload = (e: BeforeUnloadEvent) => {
    if (!getIsDirty()) return;
    e.preventDefault();
    e.returnValue = '';
  };

  onMount(() => {
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', handleBeforeUnload);
    }
  });

  onDestroy(() => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    }
  });

  beforeNavigate((navigation) => {
    if (allowNextNavigation || !getIsDirty()) {
      allowNextNavigation = false;
      return;
    }

    const targetUrl = navigation.to?.url;
    if (!targetUrl) return;

    navigation.cancel();
    void dialog
      .confirm({
        title: opts.title ?? 'Discard unsaved changes?',
        description:
          opts.description ?? 'You have unsaved edits on this document. Leaving now will lose your changes.',
        tone: 'warning',
        confirmText: opts.confirmText ?? 'Leave & Discard',
        cancelText: opts.cancelText ?? 'Stay Here'
      })
      .then((confirmed) => {
        if (confirmed) {
          allowNextNavigation = true;
          void goto(targetUrl);
        }
      });
  });
}
