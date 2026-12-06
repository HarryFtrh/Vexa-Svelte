import { fireEvent, render, screen } from '@testing-library/svelte';
import { tick } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import VDialogHost from './VDialogHost.svelte';
import { dialog, dialogStore } from '#lib/stores/dialog.svelte';

afterEach(() => {
  while (dialogStore.queue.length > 0) dialogStore.cancelActive();
  vi.useRealTimers();
});

describe('VDialogHost', () => {
  it('renders SweetAlert-style confirm dialog and resolves true', async () => {
    render(VDialogHost);

    const promise = dialog.confirm({
      title: 'Revoke Token?',
      description: 'API clients using this token will lose access.',
      tone: 'danger',
      confirmText: 'Revoke'
    });
    await tick();

    const modal = screen.getByRole('alertdialog');
    expect(screen.getByText('Revoke Token?')).toBeTruthy();
    expect(modal.querySelector('.vexa-swal-icon')).toBeTruthy();

    await fireEvent.click(screen.getByRole('button', { name: 'Revoke' }));
    expect(await promise).toBe(true);
    await tick();
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });

  it('enforces requireText typed confirmation guard before enabling submit', async () => {
    render(VDialogHost);

    const promise = dialog.confirm({
      title: 'Delete Workspace?',
      tone: 'danger',
      confirmText: 'Delete Forever',
      requireText: 'DELETE'
    });
    await tick();

    const confirmBtn = screen.getByRole('button', { name: 'Delete Forever' }) as HTMLButtonElement;
    expect(confirmBtn.disabled).toBe(true);

    const input = screen.getByPlaceholderText('DELETE');
    await fireEvent.input(input, { target: { value: 'DELETE' } });
    await tick();
    expect(confirmBtn.disabled).toBe(false);

    await fireEvent.click(confirmBtn);
    expect(await promise).toBe(true);
  });

  it('resolves prompt value and supports timer auto-close', async () => {
    render(VDialogHost);

    const promptPromise = dialog.prompt({
      title: 'Rename File',
      defaultValue: 'report.pdf',
      confirmText: 'Save'
    });
    await tick();

    const input = screen.getByDisplayValue('report.pdf');
    await fireEvent.input(input, { target: { value: 'q4-report.pdf' } });
    await fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await promptPromise).toBe('q4-report.pdf');

    vi.useFakeTimers();
    const timerPromise = dialog.alert({
      title: 'Auto Saved',
      tone: 'success',
      timer: 1500
    });
    await tick();
    expect(screen.getByRole('alertdialog')).toBeTruthy();

    vi.advanceTimersByTime(1500);
    await timerPromise;
    await tick();
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });
});
