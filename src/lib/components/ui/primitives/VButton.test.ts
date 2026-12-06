import { createRawSnippet } from 'svelte';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import VButton from './VButton.svelte';

const textSnippet = (text: string) =>
  createRawSnippet(() => ({
    render: () => `<span>${text}</span>`
  }));

describe('VButton', () => {
  it('renders children and applies primary variant by default', () => {
    render(VButton, {
      props: {
        children: textSnippet('Save Changes')
      }
    });

    const btn = screen.getByRole('button', { name: 'Save Changes' });
    expect(btn).toBeTruthy();
    expect(btn.getAttribute('type')).toBe('button');
    expect(btn.className).toContain('vexa-btn-primary');
  });

  it('applies variant and size classes correctly', () => {
    render(VButton, {
      props: {
        variant: 'danger',
        size: 'lg',
        block: true,
        type: 'submit',
        children: textSnippet('Delete')
      }
    });

    const btn = screen.getByRole('button', { name: 'Delete' });
    expect(btn.getAttribute('type')).toBe('submit');
    expect(btn.className).toContain('bg-danger-soft');
    expect(btn.className).toContain('text-danger');
    expect(btn.className).toContain('text-sm');
    expect(btn.className).toContain('w-full');
  });

  it('disables button and shows spinner when loading is true', async () => {
    const onclick = vi.fn();
    render(VButton, {
      props: {
        loading: true,
        onclick,
        children: textSnippet('Submitting')
      }
    });

    const btn = screen.getByRole('button', { name: 'Submitting' }) as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
    expect(btn.querySelector('svg.animate-spin')).toBeTruthy();

    await fireEvent.click(btn);
    expect(onclick).not.toHaveBeenCalled();
  });

  it('invokes onclick callback when clicked and not disabled', async () => {
    const onclick = vi.fn();
    render(VButton, {
      props: {
        onclick,
        children: textSnippet('Continue')
      }
    });

    const btn = screen.getByRole('button', { name: 'Continue' });
    await fireEvent.click(btn);
    expect(onclick).toHaveBeenCalledTimes(1);
  });

  it('merges custom classes via cn() and overrides conflicting Tailwind utilities', () => {
    render(VButton, {
      props: {
        variant: 'secondary',
        class: 'bg-emerald-600 text-white',
        children: textSnippet('Confirm')
      }
    });

    const btn = screen.getByRole('button', { name: 'Confirm' });
    expect(btn.className).toContain('bg-emerald-600');
    expect(btn.className).toContain('text-white');
    expect(btn.className).not.toContain('bg-card');
    expect(btn.className).not.toContain('text-foreground');
  });

  it('supports inline feedback states (success, error) with optional stateLabel', () => {
    const { unmount } = render(VButton, {
      props: {
        state: 'success',
        stateLabel: 'Saved',
        children: textSnippet('Save Changes')
      }
    });
    const savedBtn = screen.getByRole('button', { name: 'Saved' });
    expect(savedBtn.className).toContain('bg-success-soft');
    unmount();

    render(VButton, {
      props: {
        state: 'error',
        stateLabel: 'Failed',
        children: textSnippet('Save Changes')
      }
    });
    const failedBtn = screen.getByRole('button', { name: 'Failed' });
    expect(failedBtn.className).toContain('bg-danger-soft');
  });
});
