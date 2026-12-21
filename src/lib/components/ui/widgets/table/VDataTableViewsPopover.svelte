<script lang="ts">
  import VPopover from '../../overlays/VPopover.svelte';
  import { Bookmark, Plus, RotateCcw, Trash2 } from '@lucide/svelte';
  import type { SavedTableView } from './tableTypes';

  let {
    views,
    activeViewId,
    onSave,
    onApply,
    onDelete,
    onReset
  }: {
    views: SavedTableView[];
    activeViewId: string;
    onSave: (name: string) => void;
    onApply: (view: SavedTableView) => void;
    onDelete: (id: string) => void;
    onReset: () => void;
  } = $props();

  let newViewName = $state('');

  const handleSubmit = (e: Event) => {
    e.preventDefault();
    const name = newViewName.trim();
    if (!name) return;
    onSave(name);
    newViewName = '';
  };
</script>

<VPopover title="Saved Views" width="16.5rem" align="right">
  {#snippet trigger()}
    <button
      type="button"
      class="vexa-btn-press border-border/80 bg-card hover:bg-subtle text-secondary hover:text-foreground inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors"
    >
      <Bookmark class="text-primary" size={13} />
      <span>Views</span>
      {#if views.length > 0}
        <span class="font-mono-num bg-subtle text-muted rounded px-1 py-0.5 text-[10px]">
          {views.length}
        </span>
      {/if}
    </button>
  {/snippet}
  {#snippet children({ close })}
    <div class="space-y-2.5">
      <form class="flex items-center gap-1.5" onsubmit={handleSubmit}>
        <input
          bind:value={newViewName}
          type="text"
          placeholder="Save current view..."
          class="vexa-input h-7 min-w-0 flex-1 rounded-md px-2 text-xs"
        />
        <button
          type="submit"
          disabled={!newViewName.trim()}
          aria-label="Save view"
          class="vexa-btn-primary inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Plus size={13} />
        </button>
      </form>

      {#if views.length > 0}
        <div class="max-h-44 space-y-1 overflow-y-auto">
          {#each views as view (view.id)}
            <div
              class="flex items-center justify-between gap-1 rounded-md px-2 py-1.5 text-xs transition {activeViewId ===
              view.id
                ? 'bg-primary-soft text-primary'
                : 'vexa-table-row'}"
            >
              <button
                type="button"
                class="min-w-0 flex-1 cursor-pointer truncate text-left font-medium"
                onclick={() => {
                  onApply(view);
                  close();
                }}
              >
                {view.name}
              </button>
              <button
                type="button"
                aria-label="Delete view"
                class="text-muted hover:text-danger shrink-0 cursor-pointer p-0.5"
                onclick={(e) => {
                  e.stopPropagation();
                  onDelete(view.id);
                }}
              >
                <Trash2 size={11} />
              </button>
            </div>
          {/each}
        </div>
      {:else}
        <p class="text-muted py-1 text-[11px]">
          Save your current search, sort, density, and visible columns.
        </p>
      {/if}

      <div class="border-border border-t pt-2">
        <button
          type="button"
          class="text-muted hover:text-foreground inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium"
          onclick={() => {
            onReset();
            close();
          }}
        >
          <RotateCcw size={11} /> Reset table state
        </button>
      </div>
    </div>
  {/snippet}
</VPopover>
