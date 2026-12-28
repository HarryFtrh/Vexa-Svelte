import { createRawSnippet } from 'svelte';
import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import VErrorPage from './VErrorPage.svelte';

const actionsSnippet = createRawSnippet(() => ({
  render: () => '<button type="button">Try again</button>'
}));

const footerSnippet = createRawSnippet(() => ({
  render: () => '<a href="mailto:support@vexa.dev">Contact support</a>'
}));

describe('VErrorPage', () => {
  it('renders status code, calm copy, action controls, and optional footer', () => {
    render(VErrorPage, {
      props: {
        code: '500',
        title: 'Something went wrong',
        description: 'An unexpected error happened on our side. It has been logged automatically.',
        actions: actionsSnippet,
        footer: footerSnippet
      }
    });

    expect(screen.getByText('500')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Something went wrong');
    expect(screen.getByRole('link', { name: /Back to dashboard/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Contact support' })).toBeTruthy();
  });
});
