<script lang="ts">
  import {
    VAlert,
    VBadge,
    VButton,
    VCard,
    VCodeBlock,
    VDataTable,
    VInput,
    VNumberInput,
    VPageHeader,
    VProgress,
    VSelect,
    VStepper,
    VSwitch,
    VTabs,
    VTextarea
  } from '#lib/components/ui';
  import { toast } from '#lib/stores/toast.svelte';
  import { CheckCircle2, FileSpreadsheet, Play, Upload } from '@lucide/svelte';

  type PreviewRow = {
    id: string;
    name: string;
    email: string;
    role: string;
    status: 'Valid' | 'Error';
    issue: string;
  };

  let activeTab = $state('csv');
  let step = $state(1);
  let csvInput = $state(`full_name,email_address,role_name
Budi Santoso,budi@nusantara.co.id,Admin
Siti Rahma,siti@vexa.dev,Manager
Andi Wijaya,invalid-email,Editor
Rina Kusuma,rina@jakarta.id,Viewer`);

  let mapName = $state('full_name');
  let mapEmail = $state('email_address');
  let mapRole = $state('role_name');
  let importing = $state(false);
  let importPct = $state(0);
  let importDone = $state(false);

  let parsedRaw = $derived.by(() => {
    const lines = csvInput
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) return { headers: [] as string[], records: [] as Record<string, string>[] };
    const headers = lines[0].split(',').map((h) => h.trim());
    const records = lines.slice(1).map((line) => {
      const cells = line.split(',').map((c) => c.trim());
      const obj: Record<string, string> = {};
      headers.forEach((h, i) => {
        obj[h] = cells[i] ?? '';
      });
      return obj;
    });
    return { headers, records };
  });

  let validatedRows = $derived<PreviewRow[]>(
    parsedRaw.records.map((rec, idx) => {
      const name = rec[mapName] ?? '';
      const email = rec[mapEmail] ?? '';
      const role = rec[mapRole] || 'Viewer';
      const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      const issue = !name ? 'Missing name' : !validEmail ? 'Invalid email format' : '—';
      return {
        id: `row-${idx + 1}`,
        name: name || '(empty)',
        email: email || '(empty)',
        role,
        status: issue === '—' ? 'Valid' : 'Error',
        issue
      };
    })
  );

  let validCount = $derived(validatedRows.filter((r) => r.status === 'Valid').length);
  let errorCount = $derived(validatedRows.filter((r) => r.status === 'Error').length);

  const previewCols = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'role', label: 'Role' },
    { key: 'status', label: 'Validation' },
    { key: 'issue', label: 'Detail' }
  ];

  const runBatchImport = async () => {
    if (validCount === 0) {
      toast.error('No valid rows to import');
      return;
    }
    importing = true;
    importDone = false;
    importPct = 15;
    for (const pct of [42, 74, 100]) {
      await new Promise((r) => setTimeout(r, 260));
      importPct = pct;
    }
    importing = false;
    importDone = true;
    toast.success(`Imported ${validCount} records`, {
      description: errorCount > 0 ? `${errorCount} invalid row(s) skipped.` : 'All rows committed.'
    });
  };

  let workspaceName = $state('PT Vexa Nusantara');
  let region = $state('ap-southeast-3');
  let maxSeats = $state(25);
  let enforceSso = $state(true);

  let outputJson = $derived(JSON.stringify({ workspaceName, region, maxSeats, enforceSso }, null, 2));
</script>

<div class="vexa-page-enter space-y-6">
  <VPageHeader
    title="Bulk CSV Import & Schema Builder"
    subtitle="CSV column mapping, validation, and schema-driven forms."
  />

  <VTabs
    bind:value={activeTab}
    items={[
      { value: 'csv', label: 'Bulk CSV Import Wizard' },
      { value: 'schema', label: 'Dynamic Schema Form Builder' }
    ]}
  />

  {#if activeTab === 'csv'}
    <div class="space-y-5">
      <VCard padding="md">
        <VStepper
          clickable
          current={step}
          steps={[
            { title: 'Upload / Paste CSV', description: 'Raw tabular source' },
            { title: 'Map Columns', description: 'Match headers to fields' },
            { title: 'Validate & Commit', description: 'Per-row schema check' }
          ]}
          onselect={(s) => (step = s)}
        />
      </VCard>

      {#if step === 1}
        <VCard title="Step 1 · Source CSV Data" subtitle="Paste CSV rows below (first line = column headers)">
          <div class="space-y-4">
            <VTextarea bind:value={csvInput} label="CSV Payload" rows={7} />
            <div class="flex items-center justify-between">
              <span class="flex items-center gap-1.5 font-mono text-xs" style="color: var(--text-muted)">
                <FileSpreadsheet size={14} /> Detected {parsedRaw.headers.length} columns ·
                {parsedRaw.records.length} rows
              </span>
              <VButton variant="primary" size="sm" onclick={() => (step = 2)}>Continue to Mapping</VButton>
            </div>
          </div>
        </VCard>
      {:else if step === 2}
        <VCard title="Step 2 · Map CSV Headers" subtitle="Bind source columns to target Vexa user attributes">
          <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
            <VSelect bind:value={mapName} label="Full Name Field" options={parsedRaw.headers} />
            <VSelect bind:value={mapEmail} label="Email Field" options={parsedRaw.headers} />
            <VSelect bind:value={mapRole} label="Role Field" options={parsedRaw.headers} />
          </div>
          <div class="mt-5 flex flex-wrap items-center justify-between gap-2">
            <VButton variant="secondary" size="sm" onclick={() => (step = 1)}>Back</VButton>
            <VButton variant="primary" size="sm" onclick={() => (step = 3)}>Validate Rows</VButton>
          </div>
        </VCard>
      {:else}
        <VCard
          title="Step 3 · Row Validation & Batch Commit"
          subtitle="Invalid rows are highlighted and skipped safely during commit"
        >
          <div class="space-y-4">
            <div class="flex flex-wrap items-center gap-2">
              <VBadge variant="success">{validCount} Valid</VBadge>
              {#if errorCount > 0}
                <VBadge variant="danger">{errorCount} Error(s)</VBadge>
              {/if}
            </div>

            <VDataTable columns={previewCols} rows={validatedRows}>
              {#snippet cell({ column, value })}
                {#if column.key === 'status'}
                  <VBadge variant={value === 'Valid' ? 'success' : 'danger'}>{value}</VBadge>
                {:else if column.key === 'issue'}
                  <span
                    class="text-xs"
                    style="color: {value === '—' ? 'var(--text-muted)' : 'var(--danger)'}"
                  >
                    {value}
                  </span>
                {:else}
                  {value}
                {/if}
              {/snippet}
            </VDataTable>

            {#if importing || importDone}
              <VProgress value={importPct} label="Batch Commit Progress" showValue />
            {/if}

            {#if importDone}
              <VAlert
                variant="success"
                title="Import Complete"
                description="{validCount} user records were committed to workspace storage."
              />
            {/if}

            <div class="flex flex-wrap items-center justify-between gap-2">
              <VButton variant="secondary" size="sm" onclick={() => (step = 2)}>Back to Mapping</VButton>
              <VButton variant="primary" size="sm" disabled={importing} onclick={runBatchImport}>
                {#if importDone}
                  <CheckCircle2 size={14} />
                {:else}
                  <Upload size={14} />
                {/if}
                {importing ? 'Importing...' : `Commit ${validCount} Valid Rows`}
              </VButton>
            </div>
          </div>
        </VCard>
      {/if}
    </div>
  {:else}
    <div class="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <VCard
        class="lg:col-span-7"
        title="Rendered Form (Schema-Driven)"
        subtitle="Generated automatically from typed field definitions"
      >
        <div class="space-y-4">
          <VInput bind:value={workspaceName} label="Workspace Name" />
          <VSelect
            bind:value={region}
            label="Primary Region"
            options={['ap-southeast-3', 'ap-southeast-1', 'us-east-1']}
          />
          <VNumberInput bind:value={maxSeats} label="Seat Limit" min={1} max={500} suffix="seats" />
          <VSwitch bind:checked={enforceSso} label="Enforce SAML SSO" />
          <div class="pt-2">
            <VButton
              variant="primary"
              size="sm"
              onclick={() =>
                toast.success('Schema payload validated', { description: 'Ready for API submission.' })}
            >
              <Play size={13} /> Validate &amp; Submit
            </VButton>
          </div>
        </div>
      </VCard>

      <VCard
        class="lg:col-span-5"
        title="Live Serialized Output"
        subtitle="Real-time JSON payload bound to schema fields"
      >
        <VCodeBlock label="JSON Output" code={outputJson} />
      </VCard>
    </div>
  {/if}
</div>
