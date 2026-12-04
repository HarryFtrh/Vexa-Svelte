import { createRawSnippet } from 'svelte';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import VPopover from './VPopover.svelte';

const triggerSnippet = createRawSnippet(() => ({
  render: () => '<button type="button">Filter</button>'
}));

const contentSnippet = createRawSnippet(() => ({
  render: () => '<p>Filter controls</p>'
}));

describe('VPopover', () => {
  it('toggles accessible popover dialog on trigger click and closes on Escape', async () => {
    render(VPopover, {
      props: {
        title: 'Quick Filters',
        trigger: triggerSnippet,
        children: contentSnippet
      }
    });

    expect(screen.queryByRole('dialog')).toBeNull();

    await fireEvent.click(screen.getByRole('button', { name: 'Filter' }));
    const dialog = screen.getByRole('dialog');
    const titleId = dialog.getAttribute('aria-labelledby');
    expect(titleId).toBeTruthy();
    expect(document.getElementById(titleId!)?.textContent).toBe('Quick Filters');
    expect(screen.getByText('Filter controls')).toBeTruthy();

    await fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
