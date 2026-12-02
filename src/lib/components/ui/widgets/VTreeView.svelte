<script module lang="ts">
  export interface TreeNode {
    id: string;
    label: string;
    code?: string;
    badge?: string;
    children?: TreeNode[];
  }
</script>

<script lang="ts">
  import { ChevronDown, ChevronRight, Folder, FileText, Search } from '@lucide/svelte';

  let {
    nodes,
    selectedId = null,
    searchable = true,
    searchPlaceholder = 'Filter hierarchy…',
    onselect
  }: {
    nodes: TreeNode[];
    selectedId?: string | null;
    searchable?: boolean;
    searchPlaceholder?: string;
    onselect?: (node: TreeNode) => void;
  } = $props();

  let query = $state('');
  let expanded = $state<Record<string, boolean>>({});

  function toggle(id: string) {
    expanded = { ...expanded, [id]: !expanded[id] };
  }

  interface FlatRow {
    node: TreeNode;
    depth: number;
    hasChildren: boolean;
  }

  let flattened = $derived.by<FlatRow[]>(() => {
    const q = query.trim().toLowerCase();
    const rows: FlatRow[] = [];

    const matchesTree = (node: TreeNode): boolean => {
      if (!q) return true;
      const text = `${node.code ?? ''} ${node.label}`.toLowerCase();
      if (text.includes(q)) return true;
      return Boolean(node.children?.some(matchesTree));
    };

    const walk = (list: TreeNode[], depth: number) => {
      for (const node of list) {
        if (!matchesTree(node)) continue;
        const hasChildren = Boolean(node.children && node.children.length > 0);
        rows.push({ node, depth, hasChildren });
        if (hasChildren && (q || expanded[node.id])) {
          walk(node.children!, depth + 1);
        }
      }
    };

    walk(nodes, 0);
    return rows;
  });
</script>

<div class="border-border bg-card rounded-[var(--radius-md)] border p-3">
  {#if searchable}
    <div
      class="border-border bg-input mb-2.5 flex items-center gap-2 rounded-[var(--radius-sm)] border px-2.5 py-1.5"
    >
      <Search class="text-muted h-3.5 w-3.5" />
      <input
        bind:value={query}
        type="text"
        placeholder={searchPlaceholder}
        class="text-foreground w-full bg-transparent text-xs outline-none"
      />
    </div>
  {/if}

  <div class="max-h-80 space-y-0.5 overflow-y-auto">
    {#each flattened as row (row.node.id)}
      <div
        class="flex items-center gap-1.5 rounded-[var(--radius-sm)] px-2 py-1.5 text-xs transition-colors {selectedId ===
        row.node.id
          ? 'bg-primary/14 text-primary font-semibold'
          : 'text-foreground hover:bg-subtle'}"
        style:padding-left={`${row.depth * 18 + 8}px`}
      >
        {#if row.hasChildren}
          <button
            type="button"
            class="text-muted flex h-4 w-4 items-center justify-center"
            onclick={(e) => {
              e.stopPropagation();
              toggle(row.node.id);
            }}
          >
            {#if query || expanded[row.node.id]}
              <ChevronDown class="h-3.5 w-3.5" />
            {:else}
              <ChevronRight class="h-3.5 w-3.5" />
            {/if}
          </button>
        {:else}
          <span class="inline-block w-4"></span>
        {/if}

        {#if row.hasChildren}
          <Folder class="text-primary h-3.5 w-3.5 shrink-0" />
        {:else}
          <FileText class="text-muted h-3.5 w-3.5 shrink-0" />
        {/if}

        <button
          type="button"
          class="flex flex-1 items-center justify-between gap-2 text-left"
          onclick={() => onselect?.(row.node)}
        >
          <span class="truncate">
            {#if row.node.code}
              <span class="mr-1.5 font-mono text-[11px] opacity-75">{row.node.code}</span>
            {/if}
            {row.node.label}
          </span>
          {#if row.node.badge}
            <span class="bg-subtle text-muted shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px]">
              {row.node.badge}
            </span>
          {/if}
        </button>
      </div>
    {/each}
  </div>
</div>
