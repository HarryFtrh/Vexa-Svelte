<script lang="ts">
  import { Bold, Code, Eye, Heading2, Italic, Link2, List, PenLine, Quote } from '@lucide/svelte';

  interface InlinePart {
    kind: 'text' | 'bold' | 'italic' | 'code';
    text: string;
  }

  let {
    value = $bindable(''),
    label = '',
    placeholder = 'Write using Markdown formatting...',
    rows = 6
  }: {
    value?: string;
    label?: string;
    placeholder?: string;
    rows?: number;
  } = $props();

  let mode = $state<'write' | 'preview'>('write');
  let textareaEl: HTMLTextAreaElement | null = $state(null);

  const insertSyntax = (before: string, after = '', fallback = 'text') => {
    if (!textareaEl) {
      value = `${value}${before}${fallback}${after}`;
      return;
    }
    const start = textareaEl.selectionStart;
    const end = textareaEl.selectionEnd;
    const selected = value.slice(start, end) || fallback;
    value = value.slice(0, start) + before + selected + after + value.slice(end);
  };

  const parseInline = (line: string): InlinePart[] => {
    const parts: InlinePart[] = [];
    const regex = /(\*\*[^*]+\*\*|_[^_]+_|`[^`]+`)/g;
    let last = 0;
    for (const m of line.matchAll(regex)) {
      const idx = m.index ?? 0;
      if (idx > last) parts.push({ kind: 'text', text: line.slice(last, idx) });
      const raw = m[0];
      if (raw.startsWith('**')) parts.push({ kind: 'bold', text: raw.slice(2, -2) });
      else if (raw.startsWith('_')) parts.push({ kind: 'italic', text: raw.slice(1, -1) });
      else parts.push({ kind: 'code', text: raw.slice(1, -1) });
      last = idx + raw.length;
    }
    if (last < line.length) parts.push({ kind: 'text', text: line.slice(last) });
    return parts.length ? parts : [{ kind: 'text', text: ' ' }];
  };

  let previewBlocks = $derived(
    value.split('\n').map((line) => {
      if (line.startsWith('## ')) return { type: 'h2', parts: parseInline(line.slice(3)) };
      if (line.startsWith('> ')) return { type: 'quote', parts: parseInline(line.slice(2)) };
      if (line.startsWith('- ')) return { type: 'li', parts: parseInline(line.slice(2)) };
      return { type: 'p', parts: parseInline(line) };
    })
  );
</script>

<div class="space-y-1.5">
  {#if label}
    <span class="block text-xs font-medium" style="color: var(--text-secondary)">{label}</span>
  {/if}
  <div
    class="overflow-hidden rounded-lg border"
    style="border-color: var(--border-color); background-color: var(--bg-card)"
  >
    <div
      class="flex flex-wrap items-center justify-between gap-2 border-b px-2.5 py-1.5"
      style="border-color: var(--border-color); background-color: var(--bg-subtle)"
    >
      <div class="flex items-center gap-0.5">
        <button
          type="button"
          class="cursor-pointer rounded p-1.5 transition hover:opacity-75"
          style="color: var(--text-secondary)"
          title="Bold"
          onclick={() => insertSyntax('**', '**', 'bold text')}
        >
          <Bold size={13} />
        </button>
        <button
          type="button"
          class="cursor-pointer rounded p-1.5 transition hover:opacity-75"
          style="color: var(--text-secondary)"
          title="Italic"
          onclick={() => insertSyntax('_', '_', 'italic text')}
        >
          <Italic size={13} />
        </button>
        <button
          type="button"
          class="cursor-pointer rounded p-1.5 transition hover:opacity-75"
          style="color: var(--text-secondary)"
          title="Heading"
          onclick={() => insertSyntax('\n## ', '', 'Section Title')}
        >
          <Heading2 size={13} />
        </button>
        <button
          type="button"
          class="cursor-pointer rounded p-1.5 transition hover:opacity-75"
          style="color: var(--text-secondary)"
          title="Bullet List"
          onclick={() => insertSyntax('\n- ', '', 'List item')}
        >
          <List size={13} />
        </button>
        <button
          type="button"
          class="cursor-pointer rounded p-1.5 transition hover:opacity-75"
          style="color: var(--text-secondary)"
          title="Quote"
          onclick={() => insertSyntax('\n> ', '', 'Quoted note')}
        >
          <Quote size={13} />
        </button>
        <button
          type="button"
          class="cursor-pointer rounded p-1.5 transition hover:opacity-75"
          style="color: var(--text-secondary)"
          title="Inline Code"
          onclick={() => insertSyntax('`', '`', 'code')}
        >
          <Code size={13} />
        </button>
        <button
          type="button"
          class="cursor-pointer rounded p-1.5 transition hover:opacity-75"
          style="color: var(--text-secondary)"
          title="Link"
          onclick={() => insertSyntax('[', '](https://vexa.dev)', 'Vexa Docs')}
        >
          <Link2 size={13} />
        </button>
      </div>

      <div
        class="inline-flex rounded-md border p-0.5 text-[11px]"
        style="border-color: var(--border-color); background-color: var(--bg-card)"
      >
        <button
          type="button"
          class="flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 font-medium transition"
          style={mode === 'write'
            ? 'background-color: var(--primary-soft); color: var(--primary)'
            : 'color: var(--text-muted)'}
          onclick={() => (mode = 'write')}
        >
          <PenLine size={11} /> Write
        </button>
        <button
          type="button"
          class="flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 font-medium transition"
          style={mode === 'preview'
            ? 'background-color: var(--primary-soft); color: var(--primary)'
            : 'color: var(--text-muted)'}
          onclick={() => (mode = 'preview')}
        >
          <Eye size={11} /> Preview
        </button>
      </div>
    </div>

    {#if mode === 'write'}
      <textarea
        bind:this={textareaEl}
        {rows}
        bind:value
        {placeholder}
        class="w-full resize-y bg-transparent p-3 font-mono text-xs leading-relaxed outline-none"
        style="color: var(--text-primary)"></textarea>
    {:else}
      <div class="min-h-[140px] space-y-1.5 p-3 text-xs leading-relaxed">
        {#each previewBlocks as block, i (i)}
          {#if block.type === 'h2'}
            <h4 class="pt-1 text-sm font-bold">
              {#each block.parts as p, pi (pi)}
                {#if p.kind === 'bold'}<strong>{p.text}</strong>{:else if p.kind === 'italic'}<em>
                    {p.text}
                  </em>{:else if p.kind === 'code'}<code
                    class="rounded px-1 py-0.5 font-mono text-[11px]"
                    style="background-color: var(--bg-subtle)"
                  >
                    {p.text}
                  </code>{:else}{p.text}{/if}
              {/each}
            </h4>
          {:else if block.type === 'quote'}
            <blockquote
              class="border-l-2 pl-2.5 italic"
              style="border-color: var(--primary); color: var(--text-secondary)"
            >
              {#each block.parts as p, pi (pi)}
                {#if p.kind === 'bold'}<strong>{p.text}</strong>{:else if p.kind === 'italic'}<em>
                    {p.text}
                  </em>{:else if p.kind === 'code'}<code
                    class="rounded px-1 py-0.5 font-mono text-[11px]"
                    style="background-color: var(--bg-subtle)"
                  >
                    {p.text}
                  </code>{:else}{p.text}{/if}
              {/each}
            </blockquote>
          {:else if block.type === 'li'}
            <div class="flex gap-1.5">
              <span style="color: var(--primary)">•</span>
              <span>
                {#each block.parts as p, pi (pi)}
                  {#if p.kind === 'bold'}<strong>{p.text}</strong>{:else if p.kind === 'italic'}<em>
                      {p.text}
                    </em>{:else if p.kind === 'code'}<code
                      class="rounded px-1 py-0.5 font-mono text-[11px]"
                      style="background-color: var(--bg-subtle)"
                    >
                      {p.text}
                    </code>{:else}{p.text}{/if}
                {/each}
              </span>
            </div>
          {:else}
            <p style="color: var(--text-secondary)">
              {#each block.parts as p, pi (pi)}
                {#if p.kind === 'bold'}<strong>{p.text}</strong>{:else if p.kind === 'italic'}<em>
                    {p.text}
                  </em>{:else if p.kind === 'code'}<code
                    class="rounded px-1 py-0.5 font-mono text-[11px]"
                    style="background-color: var(--bg-subtle)"
                  >
                    {p.text}
                  </code>{:else}{p.text}{/if}
              {/each}
            </p>
          {/if}
        {/each}
      </div>
    {/if}
  </div>
</div>
