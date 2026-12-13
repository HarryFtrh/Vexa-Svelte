import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/svelte';
import VCurrencyInput from './VCurrencyInput.svelte';

describe('VCurrencyInput', () => {
  it('formats initial IDR value with Rp prefix and dot thousands separator', () => {
    render(VCurrencyInput, {
      props: { value: '1500000', currency: 'IDR', decimals: 0, label: 'Amount' }
    });
    expect(screen.getByText('Amount')).toBeTruthy();
    expect(screen.getByText('Rp')).toBeTruthy();
    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('1.500.000');
  });

  it('fires onchange with canonical numeric string on input', async () => {
    const onchange = vi.fn();
    render(VCurrencyInput, {
      props: { value: '', currency: 'USD', decimals: 2, onchange }
    });
    const input = screen.getByRole('textbox') as HTMLInputElement;
    await fireEvent.input(input, { target: { value: '1,234.56' } });
    expect(onchange).toHaveBeenCalledWith('1234.56');
  });

  it('renders error message and disabled state', () => {
    render(VCurrencyInput, {
      props: { value: '10', error: 'Amount is required', disabled: true }
    });
    expect(screen.getByText('Amount is required')).toBeTruthy();
    expect((screen.getByRole('textbox') as HTMLInputElement).disabled).toBe(true);
  });
});
