<script lang="ts">
  import { INITIAL_STORAGE_FILES, type StorageFile } from '#lib/data';
  import {
    VBadge,
    VButton,
    VCard,
    VDescriptionList,
    VDrawer,
    VFileUpload,
    VModal,
    VPageHeader,
    VProgress,
    VSearchInput,
    VSegmented
  } from '#lib/components/ui';
  import { dialog } from '#lib/stores/dialog.svelte';
  import { toast } from '#lib/stores/toast.svelte';
  import { vexaClient } from '#lib/sdk/instance';
  import {
    FileCode2,
    FileSpreadsheet,
    FileText,
    Folder,
    Image as ImageIcon,
    Pencil,
    Trash2,
    Upload
  } from '@lucide/svelte';

  const folders = ['All', 'Invoices', 'Brand Assets', 'Exports', 'Contracts'] as const;
  let activeFolder = $state<(typeof folders)[number]>('All');
  let viewMode = $state('Grid');
  let query = $state('');
  let uploadModalOpen = $state(false);
  let selectedFile = $state<StorageFile | null>(null);
  let previewOpen = $state(false);

  let files = $state<StorageFile[]>(INITIAL_STORAGE_FILES.map((f) => ({ ...f })));

  let filtered = $derived.by(() => {
    const q = query.trim().toLowerCase();
    return files.filter((f) => {
      const matchFolder = activeFolder === 'All' || f.folder === activeFolder;
      const matchQ = !q || f.name.toLowerCase().includes(q) || f.owner.toLowerCase().includes(q);
      return matchFolder && matchQ;
    });
  });

  const openPreview = (f: StorageFile) => {
    selectedFile = f;
    previewOpen = true;
  };

  const renameFile = async (f: StorageFile) => {
    const next = await dialog.prompt({
      title: 'Rename File',
      inputLabel: 'New Filename',
      defaultValue: f.name,
      confirmText: 'Rename'
    });
    if (!next) return;
    files = files.map((item) => (item.id === f.id ? { ...item, name: next.trim() } : item));
    if (selectedFile?.id === f.id) selectedFile = { ...f, name: next.trim() };
    toast.success('File renamed', { description: next.trim() });
  };

  const deleteFile = async (f: StorageFile) => {
    const ok = await dialog.confirm({
      title: `Delete "${f.name}"?`,
      description: 'This removes the object from S3 Jakarta storage permanently.',
      tone: 'danger',
      confirmText: 'Delete File'
    });
    if (!ok) return;
    files = files.filter((item) => item.id !== f.id);
    previewOpen = false;
    toast.info('Object removed from bucket');
  };

  const handleUpload = async (file: File, onProgress: (pct: number) => void) => {
    await vexaClient.storage.presignAndUpload(file, onProgress);
    files = [
      {
        id: `f-${Date.now()}`,
        name: file.name,
        folder: activeFolder === 'All' ? 'Exports' : activeFolder,
        kind: file.name.endsWith('.csv') ? 'csv' : file.type.startsWith('image/') ? 'image' : 'pdf',
        size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
        updatedAt: 'Just now',
        owner: 'Harry Pratama',
        bucketPath: `s3://vexa-jakarta/uploads/${file.name}`
      },
      ...files
    ];
  };
</script>

<div class="vexa-page-enter space-y-6">
  <VPageHeader
    title="File Manager & Media Library"
    subtitle="Browse S3 bucket folders, inspect metadata, upload assets, and manage tenant documents"
  >
    {#snippet actions()}
      <VSegmented bind:value={viewMode} options={['Grid', 'List']} />
      <VButton variant="primary" size="sm" onclick={() => (uploadModalOpen = true)}>
        <Upload size={14} /> Upload Files
      </VButton>
    {/snippet}
  </VPageHeader>

  <div class="grid grid-cols-1 gap-5 lg:grid-cols-12">
    <div class="space-y-4 lg:col-span-3">
      <VCard title="Storage Buckets" padding="sm">
        <div class="space-y-1">
          {#each folders as folder (folder)}
            <button
              type="button"
              class="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition"
              style={activeFolder === folder
                ? 'background-color: var(--primary-soft); color: var(--primary)'
                : 'color: var(--text-secondary)'}
              onclick={() => (activeFolder = folder)}
            >
              <span class="flex items-center gap-2">
                <Folder size={14} />
                {folder}
              </span>
              <span class="font-mono-num text-[11px] opacity-75">
                {folder === 'All' ? files.length : files.filter((f) => f.folder === folder).length}
              </span>
            </button>
          {/each}
        </div>
      </VCard>

      <VCard title="Quota Usage" padding="md">
        <div class="space-y-2.5">
          <VProgress value={30} label="148.4 / 500 GB" showValue size="sm" />
          <p class="text-[11px]" style="color: var(--text-muted)">
            AES-256 server-side encryption enabled on all objects.
          </p>
        </div>
      </VCard>
    </div>

    <div class="space-y-4 lg:col-span-9">
      <div class="flex items-center justify-between gap-3">
        <div class="w-full max-w-sm">
          <VSearchInput bind:value={query} placeholder="Search files or owners..." />
        </div>
        <span class="font-mono-num text-xs" style="color: var(--text-muted)">
          {filtered.length} objects
        </span>
      </div>

      {#if viewMode === 'Grid'}
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {#each filtered as file (file.id)}
            <button
              type="button"
              class="vexa-card-interactive w-full cursor-pointer p-4 text-left"
              onclick={() => openPreview(file)}
            >
              <div class="flex items-start justify-between gap-2">
                <div
                  class="flex h-10 w-10 items-center justify-center rounded-lg"
                  style="background-color: {file.kind === 'image'
                    ? 'var(--primary-soft)'
                    : file.kind === 'csv'
                      ? 'var(--success-soft)'
                      : 'var(--warning-soft)'}; color: {file.kind === 'image'
                    ? 'var(--primary)'
                    : file.kind === 'csv'
                      ? 'var(--success)'
                      : 'var(--warning)'}"
                >
                  {#if file.kind === 'image'}
                    <ImageIcon size={18} />
                  {:else if file.kind === 'csv'}
                    <FileSpreadsheet size={18} />
                  {:else if file.kind === 'json'}
                    <FileCode2 size={18} />
                  {:else}
                    <FileText size={18} />
                  {/if}
                </div>
                <VBadge variant="neutral">{file.folder}</VBadge>
              </div>
              <p class="mt-3 truncate text-xs font-semibold" style="color: var(--text-primary)">
                {file.name}
              </p>
              <div
                class="mt-1.5 flex items-center justify-between text-[11px]"
                style="color: var(--text-muted)"
              >
                <span class="font-mono-num">{file.size}</span>
                <span>{file.updatedAt}</span>
              </div>
            </button>
          {/each}
        </div>
      {:else}
        <VCard padding="none">
          <div class="divide-y" style="border-color: var(--border-color)">
            {#each filtered as file (file.id)}
              <button
                type="button"
                class="vexa-table-row flex w-full cursor-pointer items-center justify-between gap-4 px-4 py-3 text-left text-xs"
                onclick={() => openPreview(file)}
              >
                <div class="flex min-w-0 items-center gap-3">
                  <FileText size={15} style="color: var(--primary)" />
                  <div class="min-w-0">
                    <p class="truncate font-semibold">{file.name}</p>
                    <p class="text-[11px]" style="color: var(--text-muted)">
                      {file.folder} · {file.owner}
                    </p>
                  </div>
                </div>
                <div class="flex shrink-0 items-center gap-4">
                  <span class="font-mono-num text-[11px]" style="color: var(--text-secondary)">
                    {file.size}
                  </span>
                  <span class="hidden text-[11px] sm:inline" style="color: var(--text-muted)">
                    {file.updatedAt}
                  </span>
                </div>
              </button>
            {/each}
          </div>
        </VCard>
      {/if}
    </div>
  </div>

  <VDrawer
    bind:open={previewOpen}
    title={selectedFile?.name ?? 'File Details'}
    description="Inspect object metadata, copy S3 URI, or rename/remove"
  >
    {#if selectedFile}
      <div class="space-y-4">
        <div
          class="flex h-36 flex-col items-center justify-center rounded-xl border border-dashed"
          style="border-color: var(--border-strong); background-color: var(--bg-subtle)"
        >
          <FileText size={30} style="color: var(--primary)" />
          <span class="mt-2 font-mono text-xs font-semibold">
            {selectedFile.kind.toUpperCase()} PREVIEW
          </span>
        </div>
        <VDescriptionList
          columns={1}
          items={[
            { label: 'Folder', value: selectedFile.folder },
            { label: 'Size', value: selectedFile.size, mono: true },
            { label: 'Uploaded By', value: selectedFile.owner },
            { label: 'Last Modified', value: selectedFile.updatedAt },
            { label: 'S3 URI', value: selectedFile.bucketPath, mono: true, copyable: true }
          ]}
        />
      </div>
    {/if}
    {#snippet footer()}
      {#if selectedFile}
        {@const current = selectedFile}
        <VButton variant="secondary" size="sm" onclick={() => renameFile(current)}>
          <Pencil size={13} /> Rename
        </VButton>
        <VButton variant="danger" size="sm" onclick={() => deleteFile(current)}>
          <Trash2 size={13} /> Delete
        </VButton>
      {/if}
    {/snippet}
  </VDrawer>

  <VModal bind:open={uploadModalOpen} title="Upload to S3 Bucket" size="lg">
    <VFileUpload onUpload={handleUpload} />
    {#snippet footer()}
      <VButton variant="primary" onclick={() => (uploadModalOpen = false)}>Done</VButton>
    {/snippet}
  </VModal>
</div>
