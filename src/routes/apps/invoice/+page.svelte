<script lang="ts">
  import { INITIAL_INVOICES, type InvoiceRecord } from '#lib/data';
  import {
    VBadge,
    VButton,
    VDescriptionList,
    VDrawer,
    VEmptyState,
    VInput,
    VPageHeader,
    VSearchInput,
    VSelect,
    VStatCard
  } from '#lib/components/ui';
  import { toast } from '#lib/stores/toast.svelte';
  import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    Clock,
    DollarSign,
    Eye,
    Plus,
    Printer,
    Trash2
  } from '@lucide/svelte';

  let invoices = $state<InvoiceRecord[]>(
    INITIAL_INVOICES.map((i) => ({ ...i, items: i.items.map((x) => ({ ...x })) }))
  );
  let search = $state('');
  let statusFilter = $state('All');
  let selected = $state<InvoiceRecord | null>(null);
  let builderOpen = $state(false);

  let draftClient = $state('');
  let draftCompany = $state('');
  let draftEmail = $state('');
  let draftDueDate = $state('2026-12-15');
  let draftItems = $state([
    { name: 'Enterprise SaaS License', description: 'Annual workspace seat pack', qty: 1, price: 1200 }
  ]);

  let draftSubtotal = $derived(
    draftItems.reduce((sum, item) => sum + Number(item.qty || 0) * Number(item.price || 0), 0)
  );
  let draftTax = $derived(Math.round(draftSubtotal * 0.11));
  let draftTotal = $derived(draftSubtotal + draftTax);

  let kpis = $derived.by(() => {
    const total = invoices.reduce((s, i) => s + i.total, 0);
    const paid = invoices.filter((i) => i.status === 'Paid').reduce((s, i) => s + i.total, 0);
    const pending = invoices
      .filter((i) => i.status === 'Sent' || i.status === 'Partial')
      .reduce((s, i) => s + i.balance, 0);
    const overdue = invoices.filter((i) => i.status === 'Overdue').reduce((s, i) => s + i.balance, 0);
    return { total, paid, pending, overdue };
  });

  let filtered = $derived(
    invoices.filter((inv) => {
      const q = search.trim().toLowerCase();
      const matchQ =
        !q ||
        inv.id.toLowerCase().includes(q) ||
        inv.client.toLowerCase().includes(q) ||
        inv.company.toLowerCase().includes(q);
      const matchS = statusFilter === 'All' || inv.status === statusFilter;
      return matchQ && matchS;
    })
  );

  const statusColor = (status: InvoiceRecord['status']) => {
    if (status === 'Paid') return 'success';
    if (status === 'Overdue') return 'danger';
    if (status === 'Partial') return 'warning';
    if (status === 'Sent') return 'info';
    return 'neutral';
  };

  const markPaid = (inv: InvoiceRecord) => {
    inv.status = 'Paid';
    inv.balance = 0;
    toast.success(`${inv.id} marked as Paid`, { description: `${inv.company} settled in full.` });
  };

  const addLineItem = () => {
    draftItems = [...draftItems, { name: '', description: '', qty: 1, price: 250 }];
  };

  const removeLineItem = (idx: number) => {
    if (draftItems.length <= 1) return;
    draftItems = draftItems.filter((_, i) => i !== idx);
  };

  const createInvoice = () => {
    if (!draftClient.trim() || !draftCompany.trim()) {
      toast.warning('Client & company name are required');
      return;
    }
    const nextNum = 5040 + invoices.length;
    const newInv: InvoiceRecord = {
      id: `#INV-${nextNum}`,
      client: draftClient.trim(),
      company: draftCompany.trim(),
      clientEmail: draftEmail.trim() || 'finance@client.io',
      issuedDate: '2026-11-29',
      dueDate: draftDueDate || '2026-12-15',
      total: draftTotal,
      balance: draftTotal,
      status: 'Sent',
      items: draftItems.map((x) => ({
        name: x.name || 'Service Item',
        description: x.description || 'Workspace subscription',
        qty: Number(x.qty || 1),
        price: Number(x.price || 0)
      }))
    };
    invoices = [newInv, ...invoices];
    builderOpen = false;
    draftClient = '';
    draftCompany = '';
    draftEmail = '';
    draftItems = [
      { name: 'Enterprise SaaS License', description: 'Annual workspace seat pack', qty: 1, price: 1200 }
    ];
    toast.success(`Invoice ${newInv.id} created`, {
      description: `Total $${newInv.total.toLocaleString()} (incl. 11% tax).`
    });
  };
</script>

<div class="vexa-page-enter space-y-5">
  {#if selected}
    <div class="no-print flex flex-wrap items-center justify-between gap-2">
      <VButton variant="secondary" size="sm" onclick={() => (selected = null)}>
        <ArrowLeft size={14} /> Back to Invoices
      </VButton>
      <div class="flex items-center gap-2">
        {#if selected.status !== 'Paid'}
          <VButton variant="secondary" size="sm" onclick={() => selected && markPaid(selected)}>
            <CheckCircle2 size={14} /> Mark as Paid
          </VButton>
        {/if}
        <VButton variant="primary" size="sm" onclick={() => window.print()}>
          <Printer size={14} /> Print / Save PDF
        </VButton>
      </div>
    </div>

    <div class="vexa-card space-y-6 p-4 sm:p-8">
      <div
        class="flex flex-wrap justify-between gap-4 border-b pb-6"
        style="border-color: var(--border-color)"
      >
        <div>
          <h2 class="text-xl font-bold tracking-tight" style="color: var(--primary)">Vexa Studio</h2>
          <p class="mt-1 text-xs" style="color: var(--text-secondary)">
            548 Market St, San Francisco, CA · Tax ID US-94-2188310
          </p>
          <p class="font-mono text-xs" style="color: var(--text-muted)">billing@vexa.dev</p>
        </div>
        <div class="text-right">
          <p class="font-mono-num text-xl font-bold">{selected.id}</p>
          <div class="mt-1.5 flex justify-end">
            <VBadge variant={statusColor(selected.status)}>{selected.status}</VBadge>
          </div>
        </div>
      </div>

      <VDescriptionList
        columns={3}
        items={[
          { label: 'Billed To', value: `${selected.client} · ${selected.company}` },
          { label: 'Client Email', value: selected.clientEmail, mono: true, copyable: true },
          { label: 'Issued / Due Date', value: `${selected.issuedDate} → ${selected.dueDate}`, mono: true }
        ]}
      />

      <div class="overflow-x-auto rounded-lg border" style="border-color: var(--border-color)">
        <table class="w-full text-left text-xs">
          <thead
            class="border-b text-[11px] tracking-wider uppercase"
            style="border-color: var(--border-color); background: var(--bg-subtle); color: var(--text-muted)"
          >
            <tr>
              <th class="px-4 py-2.5 font-semibold">Item</th>
              <th class="px-4 py-2.5 font-semibold">Description</th>
              <th class="px-4 py-2.5 text-right font-semibold">Qty</th>
              <th class="px-4 py-2.5 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody class="divide-y" style="border-color: var(--border-color)">
            {#each selected.items as item (item.name)}
              <tr>
                <td class="px-4 py-3 font-semibold">{item.name}</td>
                <td class="px-4 py-3" style="color: var(--text-secondary)">{item.description}</td>
                <td class="font-mono-num px-4 py-3 text-right">{item.qty}</td>
                <td class="font-mono-num px-4 py-3 text-right font-semibold">
                  ${(item.qty * item.price).toLocaleString()}
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>

      <div class="flex justify-end border-t pt-4" style="border-color: var(--border-color)">
        <div class="w-full space-y-2 text-xs sm:w-64">
          <div class="flex justify-between">
            <span style="color: var(--text-secondary)">Total (incl. tax)</span>
            <span class="font-mono-num font-bold">${selected.total.toLocaleString()}</span>
          </div>
          <div class="flex justify-between border-t pt-2 text-sm" style="border-color: var(--border-color)">
            <span class="font-semibold">Balance Due</span>
            <span class="font-mono-num font-bold" style="color: var(--primary)">
              ${selected.balance.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  {:else}
    <VPageHeader
      title="Invoices & Billing Ledger"
      subtitle="Track receivables, generate tax-ready invoices with dynamic line items, and print PDFs"
    >
      {#snippet actions()}
        <VButton variant="primary" size="sm" onclick={() => (builderOpen = true)}>
          <Plus size={14} /> Create Invoice
        </VButton>
      {/snippet}
    </VPageHeader>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <VStatCard
        hero
        label="Total Billed"
        value={`$${kpis.total.toLocaleString()}`}
        subtitle="All active invoices"
      >
        {#snippet icon()}<DollarSign size={15} />{/snippet}
      </VStatCard>
      <VStatCard
        label="Collected (Paid)"
        value={`$${kpis.paid.toLocaleString()}`}
        tone="success"
        subtitle="Settled receivables"
      >
        {#snippet icon()}<CheckCircle2 size={15} />{/snippet}
      </VStatCard>
      <VStatCard
        label="Open Balance"
        value={`$${kpis.pending.toLocaleString()}`}
        tone="info"
        subtitle="Sent & partial invoices"
      >
        {#snippet icon()}<Clock size={15} />{/snippet}
      </VStatCard>
      <VStatCard
        label="Overdue"
        value={`$${kpis.overdue.toLocaleString()}`}
        tone="danger"
        subtitle="Requires follow-up"
      >
        {#snippet icon()}<AlertCircle size={15} />{/snippet}
      </VStatCard>
    </div>

    <div class="vexa-card overflow-hidden">
      <div
        class="flex flex-wrap items-center justify-between gap-3 border-b p-4"
        style="border-color: var(--border-color)"
      >
        <div class="flex flex-wrap items-center gap-2.5">
          <div class="w-full sm:w-64">
            <VSearchInput bind:value={search} placeholder="Search invoice #, client, company..." />
          </div>
          <div class="w-40">
            <VSelect
              bind:value={statusFilter}
              options={['All', 'Paid', 'Sent', 'Partial', 'Overdue', 'Draft']}
            />
          </div>
        </div>
        <span class="font-mono-num text-xs" style="color: var(--text-muted)">
          {filtered.length} invoices
        </span>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead
            class="border-b text-[11px] tracking-wider uppercase"
            style="border-color: var(--border-color); background: var(--bg-subtle); color: var(--text-muted)"
          >
            <tr>
              <th class="px-4 py-2.5 font-semibold">Invoice</th>
              <th class="px-4 py-2.5 font-semibold">Client</th>
              <th class="px-4 py-2.5 font-semibold">Issued / Due</th>
              <th class="px-4 py-2.5 text-right font-semibold">Total</th>
              <th class="px-4 py-2.5 font-semibold">Status</th>
              <th class="px-4 py-2.5 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y" style="border-color: var(--border-color)">
            {#each filtered as inv (inv.id)}
              <tr>
                <td class="font-mono-num px-4 py-3 font-semibold" style="color: var(--primary)">{inv.id}</td>
                <td class="px-4 py-3">
                  <p class="font-semibold">{inv.client}</p>
                  <p class="text-[11px]" style="color: var(--text-muted)">{inv.company}</p>
                </td>
                <td class="font-mono-num px-4 py-3" style="color: var(--text-secondary)">
                  {inv.issuedDate} → {inv.dueDate}
                </td>
                <td class="font-mono-num px-4 py-3 text-right font-semibold">
                  ${inv.total.toLocaleString()}
                </td>
                <td class="px-4 py-3">
                  <VBadge variant={statusColor(inv.status)}>{inv.status}</VBadge>
                </td>
                <td class="px-4 py-3 text-right">
                  <div class="inline-flex items-center gap-1.5">
                    {#if inv.status !== 'Paid'}
                      <VButton variant="ghost" size="xs" onclick={() => markPaid(inv)}>Mark Paid</VButton>
                    {/if}
                    <VButton variant="secondary" size="xs" onclick={() => (selected = inv)}>
                      <Eye size={12} /> Preview
                    </VButton>
                  </div>
                </td>
              </tr>
            {:else}
              <tr>
                <td colspan="6">
                  <VEmptyState
                    title="No invoices found"
                    description="Adjust your search filter or create a new invoice."
                  />
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>
  {/if}

  <VDrawer
    bind:open={builderOpen}
    title="Create New Invoice"
    description="Add dynamic line items with automatic 11% tax calculation"
    size="lg"
  >
    <div class="space-y-4">
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <VInput
          id="inv-client"
          bind:value={draftClient}
          label="Client Name"
          placeholder="Nadia Putri"
          required
        />
        <VInput
          id="inv-comp"
          bind:value={draftCompany}
          label="Company"
          placeholder="PT Nusantara Tech"
          required
        />
        <VInput
          id="inv-email"
          bind:value={draftEmail}
          label="Billing Email"
          type="email"
          placeholder="finance@nusantara.id"
        />
        <VInput id="inv-due" bind:value={draftDueDate} label="Due Date" placeholder="2026-12-15" />
      </div>

      <div class="space-y-2.5 border-t pt-4" style="border-color: var(--border-color)">
        <div class="flex items-center justify-between">
          <h4 class="text-xs font-semibold">Line Items</h4>
          <VButton variant="secondary" size="xs" onclick={addLineItem}>
            <Plus size={12} /> Add Row
          </VButton>
        </div>
        {#each draftItems as item, idx (idx)}
          <div
            class="grid grid-cols-1 items-end gap-2 rounded-lg border p-2.5 sm:grid-cols-12"
            style="border-color: var(--border-color); background: var(--bg-subtle)"
          >
            <div class="sm:col-span-5">
              <VInput bind:value={item.name} label="Item" placeholder="Service or SKU" />
            </div>
            <div class="sm:col-span-2">
              <VInput bind:value={item.qty} label="Qty" type="number" />
            </div>
            <div class="sm:col-span-4">
              <VInput bind:value={item.price} label="Unit Price ($)" type="number" />
            </div>
            <div class="flex justify-end pb-1 sm:col-span-1">
              <VButton
                variant="ghost"
                size="xs"
                disabled={draftItems.length <= 1}
                onclick={() => removeLineItem(idx)}
              >
                <Trash2 size={13} />
              </VButton>
            </div>
          </div>
        {/each}
      </div>

      <div
        class="space-y-1.5 rounded-lg border p-4 text-xs"
        style="border-color: var(--border-color); background: var(--bg-subtle)"
      >
        <div class="flex justify-between">
          <span style="color: var(--text-secondary)">Subtotal</span>
          <span class="font-mono-num font-semibold">${draftSubtotal.toLocaleString()}</span>
        </div>
        <div class="flex justify-between">
          <span style="color: var(--text-secondary)">Tax (11%)</span>
          <span class="font-mono-num font-semibold">${draftTax.toLocaleString()}</span>
        </div>
        <div
          class="flex justify-between border-t pt-2 text-sm font-bold"
          style="border-color: var(--border-color)"
        >
          <span>Grand Total</span>
          <span class="font-mono-num" style="color: var(--primary)">${draftTotal.toLocaleString()}</span>
        </div>
      </div>
    </div>

    {#snippet footer()}
      <VButton variant="secondary" onclick={() => (builderOpen = false)}>Cancel</VButton>
      <VButton variant="primary" onclick={createInvoice}>Issue Invoice</VButton>
    {/snippet}
  </VDrawer>
</div>
