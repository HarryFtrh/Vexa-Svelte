import { onDestroy, onMount } from 'svelte';
import { beforeNavigate } from '$app/navigation';

/**
 * Protect long ERP forms (SO, PO, Journal, Payroll) from accidental navigation or tab close
 * while `getIsDirty()` returns true.
 */
export function useUnsavedGuard(
  getIsDirty: () => boolean,
  message = 'You have unsaved changes. Leave this page anyway?'
) {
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
    if (!getIsDirty()) return;
    if (typeof window !== 'undefined' && !window.confirm(message)) {
      navigation.cancel();
    }
  });
}
