<script lang="ts">
  import { onDestroy } from 'svelte';
  import { UploadCloud, FileText, CheckCircle2, AlertCircle, X, RotateCcw, Loader2 } from '@lucide/svelte';
  import { toast } from '#lib/stores/toast.svelte';
  import { compressImageFile } from '#lib/utils/image';
  import { validateUploadFile } from '#lib/utils/uploadValidation';

  export interface UploadEntry {
    id: string;
    file: File;
    name: string;
    size: number;
    preview?: string;
    progress: number;
    status: 'uploading' | 'done' | 'error';
    error?: string;
  }

  let {
    accept = '*/*',
    multiple = true,
    maxSizeMb = 10,
    maxFiles,
    allowDuplicates = false,
    autoCompressImages = false,
    onUpload,
    onUploaded,
    onRejected
  }: {
    accept?: string;
    multiple?: boolean;
    maxSizeMb?: number;
    maxFiles?: number;
    allowDuplicates?: boolean;
    autoCompressImages?: boolean;
    onUpload?: (file: File, onProgress: (pct: number) => void) => Promise<void>;
    onUploaded?: (file: File) => void;
    onRejected?: (payload: { file: File; reason: string }) => void;
  } = $props();

  let inputEl: HTMLInputElement | undefined = $state();
  let dragging = $state(false);
  let entries = $state<UploadEntry[]>([]);
  const timers: Record<string, ReturnType<typeof setInterval>> = {};

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const startUpload = async (id: string) => {
    const entry = entries.find((e) => e.id === id);
    if (!entry) return;
    entry.status = 'uploading';
    entry.progress = 0;
    entry.error = undefined;

    if (onUpload) {
      try {
        await onUpload(entry.file, (pct) => {
          entry.progress = Math.min(100, Math.max(0, Math.round(pct)));
        });
        entry.progress = 100;
        entry.status = 'done';
        onUploaded?.(entry.file);
        toast.success('Upload complete', { description: entry.name });
      } catch (err) {
        entry.status = 'error';
        entry.error = err instanceof Error ? err.message : 'Upload failed';
        toast.error('Upload failed', { description: entry.name });
      }
      return;
    }

    const timer = setInterval(() => {
      const target = entries.find((e) => e.id === id);
      if (!target) {
        clearInterval(timer);
        delete timers[id];
        return;
      }
      const step = Math.floor(Math.random() * 18) + 8;
      target.progress = Math.min(100, target.progress + step);
      if (target.progress >= 100) {
        clearInterval(timer);
        delete timers[id];
        target.status = 'done';
        onUploaded?.(target.file);
        toast.success('File uploaded', { description: `${target.name} (${formatBytes(target.size)})` });
      }
    }, 180);
    timers[id] = timer;
  };

  const addFiles = async (fileList: FileList | null) => {
    if (!fileList) return;
    for (const rawFile of Array.from(fileList)) {
      const id = `up-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const activeCount = entries.filter((e) => e.status !== 'error').length;
      if (maxFiles !== undefined && activeCount >= maxFiles) {
        const reason = `Maximum ${maxFiles} file${maxFiles > 1 ? 's' : ''} allowed`;
        onRejected?.({ file: rawFile, reason });
        toast.error('File limit reached', { description: `${rawFile.name}: ${reason}.` });
        continue;
      }

      const validation = validateUploadFile(rawFile, {
        accept,
        maxSizeMb,
        allowDuplicates,
        existingFiles: entries.map((e) => e.file)
      });

      if (!validation.valid) {
        const reason = validation.reason ?? 'Invalid file';
        entries = [
          {
            id,
            file: rawFile,
            name: rawFile.name,
            size: rawFile.size,
            preview: rawFile.type.startsWith('image/') ? URL.createObjectURL(rawFile) : undefined,
            progress: 0,
            status: 'error',
            error: reason
          },
          ...entries
        ];
        onRejected?.({ file: rawFile, reason });
        toast.error('File rejected', { description: `${rawFile.name} — ${reason}.` });
        continue;
      }

      const processedFile =
        autoCompressImages && rawFile.type.startsWith('image/')
          ? await compressImageFile(rawFile).catch(() => rawFile)
          : rawFile;

      const preview = processedFile.type.startsWith('image/')
        ? URL.createObjectURL(processedFile)
        : undefined;

      entries = [
        {
          id,
          file: processedFile,
          name: processedFile.name,
          size: processedFile.size,
          preview,
          progress: 0,
          status: 'uploading'
        },
        ...entries
      ];
      startUpload(id);
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    dragging = false;
    addFiles(e.dataTransfer?.files ?? null);
  };

  const onInputChange = (e: Event) => {
    const input = e.currentTarget as HTMLInputElement;
    addFiles(input.files);
    input.value = '';
  };

  const removeEntry = (id: string) => {
    const timer = timers[id];
    if (timer) {
      clearInterval(timer);
      delete timers[id];
    }
    const found = entries.find((e) => e.id === id);
    if (found?.preview) URL.revokeObjectURL(found.preview);
    entries = entries.filter((e) => e.id !== id);
  };

  onDestroy(() => {
    Object.values(timers).forEach((t) => clearInterval(t));
    entries.forEach((e) => e.preview && URL.revokeObjectURL(e.preview));
  });
</script>

<div class="space-y-3">
  <div
    role="button"
    tabindex="0"
    class="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-4 py-7 text-center transition"
    style={dragging
      ? 'border-color: var(--primary); background-color: var(--primary-soft);'
      : 'border-color: var(--border-strong); background-color: var(--bg-subtle);'}
    onclick={() => inputEl?.click()}
    onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && inputEl?.click()}
    ondragover={(e) => {
      e.preventDefault();
      dragging = true;
    }}
    ondragleave={(e) => {
      e.preventDefault();
      dragging = false;
    }}
    ondrop={onDrop}
  >
    <input bind:this={inputEl} type="file" class="hidden" {accept} {multiple} onchange={onInputChange} />
    <div
      class="mb-2 flex h-10 w-10 items-center justify-center rounded-lg"
      style="background: var(--bg-card); color: var(--primary); border: 1px solid var(--border-color)"
    >
      <UploadCloud size={18} />
    </div>
    <p class="text-xs font-semibold">Click to upload or drag and drop</p>
    <p class="mt-0.5 text-[11px]" style="color: var(--text-muted)">
      Any file up to {maxSizeMb} MB · Supports direct S3 / R2 Presigned URL uploads
    </p>
  </div>

  {#if entries.length > 0}
    <div class="space-y-2">
      {#each entries as item (item.id)}
        <div
          class="space-y-2 rounded-lg border p-3 text-xs"
          style="border-color: var(--border-color); background-color: var(--bg-card)"
        >
          <div class="flex items-center gap-3">
            {#if item.preview}
              <img
                src={item.preview}
                alt={item.name}
                class="h-9 w-9 shrink-0 rounded-md border object-cover"
                style="border-color: var(--border-color)"
              />
            {:else}
              <div
                class="flex h-9 w-9 shrink-0 items-center justify-center rounded-md"
                style="background: var(--bg-subtle); color: var(--text-secondary)"
              >
                <FileText size={16} />
              </div>
            {/if}

            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-2">
                <p class="truncate font-semibold">{item.name}</p>
                <span class="shrink-0 font-mono text-[11px]" style="color: var(--text-muted)">
                  {#if item.status === 'uploading'}
                    {item.progress}%
                  {:else if item.status === 'done'}
                    Done
                  {:else}
                    Failed
                  {/if}
                </span>
              </div>
              <p
                class="text-[11px]"
                style="color: {item.status === 'error' ? 'var(--danger)' : 'var(--text-muted)'}"
              >
                {item.error ?? formatBytes(item.size)}
              </p>
            </div>

            <div class="flex shrink-0 items-center gap-1">
              {#if item.status === 'uploading'}
                <Loader2 size={14} class="animate-spin" style="color: var(--primary)" />
              {:else if item.status === 'done'}
                <CheckCircle2 size={15} style="color: var(--success)" />
              {:else}
                <AlertCircle size={15} style="color: var(--danger)" />
              {/if}

              {#if item.status === 'error'}
                <button
                  type="button"
                  aria-label="Retry upload"
                  class="rounded p-1 hover:opacity-80"
                  style="color: var(--primary)"
                  onclick={() => startUpload(item.id)}
                >
                  <RotateCcw size={13} />
                </button>
              {/if}
              <button
                type="button"
                aria-label="Remove file"
                class="rounded p-1 hover:opacity-80"
                style="color: var(--text-muted)"
                onclick={() => removeEntry(item.id)}
              >
                <X size={13} />
              </button>
            </div>
          </div>

          <div class="h-1.5 w-full overflow-hidden rounded-full" style="background-color: var(--bg-subtle)">
            <div
              class="h-full rounded-full transition-all duration-150"
              style="width: {item.progress}%; background-color: {item.status === 'done'
                ? 'var(--success)'
                : item.status === 'error'
                  ? 'var(--danger)'
                  : 'var(--primary)'}"
            ></div>
          </div>
        </div>
      {/each}
    </div>
  {/if}
</div>
