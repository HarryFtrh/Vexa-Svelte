import { createRawSnippet } from 'svelte';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import VAlert from './VAlert.svelte';

const bodySnippet = (text: string) =>
  createRawSnippet(() => ({
    render: () => `<p>${text}</p>`
  }));

describe('VAlert', () => {
  it('renders with role="alert", title, description, and optional children', () => {
    render(VAlert, {
      props: {
        title: 'Deployment Ready',
        description: 'All checks passed.',
        children: bodySnippet('Release v2.15.0 is queued.')
      }
    });

    const alert = screen.getByRole('alert');
    expect(alert).toBeTruthy();
    expect(screen.getByText('Deployment Ready')).toBeTruthy();
    expect(screen.getByText('All checks passed.')).toBeTruthy();
    expect(screen.getByText('Release v2.15.0 is queued.')).toBeTruthy();
    expect(alert.className).toContain('bg-info-soft');
  });

  it('applies variant classes for success, warning, and danger', () => {
    const { unmount } = render(VAlert, {
      props: { variant: 'success', title: 'Saved' }
    });
    expect(screen.getByRole('alert').className).toContain('bg-success-soft');
    unmount();

    const { unmount: unmountWarn } = render(VAlert, {
      props: { variant: 'warning', title: 'Caution' }
    });
    expect(screen.getByRole('alert').className).toContain('bg-warning-soft');
    unmountWarn();

    render(VAlert, {
      props: { variant: 'danger', title: 'Error' }
    });
    expect(screen.getByRole('alert').className).toContain('bg-danger-soft');
  });

  it('hides alert when dismissible button is clicked', async () => {
    render(VAlert, {
      props: {
        title: 'Heads up',
        dismissible: true
      }
    });

    expect(screen.getByRole('alert')).toBeTruthy();
    const dismissBtn = screen.getByRole('button', { name: 'Dismiss alert' });
    await fireEvent.click(dismissBtn);

    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('merges custom class overrides via cn()', () => {
    render(VAlert, {
      props: {
        variant: 'info',
        title: 'Notice',
        class: 'bg-emerald-600 rounded-xl'
      }
    });

    const alert = screen.getByRole('alert');
    expect(alert.className).toContain('bg-emerald-600');
    expect(alert.className).toContain('rounded-xl');
    expect(alert.className).not.toContain('bg-info-soft');
    expect(alert.className).not.toContain('rounded-lg');
  });
});
