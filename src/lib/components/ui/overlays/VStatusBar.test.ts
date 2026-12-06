import { createRawSnippet } from 'svelte';
import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import VStatusBar from './VStatusBar.svelte';

const retrySnippet = createRawSnippet(() => ({
  render: () => '<button type="button">Retry</button>'
}));

describe('VStatusBar', () => {
  it('renders status role, default label, and timestamp', () => {
    render(VStatusBar, {
      props: { status: 'saved', timestamp: '14:20' }
    });

    const bar = screen.getByRole('status');
    expect(bar.getAttribute('aria-live')).toBe('polite');
    expect(bar.textContent).toContain('All changes saved');
    expect(bar.textContent).toContain('14:20');
  });

  it('renders custom label and actions snippet for error recovery', () => {
    render(VStatusBar, {
      props: { status: 'error', label: 'Network timeout', actions: retrySnippet }
    });

    expect(screen.getByText('Network timeout')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Retry' })).toBeTruthy();
  });
});
