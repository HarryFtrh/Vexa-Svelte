import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import VSwitch from './VSwitch.svelte';

describe('VSwitch', () => {
  it('renders with role="switch", aria-checked, and label', () => {
    render(VSwitch, {
      props: {
        checked: false,
        label: 'Email alerts'
      }
    });

    const toggle = screen.getByRole('switch', { name: 'Email alerts' });
    expect(toggle).toBeTruthy();
    expect(toggle.getAttribute('aria-checked')).toBe('false');
  });

  it('toggles checked state on click and fires onchange callback', async () => {
    const onchange = vi.fn();
    render(VSwitch, {
      props: {
        checked: false,
        label: 'Dark mode',
        onchange
      }
    });

    const toggle = screen.getByRole('switch', { name: 'Dark mode' });
    await fireEvent.click(toggle);

    expect(toggle.getAttribute('aria-checked')).toBe('true');
    expect(onchange).toHaveBeenCalledWith(true);

    await fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-checked')).toBe('false');
    expect(onchange).toHaveBeenCalledWith(false);
  });

  it('blocks toggling when disabled', async () => {
    const onchange = vi.fn();
    render(VSwitch, {
      props: {
        checked: false,
        label: 'Locked setting',
        disabled: true,
        onchange
      }
    });

    const toggle = screen.getByRole('switch', { name: 'Locked setting' }) as HTMLButtonElement;
    expect(toggle.disabled).toBe(true);

    await fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-checked')).toBe('false');
    expect(onchange).not.toHaveBeenCalled();
  });
});
