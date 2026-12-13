import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import VDocStatusBar from './VDocStatusBar.svelte';

const STEPS = [
  { key: 'draft', label: 'Draft' },
  { key: 'approved', label: 'Approved' },
  { key: 'posted', label: 'Posted' }
];

describe('VDocStatusBar', () => {
  it('renders document number, steps, and marks completed/current steps', () => {
    const { container } = render(VDocStatusBar, {
      props: { steps: STEPS, currentStep: 'approved', docNumber: 'INV-2026-001' }
    });

    expect(screen.getByText('INV-2026-001')).toBeTruthy();
    expect(screen.getByText('Draft')).toBeTruthy();
    expect(screen.getByText('Approved')).toBeTruthy();
    expect(screen.getByText('Posted')).toBeTruthy();
    expect(container.innerHTML).toContain('bg-success-soft');
    expect(container.innerHTML).toContain('bg-primary text-primary-foreground');
  });

  it('displays Period Locked and VOID badges when flags are active', () => {
    render(VDocStatusBar, {
      props: { steps: STEPS, currentStep: 'posted', lockedPeriod: true, voided: true }
    });

    expect(screen.getByText('Period Locked')).toBeTruthy();
    expect(screen.getByText('VOID')).toBeTruthy();
  });
});
