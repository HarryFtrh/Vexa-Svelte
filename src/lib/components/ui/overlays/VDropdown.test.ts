import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import VDropdown from './VDropdown.svelte';

describe('VDropdown', () => {
  it('opens menu on trigger click, invokes enabled item, and ignores disabled item', async () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    render(VDropdown, {
      props: {
        label: 'Actions',
        items: [
          { label: 'Edit', description: 'Modify record', onClick: onEdit },
          { label: 'Delete', danger: true, disabled: true, onClick: onDelete }
        ]
      }
    });

    expect(screen.queryByRole('menu')).toBeNull();
    const trigger = screen.getByRole('button', { name: /Actions/ });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    await fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('menu')).toBeTruthy();

    const items = screen.getAllByRole('menuitem');
    expect(items).toHaveLength(2);
    expect((items[1] as HTMLButtonElement).disabled).toBe(true);

    await fireEvent.click(items[1]);
    expect(onDelete).not.toHaveBeenCalled();

    await fireEvent.click(items[0]);
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('closes menu when Escape is pressed', async () => {
    render(VDropdown, {
      props: {
        label: 'Options',
        items: [{ label: 'Export CSV' }]
      }
    });

    await fireEvent.click(screen.getByRole('button', { name: /Options/ }));
    expect(screen.getByRole('menu')).toBeTruthy();

    await fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();
  });
});
