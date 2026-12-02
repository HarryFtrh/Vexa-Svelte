<script module lang="ts">
  export interface LineItem {
    id: string;
    sku: string;
    description: string;
    qty: string;
    unit: string;
    unitPrice: string;
    discountPct: string;
  }

  /** @deprecated Prefer `LineItem` */
  export type ErpLineItem = LineItem;
</script>

<script lang="ts">
  import { Plus, Trash2 } from '@lucide/svelte';
  import { calcLineTotal, calcTax, formatCurrency, sumDecimals } from '#lib/utils/decimal';

  let {
    items = $bindable<ErpLineItem[]>([]),
    taxRatePct = 10,
    currency = 'USD',
    readonly = false,
    onchange
  }: {
    items?: ErpLineItem[];
    taxRatePct?: number;
    currency?: string;
    readonly?: boolean;
    onchange?: (next: ErpLineItem[]) => void;
  } = $props();

  function commit(next: ErpLineItem[]) {
    items = next;
    onchange?.(next);
  }

  function updateField(index: number, field: keyof ErpLineItem, value: string) {
    commit(items.map((item, idx) => (idx === index ? { ...item, [field]: value } : item)));
  }

  function addRow() {
    commit([
      ...items,
      {
        id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sku: '',
        description: '',
        qty: '1',
        unit: 'Unit',
        unitPrice: '0',
        discountPct: '0'
      }
    ]);
  }

  function removeRow(index: number) {
    commit(items.filter((_, idx) => idx !== index));
  }

  function safeNum(raw: string): string {
    const cleaned = raw.trim();
    return cleaned && !Number.isNaN(Number(cleaned)) ? cleaned : '0';
  }

  function onGridKeydown(e: KeyboardEvent) {
    if (!readonly && (e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      addRow();
    }
  }

  let lineTotals = $derived(
    items.map((row) => calcLineTotal(safeNum(row.qty), safeNum(row.unitPrice), safeNum(row.discountPct)))
  );
  let subtotal = $derived(sumDecimals(lineTotals));
  let taxAmount = $derived(calcTax(subtotal, taxRatePct));
  let grandTotal = $derived(subtotal.plus(taxAmount));
</script>

<div
  class="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-card)]"
  role="grid"
  tabindex="-1"
  aria-label="Editable line items grid"
  onkeydown={onGridKeydown}
>
  <div class="overflow-x-auto">
    <table class="w-full border-collapse text-xs">
      <thead>
        <tr
          class="border-b border-[var(--border-color)] bg-[var(--bg-subtle)]/60 text-left text-[11px] font-semibold tracking-wide text-[var(--text-muted)] uppercase"
        >
          <th class="w-32 px-3 py-2.5">SKU / Code</th>
          <th class="px-3 py-2.5">Description</th>
          <th class="w-24 px-3 py-2.5 text-right">Qty</th>
          <th class="w-24 px-3 py-2.5">Unit</th>
          <th class="w-36 px-3 py-2.5 text-right">Unit Price</th>
          <th class="w-20 px-3 py-2.5 text-right">Disc %</th>
          <th class="w-36 px-3 py-2.5 text-right">Line Total</th>
          {#if !readonly}
            <th class="w-10 px-2 py-2.5"></th>
          {/if}
        </tr>
      </thead>
      <tbody class="divide-y divide-[var(--border-color)]">
        {#each items as row, idx (row.id)}
          <tr class="hover:bg-[var(--bg-subtle)]/30">
            <td class="px-2 py-1.5">
              <input
                value={row.sku}
                disabled={readonly}
                placeholder="SKU-001"
                class="w-full rounded border border-transparent bg-transparent px-2 py-1 font-mono text-xs text-[var(--text-primary)] outline-none focus:border-[var(--primary)] focus:bg-[var(--bg-input)]"
                oninput={(e) => updateField(idx, 'sku', e.currentTarget.value)}
              />
            </td>
            <td class="px-2 py-1.5">
              <input
                value={row.description}
                disabled={readonly}
                placeholder="Item description…"
                class="w-full rounded border border-transparent bg-transparent px-2 py-1 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--primary)] focus:bg-[var(--bg-input)]"
                oninput={(e) => updateField(idx, 'description', e.currentTarget.value)}
              />
            </td>
            <td class="px-2 py-1.5">
              <input
                value={row.qty}
                disabled={readonly}
                inputmode="decimal"
                class="w-full rounded border border-transparent bg-transparent px-2 py-1 text-right font-mono text-xs text-[var(--text-primary)] outline-none focus:border-[var(--primary)] focus:bg-[var(--bg-input)]"
                oninput={(e) => updateField(idx, 'qty', e.currentTarget.value)}
              />
            </td>
            <td class="px-2 py-1.5">
              <input
                value={row.unit}
                disabled={readonly}
                class="w-full rounded border border-transparent bg-transparent px-2 py-1 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--primary)] focus:bg-[var(--bg-input)]"
                oninput={(e) => updateField(idx, 'unit', e.currentTarget.value)}
              />
            </td>
            <td class="px-2 py-1.5">
              <input
                value={row.unitPrice}
                disabled={readonly}
                inputmode="decimal"
                class="w-full rounded border border-transparent bg-transparent px-2 py-1 text-right font-mono text-xs text-[var(--text-primary)] outline-none focus:border-[var(--primary)] focus:bg-[var(--bg-input)]"
                oninput={(e) => updateField(idx, 'unitPrice', e.currentTarget.value)}
              />
            </td>
            <td class="px-2 py-1.5">
              <input
                value={row.discountPct}
                disabled={readonly}
                inputmode="decimal"
                class="w-full rounded border border-transparent bg-transparent px-2 py-1 text-right font-mono text-xs text-[var(--text-primary)] outline-none focus:border-[var(--primary)] focus:bg-[var(--bg-input)]"
                oninput={(e) => updateField(idx, 'discountPct', e.currentTarget.value)}
              />
            </td>
            <td class="px-3 py-1.5 text-right font-mono font-semibold text-[var(--text-primary)]">
              {formatCurrency(lineTotals[idx] ?? 0, 'en-US', currency)}
            </td>
            {#if !readonly}
              <td class="px-2 py-1.5 text-center">
                <button
                  type="button"
                  aria-label="Remove row"
                  class="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
                  onclick={() => removeRow(idx)}
                >
                  <Trash2 class="h-3.5 w-3.5" />
                </button>
              </td>
            {/if}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>

  <div
    class="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-color)] bg-[var(--bg-subtle)]/30 px-4 py-3"
  >
    {#if !readonly}
      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-color)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--primary)] hover:text-[var(--primary)]"
        onclick={addRow}
      >
        <Plus class="h-3.5 w-3.5" />
        Add Line Item
      </button>
    {:else}
      <div></div>
    {/if}

    <div class="flex flex-wrap items-center gap-5 text-xs">
      <div>
        <span class="text-[var(--text-muted)]">Subtotal: </span>
        <span class="font-mono font-semibold text-[var(--text-primary)]">
          {formatCurrency(subtotal, 'en-US', currency)}
        </span>
      </div>
      <div>
        <span class="text-[var(--text-muted)]">Tax {taxRatePct}%: </span>
        <span class="font-mono font-semibold text-[var(--text-primary)]">
          {formatCurrency(taxAmount, 'en-US', currency)}
        </span>
      </div>
      <div class="text-sm">
        <span class="font-medium text-[var(--text-muted)]">Grand Total: </span>
        <span class="font-mono font-bold text-[var(--primary)]">
          {formatCurrency(grandTotal, 'en-US', currency)}
        </span>
      </div>
    </div>
  </div>
</div>
