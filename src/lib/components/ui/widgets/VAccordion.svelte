<script lang="ts">
  import { untrack } from 'svelte';
  import { ChevronDown } from '@lucide/svelte';

  export interface VAccordionItem {
    id?: string;
    title: string;
    content: string;
  }

  let {
    items,
    multiple = false,
    defaultOpen = 0
  }: {
    items: VAccordionItem[];
    multiple?: boolean;
    defaultOpen?: number | number[];
  } = $props();

  const resolveInitial = (val: number | number[]) => (Array.isArray(val) ? [...val] : val >= 0 ? [val] : []);

  let openIndexes = $state<number[]>(untrack(() => resolveInitial(defaultOpen)));

  const isOpen = (idx: number) => openIndexes.includes(idx);

  const toggle = (idx: number) => {
    if (isOpen(idx)) {
      openIndexes = openIndexes.filter((i) => i !== idx);
    } else if (multiple) {
      openIndexes = [...openIndexes, idx];
    } else {
      openIndexes = [idx];
    }
  };
</script>

<div class="space-y-2">
  {#each items as item, idx (item.id ?? item.title)}
    {@const expanded = isOpen(idx)}
    <div class="border-border bg-card overflow-hidden rounded-lg border transition-colors">
      <button
        type="button"
        aria-expanded={expanded}
        class="vexa-table-row flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-left text-xs font-semibold"
        onclick={() => toggle(idx)}
      >
        <span>{item.title}</span>
        <ChevronDown
          size={15}
          class="shrink-0 transition-transform duration-200 {expanded ? 'rotate-180' : ''} text-muted"
        />
      </button>
      <div class="vexa-nav-accordion" data-open={expanded ? 'true' : 'false'}>
        <div>
          <div class="border-border text-secondary border-t px-3.5 py-2.5 text-xs leading-relaxed">
            {item.content}
          </div>
        </div>
      </div>
    </div>
  {/each}
</div>
