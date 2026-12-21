import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import VDataTable from './VDataTable.svelte';

interface UserRow extends Record<string, unknown> {
  id: string;
  name: string;
  role: string;
  score: number;
}

const COLUMNS = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'role', label: 'Role', sortable: false },
  { key: 'score', label: 'Score', sortable: true, align: 'right' as const }
];

const ROWS: UserRow[] = [
  { id: '1', name: 'Charlie', role: 'Admin', score: 82 },
  { id: '2', name: 'Alice', role: 'Engineer', score: 95 },
  { id: '3', name: 'Bob', role: 'Designer', score: 71 }
];

describe('VDataTable', () => {
  it('renders column headers and all data rows', () => {
    render(VDataTable, {
      props: {
        columns: COLUMNS,
        rows: ROWS
      }
    });

    expect(screen.getByText('Name')).toBeTruthy();
    expect(screen.getByText('Role')).toBeTruthy();
    expect(screen.getByText('Score')).toBeTruthy();

    expect(screen.getByText('Charlie')).toBeTruthy();
    expect(screen.getByText('Alice')).toBeTruthy();
    expect(screen.getByText('Bob')).toBeTruthy();
  });

  it('filters rows using the search input and renders empty state when no rows match', async () => {
    render(VDataTable, {
      props: {
        columns: COLUMNS,
        rows: ROWS,
        searchable: true,
        searchPlaceholder: 'Filter users...'
      }
    });

    const searchInput = screen.getByPlaceholderText('Filter users...');
    await fireEvent.input(searchInput, { target: { value: 'Alice' } });

    expect(screen.getByText('Alice')).toBeTruthy();
    expect(screen.queryByText('Charlie')).toBeNull();
    expect(screen.queryByText('Bob')).toBeNull();

    await fireEvent.input(searchInput, { target: { value: 'NoSuchUser' } });
    expect(screen.getByText('No results for "NoSuchUser"')).toBeTruthy();
  });

  it('toggles sort order when clicking a sortable column header', async () => {
    const { container } = render(VDataTable, {
      props: {
        columns: COLUMNS,
        rows: ROWS
      }
    });

    const getFirstColumnValues = () =>
      Array.from(container.querySelectorAll('tbody tr')).map(
        (tr) => tr.querySelector('td')?.textContent?.trim() ?? ''
      );

    expect(getFirstColumnValues()).toEqual(['Charlie', 'Alice', 'Bob']);

    const nameHeader = screen.getByText('Name').closest('th') as HTMLElement;
    await fireEvent.click(nameHeader);
    expect(getFirstColumnValues()).toEqual(['Alice', 'Bob', 'Charlie']);

    await fireEvent.click(nameHeader);
    expect(getFirstColumnValues()).toEqual(['Charlie', 'Bob', 'Alice']);
  });

  it('saves and applies a view preset and renders export builder', async () => {
    localStorage.clear();
    const { container } = render(VDataTable, {
      props: {
        columns: COLUMNS,
        rows: ROWS,
        searchable: true,
        savedViews: true,
        exportable: true,
        storageKey: 'test-dt-svelte'
      }
    });

    const searchInput = screen.getByPlaceholderText('Search records...');
    await fireEvent.input(searchInput, { target: { value: 'Alice' } });
    expect(container.querySelectorAll('tbody tr')).toHaveLength(1);

    await fireEvent.click(screen.getByRole('button', { name: /Views/ }));
    const viewInput = screen.getByPlaceholderText('Save current view...');
    await fireEvent.input(viewInput, { target: { value: 'Only Alice' } });
    await fireEvent.click(screen.getByRole('button', { name: 'Save view' }));
    expect(screen.getByText('Only Alice')).toBeTruthy();

    await fireEvent.click(screen.getByRole('button', { name: /Reset table state/ }));
    expect(container.querySelectorAll('tbody tr')).toHaveLength(3);

    await fireEvent.click(screen.getByRole('button', { name: /Views/ }));
    await fireEvent.click(screen.getByRole('button', { name: 'Only Alice' }));
    expect(container.querySelectorAll('tbody tr')).toHaveLength(1);

    await fireEvent.click(screen.getByRole('button', { name: 'Export' }));
    expect(screen.getByText('Columns to include')).toBeTruthy();
    expect(screen.getByText(/1 rows/)).toBeTruthy();
  });

  it('displays pagination range and supports switching rows per page', async () => {
    const manyRows: UserRow[] = Array.from({ length: 15 }, (_, i) => ({
      id: String(i + 1),
      name: `User ${i + 1}`,
      role: 'Member',
      score: 50 + i
    }));

    const { container } = render(VDataTable, {
      props: {
        columns: COLUMNS,
        rows: manyRows,
        pageSize: 5
      }
    });

    expect(container.querySelectorAll('tbody tr')).toHaveLength(5);
    expect(screen.getByText('1–5')).toBeTruthy();
    expect(screen.getByText('15')).toBeTruthy();

    await fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(screen.getByText('6–10')).toBeTruthy();

    const select = screen.getByLabelText('Rows per page') as HTMLSelectElement;
    expect(Array.from(select.options).map((o) => Number(o.value))).toEqual([5, 10, 25, 50]);

    await fireEvent.change(select, { target: { value: '10' } });
    expect(container.querySelectorAll('tbody tr')).toHaveLength(10);
    expect(screen.getByText('1–10')).toBeTruthy();
  });
});
