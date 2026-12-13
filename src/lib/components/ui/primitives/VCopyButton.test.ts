import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/svelte';
import VCopyButton from './VCopyButton.svelte';

describe('VCopyButton', () => {
  it('renders label and fires oncopied with value on click', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true
    });

    const oncopied = vi.fn();
    render(VCopyButton, {
      props: { value: 'sk_live_vexa_123', label: 'Copy Key', copiedLabel: 'Copied!', oncopied }
    });

    expect(screen.getByText('Copy Key')).toBeTruthy();
    await fireEvent.click(screen.getByRole('button'));
    expect(oncopied).toHaveBeenCalledWith('sk_live_vexa_123');
  });
});
