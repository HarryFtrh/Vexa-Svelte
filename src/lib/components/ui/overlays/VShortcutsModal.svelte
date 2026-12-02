<script lang="ts">
  import VModal from './VModal.svelte';
  import { Keyboard } from '@lucide/svelte';

  let { open = $bindable(false) }: { open?: boolean } = $props();

  const groups = [
    {
      title: 'Global Navigation',
      items: [
        { keys: ['⌘', 'K'], label: 'Open Command Palette' },
        { keys: ['B'], label: 'Toggle Sidebar Collapse' },
        { keys: ['T'], label: 'Cycle Theme (Light / Dark / Semi-Dark)' },
        { keys: ['?'], label: 'Toggle Keyboard Shortcuts' },
        { keys: ['Esc'], label: 'Close active modal, drawer, or popover' }
      ]
    },
    {
      title: 'Workspace & Dialogs',
      items: [
        { keys: ['↑', '↓'], label: 'Navigate Command Palette items' },
        { keys: ['Enter'], label: 'Confirm prompt or open selected item' },
        { keys: ['⌘', 'P'], label: 'Print / Save Invoice as PDF' }
      ]
    }
  ];

  const handleKeydown = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null;
    const tag = target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || target?.isContentEditable) return;
    if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      open = !open;
    }
  };
</script>

<svelte:window onkeydown={handleKeydown} />

<VModal bind:open title="Keyboard Shortcuts" size="md">
  <div class="space-y-5">
    {#each groups as group (group.title)}
      <div class="space-y-2">
        <div class="text-muted flex items-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase">
          <Keyboard size={12} />
          {group.title}
        </div>
        <div class="border-border bg-subtle divide-y rounded-lg border">
          {#each group.items as item (item.label)}
            <div class="border-border flex items-center justify-between gap-3 px-3 py-2 text-xs">
              <span class="text-secondary">{item.label}</span>
              <div class="flex items-center gap-1">
                {#each item.keys as k (k)}
                  <kbd class="vexa-kbd">{k}</kbd>
                {/each}
              </div>
            </div>
          {/each}
        </div>
      </div>
    {/each}
  </div>
</VModal>
