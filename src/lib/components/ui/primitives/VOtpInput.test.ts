import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/svelte';
import VOtpInput from './VOtpInput.svelte';

describe('VOtpInput', () => {
  it('renders the requested number of digit boxes', () => {
    render(VOtpInput, { props: { value: '12', length: 6 } });
    const inputs = screen.getAllByRole('textbox') as HTMLInputElement[];
    expect(inputs).toHaveLength(6);
    expect(inputs[0].value).toBe('1');
    expect(inputs[1].value).toBe('2');
  });

  it('fires oncomplete when the final digit is entered', async () => {
    const oncomplete = vi.fn();
    render(VOtpInput, { props: { value: '123', length: 4, oncomplete } });
    const inputs = screen.getAllByRole('textbox') as HTMLInputElement[];
    await fireEvent.input(inputs[3], { target: { value: '4' } });
    expect(oncomplete).toHaveBeenCalledWith('1234');
  });

  it('shows error message when provided', () => {
    render(VOtpInput, { props: { value: '', error: 'Invalid verification code' } });
    expect(screen.getByText('Invalid verification code')).toBeTruthy();
  });
});
