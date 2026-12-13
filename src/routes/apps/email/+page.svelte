<script lang="ts">
  import { INITIAL_EMAILS, type EmailItem } from '#lib/data';
  import { dialog } from '#lib/stores/dialog.svelte';
  import { validateComposeEmail } from '#lib/utils/validation';
  import {
    VAvatar,
    VButton,
    VEmptyState,
    VInput,
    VModal,
    VRichEditor,
    VSearchInput
  } from '#lib/components/ui';
  import { Inbox, Send, FileEdit, Star, Trash2, ArrowLeft, Plus } from '@lucide/svelte';

  let emails = $state<EmailItem[]>(INITIAL_EMAILS.map((e) => ({ ...e })));
  let folder = $state<'inbox' | 'sent' | 'draft' | 'starred'>('inbox');
  let search = $state('');
  let selected = $state<EmailItem | null>(null);
  let composeOpen = $state(false);
  let compose = $state({ to: '', subject: '', body: '' });
  let composeErrors = $state<Record<string, string[]>>({});

  let filtered = $derived(
    emails.filter((e) => {
      const matchFolder = folder === 'starred' ? e.starred : e.folder === folder;
      const q = search.toLowerCase();
      const matchQ = !q || e.subject.toLowerCase().includes(q) || e.from.toLowerCase().includes(q);
      return matchFolder && matchQ;
    })
  );

  const openEmail = (e: EmailItem) => {
    e.read = true;
    selected = e;
  };

  const sendEmail = (ev: Event) => {
    ev.preventDefault();
    const res = validateComposeEmail(compose);
    if (!res.ok) {
      composeErrors = res.errors;
      return;
    }
    composeErrors = {};
    emails = [
      {
        id: `e-${Date.now()}`,
        from: `To: ${res.data.to}`,
        email: res.data.to,
        initials: 'ME',
        avatarBg: 'var(--primary)',
        subject: res.data.subject,
        preview: res.data.body.slice(0, 80),
        body: res.data.body,
        folder: 'sent',
        labels: ['Company'],
        starred: false,
        read: true,
        time: 'Just now'
      },
      ...emails
    ];
    compose = { to: '', subject: '', body: '' };
    composeOpen = false;
    folder = 'sent';
    dialog.alert({
      title: 'Email Sent',
      description: `Message sent to ${res.data.to}.`,
      tone: 'success',
      timer: 1800
    });
  };

  const deleteEmail = async (id: string) => {
    const target = emails.find((e) => e.id === id);
    if (!target) return;
    const ok = await dialog.confirm({
      title: 'Delete Email?',
      description: `Move "${target.subject}" to trash?`,
      tone: 'danger',
      confirmText: 'Delete'
    });
    if (!ok) return;
    emails = emails.filter((e) => e.id !== id);
    if (selected?.id === id) selected = null;
    dialog.alert({
      title: 'Email Deleted',
      description: `"${target.subject}" has been moved to trash.`,
      tone: 'success',
      timer: 1800
    });
  };

  const folders = [
    { id: 'inbox' as const, label: 'Inbox', icon: Inbox },
    { id: 'sent' as const, label: 'Sent', icon: Send },
    { id: 'draft' as const, label: 'Drafts', icon: FileEdit },
    { id: 'starred' as const, label: 'Starred', icon: Star }
  ];
</script>

<div class="vexa-page-enter vexa-card grid min-h-[540px] grid-cols-1 overflow-hidden md:grid-cols-12">
  <div class="border-border space-y-4 border-b p-4 md:col-span-3 md:border-r md:border-b-0">
    <VButton variant="primary" size="md" block onclick={() => (composeOpen = true)}>
      <Plus size={15} /> Compose
    </VButton>
    <div class="space-y-1 text-xs">
      {#each folders as f (f.id)}
        {@const FolderIcon = f.icon}
        <button
          type="button"
          class="vexa-btn-press flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 font-medium {folder ===
          f.id
            ? 'bg-primary-soft text-primary'
            : 'text-secondary'}"
          onclick={() => {
            folder = f.id;
            selected = null;
          }}
        >
          <FolderIcon size={15} />
          {f.label}
        </button>
      {/each}
    </div>
  </div>

  <div class="flex flex-col md:col-span-9">
    {#if selected}
      <div class="space-y-5 p-4 sm:p-6">
        <div class="border-border flex flex-wrap items-center justify-between gap-2 border-b pb-4">
          <VButton variant="ghost" size="sm" onclick={() => (selected = null)}>
            <ArrowLeft size={14} /> Back
          </VButton>
          <VButton variant="danger" size="xs" onclick={() => selected && deleteEmail(selected.id)}>
            <Trash2 size={13} /> Delete
          </VButton>
        </div>
        <div>
          <h3 class="text-lg font-semibold tracking-tight">{selected.subject}</h3>
          <p class="text-secondary mt-1 text-xs">
            From {selected.from} ({selected.email}) · {selected.time}
          </p>
        </div>
        <div class="text-foreground text-sm leading-relaxed whitespace-pre-line">
          {selected.body}
        </div>
      </div>
    {:else}
      <div class="border-border border-b p-4">
        <div class="max-w-md">
          <VSearchInput bind:value={search} placeholder="Search mail..." />
        </div>
      </div>
      <div class="border-border flex-1 divide-y">
        {#each filtered as e (e.id)}
          <div
            role="button"
            tabindex="0"
            class="vexa-table-row flex cursor-pointer items-center gap-3 px-4 py-3.5 {e.read
              ? 'bg-transparent'
              : 'bg-subtle'}"
            onclick={() => openEmail(e)}
            onkeydown={(ev) => ev.key === 'Enter' && openEmail(e)}
          >
            <button
              type="button"
              class="cursor-pointer"
              onclick={(ev) => {
                ev.stopPropagation();
                e.starred = !e.starred;
              }}
            >
              <Star
                size={15}
                fill={e.starred ? 'var(--warning)' : 'none'}
                color={e.starred ? 'var(--warning)' : 'var(--text-muted)'}
              />
            </button>
            <VAvatar initials={e.initials} color={e.avatarBg} size="sm" />
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-2">
                <p class="truncate text-sm {e.read ? 'font-medium' : 'font-bold'}">{e.from}</p>
                <span class="text-muted shrink-0 text-xs">{e.time}</span>
              </div>
              <p class="truncate text-xs font-medium">{e.subject}</p>
              <p class="text-secondary truncate text-xs">{e.preview}</p>
            </div>
          </div>
        {:else}
          <VEmptyState
            title="No emails in this folder"
            description="Try switching folders or clearing your search query."
          />
        {/each}
      </div>
    {/if}
  </div>

  <VModal bind:open={composeOpen} title="Compose Mail">
    <form class="space-y-3" novalidate onsubmit={sendEmail}>
      <VInput
        id="mail-to"
        bind:value={compose.to}
        label="To"
        type="email"
        placeholder="email@domain.com"
        error={composeErrors.to}
      />
      <VInput
        id="mail-subj"
        bind:value={compose.subject}
        label="Subject"
        placeholder="Subject"
        error={composeErrors.subject}
      />
      <div>
        <VRichEditor
          bind:value={compose.body}
          label="Message (Markdown)"
          rows={5}
          placeholder="Write your message with **bold**, _italic_, or `code`..."
        />
        {#if composeErrors.body?.[0]}
          <p class="text-danger mt-1 text-[11px] font-medium">{composeErrors.body[0]}</p>
        {/if}
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <VButton variant="secondary" onclick={() => (composeOpen = false)}>Cancel</VButton>
        <VButton type="submit" variant="primary">Send Mail</VButton>
      </div>
    </form>
  </VModal>
</div>
