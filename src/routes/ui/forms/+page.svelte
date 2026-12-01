<script lang="ts">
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
          <VInput id="wiz-user" bind:value={form.username} label="Username" placeholder="johndoe" required />
          <VInput
            id="wiz-email"
            bind:value={form.email}
            label="Email"
            type="email"
            placeholder="john@vexa.dev"
            required
          />
        </div>
      {:else if step === 2}
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <VInput id="wiz-first" bind:value={form.firstName} label="First Name" placeholder="John" required />
          <VInput id="wiz-last" bind:value={form.lastName} label="Last Name" placeholder="Doe" required />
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

      <div class="flex items-center justify-between pt-2">
        <VButton variant="secondary" size="md" disabled={step === 1} onclick={() => step--}>Previous</VButton>
        {#if step < 3}
          <VButton variant="primary" size="md" onclick={nextStep}>Next Step</VButton>
        {:else}
          <VButton variant="primary" size="md" onclick={() => (submitted = true)}>Submit</VButton>
        {/if}
      </div>
    {/if}
  </div>
</div>
