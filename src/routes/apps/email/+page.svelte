<script lang="ts">
  import { INITIAL_EMAILS, type EmailItem } from '#lib/data';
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
    if (!compose.to.trim() || !compose.subject.trim()) return;
    emails = [
      {
        id: `e-${Date.now()}`,
        from: `To: ${compose.to}`,
        email: compose.to,
        initials: 'ME',
        avatarBg: 'var(--primary)',
        subject: compose.subject,
        preview: compose.body.slice(0, 80),
        body: compose.body,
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
  };

  const deleteEmail = (id: string) => {
    emails = emails.filter((e) => e.id !== id);
    if (selected?.id === id) selected = null;
  };

  const folders = [
    { id: 'inbox' as const, label: 'Inbox', icon: Inbox },
    { id: 'sent' as const, label: 'Sent', icon: Send },
    { id: 'draft' as const, label: 'Drafts', icon: FileEdit },
    { id: 'starred' as const, label: 'Starred', icon: Star }
  ];
</script>

<div
  class="vexa-page-enter vexa-card grid grid-cols-1 overflow-hidden md:grid-cols-12"
  style="min-height: 540px"
>
  <div
    class="space-y-4 border-b p-4 md:col-span-3 md:border-r md:border-b-0"
    style="border-color: var(--border-color)"
  >
    <VButton variant="primary" size="md" block onclick={() => (composeOpen = true)}>
      <Plus size={15} /> Compose
    </VButton>
    <div class="space-y-1 text-xs">
      {#each folders as f (f.id)}
        {@const FolderIcon = f.icon}
        <button
          type="button"
          class="vexa-btn-press flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 font-medium"
          style={folder === f.id
            ? 'background-color: var(--primary-soft); color: var(--primary);'
            : 'color: var(--text-secondary);'}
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
        <div
          class="flex flex-wrap items-center justify-between gap-2 border-b pb-4"
          style="border-color: var(--border-color)"
        >
          <VButton variant="ghost" size="sm" onclick={() => (selected = null)}>
            <ArrowLeft size={14} /> Back
          </VButton>
          <VButton variant="danger" size="xs" onclick={() => selected && deleteEmail(selected.id)}>
            <Trash2 size={13} /> Delete
          </VButton>
        </div>
        <div>
          <h3 class="text-lg font-semibold tracking-tight">{selected.subject}</h3>
          <p class="mt-1 text-xs" style="color: var(--text-secondary)">
            From {selected.from} ({selected.email}) · {selected.time}
          </p>
        </div>
        <div class="text-sm leading-relaxed whitespace-pre-line" style="color: var(--text-primary)">
          {selected.body}
        </div>
      </div>
    {:else}
      <div class="border-b p-4" style="border-color: var(--border-color)">
        <div class="max-w-md">
          <VSearchInput bind:value={search} placeholder="Search mail..." />
        </div>
      </div>
      <div class="flex-1 divide-y" style="border-color: var(--border-color)">
        {#each filtered as e (e.id)}
          <div
            role="button"
            tabindex="0"
            class="vexa-table-row flex cursor-pointer items-center gap-3 px-4 py-3.5"
            style="background-color: {e.read ? 'transparent' : 'var(--bg-subtle)'}"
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
                <span class="shrink-0 text-xs" style="color: var(--text-muted)">{e.time}</span>
              </div>
              <p class="truncate text-xs font-medium">{e.subject}</p>
              <p class="truncate text-xs" style="color: var(--text-secondary)">{e.preview}</p>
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
    <form class="space-y-3" onsubmit={sendEmail}>
      <VInput
        id="mail-to"
        bind:value={compose.to}
        label="To"
        type="email"
        placeholder="email@domain.com"
        required
      />
      <VInput id="mail-subj" bind:value={compose.subject} label="Subject" placeholder="Subject" required />
      <VRichEditor
        bind:value={compose.body}
        label="Message (Markdown)"
        rows={5}
        placeholder="Write your message with **bold**, _italic_, or `code`..."
      />
      <div class="flex justify-end gap-2 pt-2">
        <VButton variant="secondary" onclick={() => (composeOpen = false)}>Cancel</VButton>
        <VButton type="submit" variant="primary">Send Mail</VButton>
      </div>
    </form>
  </VModal>
</div>
