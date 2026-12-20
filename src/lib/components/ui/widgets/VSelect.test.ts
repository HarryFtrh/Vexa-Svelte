import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import VSelect from './VSelect.svelte';

const OPTIONS = [
  { value: 'starter', label: 'Starter Plan' },
  { value: 'pro', label: 'Pro Plan' },
  { value: 'enterprise', label: 'Enterprise Plan' }
];

describe('VSelect', () => {
  it('renders floating label by default when no value is selected and supports floating={false} opt-out', () => {
    const { container, unmount } = render(VSelect, {
      props: {
        id: 'plan-select',
        label: 'Subscription Plan',
        placeholder: 'Choose a plan',
        value: '',
        options: OPTIONS
      }
    });

    const floatingLabel = container.querySelector('.vexa-floating-label');
    expect(floatingLabel).toBeTruthy();
    expect(floatingLabel?.textContent?.trim()).toBe('Subscription Plan');
    expect(floatingLabel?.getAttribute('data-floated')).toBe('false');
    const trigger = screen.getByRole('combobox');
    expect(trigger.textContent?.trim()).toBe('');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('listbox')).toBeNull();
    unmount();

    const { container: staticContainer } = render(VSelect, {
      props: {
        id: 'plan-select-static',
        label: 'Subscription Plan',
        placeholder: 'Choose a plan',
        value: '',
        floating: false,
        options: OPTIONS
      }
    });

    expect(staticContainer.querySelector('.vexa-floating-label')).toBeNull();
    expect(screen.getByText('Subscription Plan')).toBeTruthy();
    expect(screen.getByRole('combobox').textContent).toContain('Choose a plan');
  });

  it('opens options menu on trigger click, selects option, and fires onchange', async () => {
    const onchange = vi.fn();
    render(VSelect, {
      props: {
        value: '',
        placeholder: 'Choose a plan',
        options: OPTIONS,
        onchange
      }
    });

    const trigger = screen.getByRole('combobox');
    await fireEvent.click(trigger);

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('listbox')).toBeTruthy();

    const proOption = screen.getByRole('option', { name: 'Pro Plan' });
    await fireEvent.click(proOption);

    expect(onchange).toHaveBeenCalledWith('pro');
    expect(trigger.textContent).toContain('Pro Plan');
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('filters options when searchable is enabled and blocks opening when disabled', async () => {
    const { unmount } = render(VSelect, {
      props: {
        value: '',
        options: OPTIONS,
        searchable: true
      }
    });

    await fireEvent.click(screen.getByRole('combobox'));
    const searchInput = screen.getByPlaceholderText('Search...');
    await fireEvent.input(searchInput, { target: { value: 'enter' } });

    const visibleOptions = screen.getAllByRole('option');
    expect(visibleOptions).toHaveLength(1);
    expect(visibleOptions[0].textContent).toContain('Enterprise Plan');
    unmount();

    render(VSelect, {
      props: {
        value: '',
        options: OPTIONS,
        disabled: true
      }
    });

    const disabledTrigger = screen.getByRole('combobox') as HTMLButtonElement;
    expect(disabledTrigger.disabled).toBe(true);
    await fireEvent.click(disabledTrigger);
    expect(screen.queryByRole('listbox')).toBeNull();
  });
});
