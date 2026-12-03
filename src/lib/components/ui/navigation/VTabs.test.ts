import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import VTabs from './VTabs.svelte';

const ITEMS = [
  { value: 'overview', label: 'Overview', badge: 4 },
  { value: 'billing', label: 'Billing' },
  { value: 'audit', label: 'Audit Log', disabled: true }
];

describe('VTabs', () => {
  it('renders tablist and tabs with accurate aria-selected and badge', () => {
    render(VTabs, {
      props: {
        value: 'overview',
        items: ITEMS
      }
    });

    expect(screen.getByRole('tablist')).toBeTruthy();
    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(3);
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(tabs[1].getAttribute('aria-selected')).toBe('false');
    expect(screen.getByText('4')).toBeTruthy();
  });

  it('updates selection and fires onchange when clicking another tab', async () => {
    const onchange = vi.fn();
    render(VTabs, {
      props: {
        value: 'overview',
        items: ITEMS,
        onchange
      }
    });

    const billingTab = screen.getByRole('tab', { name: 'Billing' });
    await fireEvent.click(billingTab);

    expect(billingTab.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('tab', { name: /Overview/ }).getAttribute('aria-selected')).toBe('false');
    expect(onchange).toHaveBeenCalledWith('billing');
  });

  it('prevents clicking disabled tabs', async () => {
    const onchange = vi.fn();
    render(VTabs, {
      props: {
        value: 'overview',
        items: ITEMS,
        onchange
      }
    });

    const disabledTab = screen.getByRole('tab', { name: 'Audit Log' }) as HTMLButtonElement;
    expect(disabledTab.disabled).toBe(true);

    await fireEvent.click(disabledTab);
    expect(disabledTab.getAttribute('aria-selected')).toBe('false');
    expect(onchange).not.toHaveBeenCalled();
  });
});
