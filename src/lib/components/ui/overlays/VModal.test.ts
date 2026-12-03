import { createRawSnippet } from 'svelte';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import VModal from './VModal.svelte';

const bodySnippet = (text: string) =>
  createRawSnippet(() => ({
    render: () => `<p>${text}</p>`
  }));

const footerSnippet = (text: string) =>
  createRawSnippet(() => ({
    render: () => `<button type="button">${text}</button>`
  }));

describe('VModal', () => {
  it('does not render dialog when open is false', () => {
    render(VModal, {
      props: {
        open: false,
        title: 'Create Workspace',
        children: bodySnippet('Hidden body')
      }
    });

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryByText('Create Workspace')).toBeNull();
  });

  it('renders title, description, children, and footer when open is true', () => {
    render(VModal, {
      props: {
        open: true,
        title: 'Invite Member',
        description: 'Send an invitation link by email.',
        children: bodySnippet('Member form fields'),
        footer: footerSnippet('Send Invite')
      }
    });

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeTruthy();
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(screen.getByText('Invite Member')).toBeTruthy();
    expect(screen.getByText('Send an invitation link by email.')).toBeTruthy();
    expect(screen.getByText('Member form fields')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Send Invite' })).toBeTruthy();
  });

  it('closes dialog when close button is clicked or Escape is pressed', async () => {
    const { unmount } = render(VModal, {
      props: {
        open: true,
        title: 'Confirm Action',
        children: bodySnippet('Are you sure?')
      }
    });

    const closeBtn = screen.getByRole('button', { name: 'Close dialog' });
    await fireEvent.click(closeBtn);
    expect(screen.queryByRole('dialog')).toBeNull();
    unmount();

    render(VModal, {
      props: {
        open: true,
        title: 'Escape Close',
        children: bodySnippet('Press Escape to dismiss')
      }
    });

    expect(screen.getByRole('dialog')).toBeTruthy();
    await fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
