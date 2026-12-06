import { createRawSnippet } from 'svelte';
import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import VErrorPage from './VErrorPage.svelte';

const actionsSnippet = createRawSnippet(() => ({
  render: () => '<button type="button">Try again</button>'
}));

describe('VErrorPage', () => {
  it('renders status code, editorial illustration, copy, and action controls', () => {
    render(VErrorPage, {
      props: {
        code: '500',
        badge: 'Server Error',
        tone: 'danger',
        illustration: '/illustrations/error-500.webp',
        illustrationAlt: 'Server error illustration',
        title: 'Internal server error',
        description: 'Something went wrong on our end. Please try again in a moment.',
        actions: actionsSnippet
      }
    });

    expect(screen.getByText('500')).toBeTruthy();
    expect(screen.getByText('Server Error')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Internal server error');
    expect(screen.getByAltText('Server error illustration').getAttribute('src')).toBe(
      '/illustrations/error-500.webp'
    );
    expect(screen.getByRole('link', { name: /Back to Dashboard/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy();
  });
});
