import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import VConfirmDialog from './VConfirmDialog.svelte';

describe('VConfirmDialog', () => {
  it('does not render alertdialog when open is false', () => {
    render(VConfirmDialog, {
      props: { open: false, title: 'Delete User?', onConfirm: vi.fn() }
    });

    expect(screen.queryByRole('alertdialog')).toBeNull();
  });

  it('renders centered SweetAlert-style dialog and invokes onConfirm', async () => {
    const onConfirm = vi.fn();
    render(VConfirmDialog, {
      props: {
        open: true,
        title: 'Delete User?',
        description: 'This action cannot be undone.',
        confirmText: 'Yes, Delete',
        cancelText: 'Keep',
        variant: 'danger',
        onConfirm
      }
    });

    const dialog = screen.getByRole('alertdialog');
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(screen.getByText('Delete User?')).toBeTruthy();
    expect(screen.getByText('This action cannot be undone.')).toBeTruthy();
    expect(dialog.querySelector('.vexa-swal-icon')).toBeTruthy();

    await fireEvent.click(screen.getByRole('button', { name: 'Yes, Delete' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('closes on Escape key press', async () => {
    render(VConfirmDialog, {
      props: { open: true, title: 'Proceed?', variant: 'primary', onConfirm: vi.fn() }
    });

    expect(screen.getByRole('alertdialog')).toBeTruthy();
    await fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });
});
