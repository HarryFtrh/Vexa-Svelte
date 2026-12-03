import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import VCheckbox from './VCheckbox.svelte';

describe('VCheckbox', () => {
  it('renders with role="checkbox", aria-checked, label, and description', () => {
    render(VCheckbox, {
      props: {
        checked: true,
        label: 'Accept terms',
        description: 'Required to create an account'
      }
    });

    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toBeTruthy();
    expect(checkbox.getAttribute('aria-checked')).toBe('true');
    expect(screen.getByText('Accept terms')).toBeTruthy();
    expect(screen.getByText('Required to create an account')).toBeTruthy();
  });

  it('toggles aria-checked on click and fires onchange callback', async () => {
    const onchange = vi.fn();
    render(VCheckbox, {
      props: {
        checked: false,
        label: 'Subscribe',
        onchange
      }
    });

    const checkbox = screen.getByRole('checkbox');
    expect(checkbox.getAttribute('aria-checked')).toBe('false');

    await fireEvent.click(checkbox);
    expect(checkbox.getAttribute('aria-checked')).toBe('true');
    expect(onchange).toHaveBeenCalledWith(true);

    await fireEvent.click(checkbox);
    expect(checkbox.getAttribute('aria-checked')).toBe('false');
    expect(onchange).toHaveBeenCalledWith(false);
  });

  it('blocks toggling when disabled', async () => {
    const onchange = vi.fn();
    render(VCheckbox, {
      props: {
        checked: false,
        label: 'Read-only option',
        disabled: true,
        onchange
      }
    });

    const checkbox = screen.getByRole('checkbox') as HTMLButtonElement;
    expect(checkbox.disabled).toBe(true);

    await fireEvent.click(checkbox);
    expect(checkbox.getAttribute('aria-checked')).toBe('false');
    expect(onchange).not.toHaveBeenCalled();
  });
});
