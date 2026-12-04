import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import VDateRangePicker from './VDateRangePicker.svelte';

describe('VDateRangePicker', () => {
  it('renders formatted range trigger and applies preset on click', async () => {
    const onchange = vi.fn();
    render(VDateRangePicker, {
      props: {
        value: { start: '2026-12-01', end: '2026-12-07' },
        onchange
      }
    });

    expect(screen.getByText('01 Dec 2026 — 07 Dec 2026')).toBeTruthy();

    const todayBtn = screen.getByRole('button', { name: 'Today' });
    await fireEvent.click(todayBtn);

    expect(onchange).toHaveBeenCalledTimes(1);
    const range = onchange.mock.calls[0][0] as { start: string; end: string };
    expect(range.start).toBe(range.end);
    expect(range.start).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
