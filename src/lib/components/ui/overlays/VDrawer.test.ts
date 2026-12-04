import { createRawSnippet } from 'svelte';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import VDrawer from './VDrawer.svelte';

const bodySnippet = (text: string) =>
  createRawSnippet(() => ({
    render: () => `<p>${text}</p>`
  }));

const footerSnippet = (text: string) =>
  createRawSnippet(() => ({
    render: () => `<button type="button">${text}</button>`
  }));

describe('VDrawer', () => {
  it('does not render when open is false', () => {
    render(VDrawer, {
      props: {
        open: false,
        title: 'Inspect Member',
        children: bodySnippet('Hidden body')
      }
    });

    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('renders accessible dialog with aria-labelledby, aria-describedby, and slots when open', () => {
    render(VDrawer, {
      props: {
        open: true,
        title: 'Inspect Member',
        description: 'View role and audit trail.',
        side: 'left',
        size: 'lg',
        children: bodySnippet('Member details'),
        footer: footerSnippet('Save')
      }
    });

    const dialog = screen.getByRole('dialog');
    const titleId = dialog.getAttribute('aria-labelledby');
    const descId = dialog.getAttribute('aria-describedby');
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(titleId).toBeTruthy();
    expect(descId).toBeTruthy();
    expect(document.getElementById(titleId!)?.textContent).toBe('Inspect Member');
    expect(document.getElementById(descId!)?.textContent).toBe('View role and audit trail.');
    expect(screen.getByText('Member details')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Save' })).toBeTruthy();
  });

  it('closes on close button click and Escape key', async () => {
    const { unmount } = render(VDrawer, {
      props: {
        open: true,
        title: 'Settings Drawer',
        children: bodySnippet('Drawer content')
      }
    });

    await fireEvent.click(screen.getByRole('button', { name: 'Close drawer' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    unmount();

    render(VDrawer, {
      props: {
        open: true,
        title: 'Escape Drawer',
        children: bodySnippet('Press Escape')
      }
    });

    expect(screen.getByRole('dialog')).toBeTruthy();
    await fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
