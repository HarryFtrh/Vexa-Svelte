import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import VPagination from './VPagination.svelte';

describe('VPagination', () => {
  it('renders page buttons and showing/totalItems summary text', () => {
    render(VPagination, {
      props: {
        page: 1,
        totalPages: 5,
        showing: 10,
        totalItems: 48
      }
    });

    expect(screen.getByText(/Showing/)).toBeTruthy();
    expect(screen.getByText('10')).toBeTruthy();
    expect(screen.getByText('48')).toBeTruthy();
    for (let i = 1; i <= 5; i += 1) {
      expect(screen.getByRole('button', { name: String(i) })).toBeTruthy();
    }
  });

  it('disables previous button on page 1 and next button on last page', () => {
    const { unmount } = render(VPagination, {
      props: {
        page: 1,
        totalPages: 4
      }
    });

    expect((screen.getByRole('button', { name: 'Previous page' }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole('button', { name: 'Next page' }) as HTMLButtonElement).disabled).toBe(false);
    unmount();

    render(VPagination, {
      props: {
        page: 4,
        totalPages: 4
      }
    });

    expect((screen.getByRole('button', { name: 'Previous page' }) as HTMLButtonElement).disabled).toBe(false);
    expect((screen.getByRole('button', { name: 'Next page' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('updates active page when clicking a page button or next/previous controls', async () => {
    render(VPagination, {
      props: {
        page: 1,
        totalPages: 4
      }
    });

    const page3Btn = screen.getByRole('button', { name: '3' });
    await fireEvent.click(page3Btn);

    expect(page3Btn.className).toContain('bg-primary-gradient');
    expect(screen.getByText('Page 3 / 4')).toBeTruthy();

    await fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(screen.getByText('Page 4 / 4')).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Next page' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('renders range display and rows-per-page selector when pageSize and pageSizeOptions are provided', async () => {
    const onPageSizeChange = vi.fn();
    render(VPagination, {
      props: {
        page: 2,
        totalPages: 5,
        showing: 10,
        totalItems: 48,
        pageSize: 10,
        pageSizeOptions: [10, 25, 50],
        onPageSizeChange
      }
    });

    expect(screen.getByText('11–20')).toBeTruthy();
    expect(screen.getByText('48')).toBeTruthy();

    const select = screen.getByLabelText('Rows per page') as HTMLSelectElement;
    expect(select.value).toBe('10');

    await fireEvent.change(select, { target: { value: '25' } });
    expect(onPageSizeChange).toHaveBeenCalledWith(25);
  });
});
