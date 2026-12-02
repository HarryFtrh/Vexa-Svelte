<script lang="ts">
  import { onMount } from 'svelte';
  import { dragAndDrop } from '@formkit/drag-and-drop';
  import { GripVertical } from '@lucide/svelte';
  import {
    VAlert,
    VButton,
    VCard,
    VCheckbox,
    VDatePicker,
    VFileUpload,
    VInput,
    VPageHeader,
    VSelect,
    VSignaturePad,
    VStepper
  } from '#lib/components/ui';
  import type { DateRangeValue } from '#lib/utils/theme';
  import { vexaClient } from '#lib/sdk/instance';

  const handleUpload = async (file: File, onProgress: (pct: number) => void) => {
    await vexaClient.storage.presignAndUpload(file, onProgress);
  };

  const wizardSteps = [
    { title: 'Account Details', description: 'Setup credentials' },
    { title: 'Personal Info', description: 'Profile & region' },
    { title: 'Review & Submit', description: 'Confirm setup' }
  ];

  let step = $state(1);
  let submitted = $state(false);
  let error = $state('');
  let launchDate = $state<string | DateRangeValue>('2026-11-28');
  let sprintRange = $state<string | DateRangeValue>({ start: '2026-11-21', end: '2026-11-28' });
  let phoneMasked = $state('+62 812-3456-7890');
  let taxIdMasked = $state('01.234.567.8-901.000');
  let cardMasked = $state('4532 8910 2234 9081');
  let signatureData = $state('');
  let priorityListEl: HTMLUListElement | null = $state(null);
  let priorityItems = $state([
    { id: 'p1', label: 'Verify domain DNS & SSL certificate', tag: 'Infra' },
    { id: 'p2', label: 'Configure RBAC roles & tenant isolation', tag: 'Security' },
    { id: 'p3', label: 'Connect billing webhook & invoice PDF', tag: 'Billing' },
    { id: 'p4', label: 'Invite workspace administrators', tag: 'Team' }
  ]);

  onMount(() => {
    if (!priorityListEl) return;
    dragAndDrop({
      parent: priorityListEl,
      getValues: () => priorityItems,
      setValues: (next) => {
        priorityItems = next;
      }
    });
  });

  let form = $state({
    username: '',
    email: '',
    firstName: '',
    lastName: '',
    country: 'Indonesia',
    plan: 'Enterprise',
    newsletter: true
  });

  const nextStep = () => {
    error = '';
    if (step === 1 && (!form.username.trim() || !form.email.trim())) {
      error = 'Please fill in both username and email.';
      return;
    }
    if (step === 2 && (!form.firstName.trim() || !form.lastName.trim())) {
      error = 'Please enter your first and last name.';
      return;
    }
    step++;
  };
</script>

<div class="vexa-page-enter space-y-6">
  <VPageHeader
    title="Forms & Wizard"
    subtitle="Multi-step onboarding wizard, DatePicker, and reusable form controls"
  />

  <VCard
    title="DatePicker & Upload Controls"
    subtitle="Single date, date range picker, and presigned uploads"
  >
    <div class="space-y-4">
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <span class="mb-1 block text-xs font-semibold">Target Launch Date</span>
          <VDatePicker bind:value={launchDate} mode="single" placeholder="Pick a date" />
        </div>
        <div>
          <span class="mb-1 block text-xs font-semibold">Reporting Date Range</span>
          <VDatePicker bind:value={sprintRange} mode="range" placeholder="Pick date range" />
        </div>
      </div>
      <div class="border-t pt-3" style="border-color: var(--border-color)">
        <span class="mb-2 block text-xs font-semibold">Attachments (Upload with Progress)</span>
        <VFileUpload onUpload={handleUpload} />
      </div>
    </div>
  </VCard>

  <div class="vexa-card space-y-6 p-6">
    <VStepper steps={wizardSteps} current={step} completed={submitted} />

    {#if submitted}
      <div
        class="space-y-3 rounded-xl p-6 text-center"
        style="background: var(--success-soft); color: var(--success)"
      >
        <p class="text-lg font-bold">Account Onboarding Complete! 🎉</p>
        <p class="text-sm">
          Welcome aboard, {form.firstName}
          {form.lastName} ({form.email}) — {form.plan} Plan.
        </p>
        <VButton
          variant="primary"
          size="md"
          onclick={() => {
            submitted = false;
            step = 1;
          }}
        >
          Reset Wizard
        </VButton>
      </div>
    {:else}
      {#if error}
        <VAlert variant="danger" description={error} />
      {/if}

      {#if step === 1}
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <VInput id="wiz-user" bind:value={form.username} label="Username" floating required />
          <VInput id="wiz-email" bind:value={form.email} label="Email" type="email" floating required />
        </div>
      {:else if step === 2}
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <VInput id="wiz-first" bind:value={form.firstName} label="First Name" floating required />
          <VInput id="wiz-last" bind:value={form.lastName} label="Last Name" floating required />
          <VSelect
            id="wiz-country"
            bind:value={form.country}
            label="Country"
            options={['Indonesia', 'Singapore', 'United States', 'Japan']}
          />
          <VSelect
            id="wiz-plan"
            bind:value={form.plan}
            label="Workspace Plan"
            options={['Basic', 'Standard', 'Enterprise']}
          />
        </div>
      {:else}
        <div class="space-y-3 rounded-xl p-4 text-sm" style="background: var(--bg-subtle)">
          <p><strong>Username:</strong> {form.username}</p>
          <p><strong>Email:</strong> {form.email}</p>
          <p><strong>Full Name:</strong> {form.firstName} {form.lastName}</p>
          <p><strong>Country:</strong> {form.country}</p>
          <p><strong>Plan:</strong> {form.plan}</p>
          <div class="pt-2">
            <VCheckbox bind:checked={form.newsletter} label="Subscribe to Vexa release updates" />
          </div>
        </div>
      {/if}

      <div class="flex flex-wrap items-center justify-between gap-2 pt-2">
        <VButton variant="secondary" size="md" disabled={step === 1} onclick={() => step--}>Previous</VButton>
        {#if step < 3}
          <VButton variant="primary" size="md" onclick={nextStep}>Next Step</VButton>
        {:else}
          <VButton variant="primary" size="md" onclick={() => (submitted = true)}>Submit</VButton>
        {/if}
      </div>
    {/if}
  </div>

  <!-- Masked Inputs, Drag-and-Drop Priority & Digital Signature -->
  <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
    <VCard title="Input Masks (Maska)" subtitle="Auto-formatted floating inputs for phone, tax ID, and card">
      <div class="space-y-4">
        <VInput
          id="mask-phone"
          bind:value={phoneMasked}
          label="Phone Number (ID)"
          mask="+62 ###-####-####"
          floating
        />
        <VInput
          id="mask-npwp"
          bind:value={taxIdMasked}
          label="Tax ID / VAT Number"
          mask="##.###.###.#-###.###"
          floating
        />
        <VInput
          id="mask-card"
          bind:value={cardMasked}
          label="Corporate Card"
          mask="#### #### #### ####"
          floating
        />
      </div>
    </VCard>

    <VCard
      title="Digital Signature (Signature Pad)"
      subtitle="HiDPI canvas with theme-adaptive ink, undo, and PNG export"
    >
      <VSignaturePad bind:value={signatureData} label="Authorized Signatory" height={156} />
    </VCard>
  </div>

  <VCard
    title="Sortable Launch Checklist (@formkit/drag-and-drop)"
    subtitle="Drag items to reorder onboarding priority (desktop & touch)"
  >
    <ul bind:this={priorityListEl} class="space-y-2">
      {#each priorityItems as item (item.id)}
        <li
          class="vexa-table-row flex cursor-grab items-center justify-between rounded-lg border px-3.5 py-2.5 text-xs active:cursor-grabbing"
          style="border-color: var(--border-color); background-color: var(--bg-subtle)"
        >
          <span class="flex items-center gap-2.5 font-medium">
            <GripVertical size={14} style="color: var(--text-muted)" />
            {item.label}
          </span>
          <span
            class="rounded-md border px-2 py-0.5 font-mono text-[10px]"
            style="border-color: var(--border-color); color: var(--text-muted); background-color: var(--bg-card)"
          >
            {item.tag}
          </span>
        </li>
      {/each}
    </ul>
  </VCard>
</div>
