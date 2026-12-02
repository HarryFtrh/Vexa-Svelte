<script lang="ts">
  import autoAnimate from '@formkit/auto-animate';
  import { INITIAL_KANBAN, type KanbanColumn, type KanbanTask } from '#lib/data';
  import { toast } from '#lib/stores/toast.svelte';
  import { dialog } from '#lib/stores/dialog.svelte';
  import { VBadge, VButton, VDrawer, VInput, VPageHeader, VSelect, VTextarea } from '#lib/components/ui';
  import { Plus, MessageSquare, Paperclip, ArrowRight, Trash2, Calendar } from '@lucide/svelte';

  let columns = $state<KanbanColumn[]>(
    INITIAL_KANBAN.map((c) => ({ ...c, tasks: c.tasks.map((t) => ({ ...t })) }))
  );
  let newTaskTitle = $state<Record<string, string>>({});
  let dragging = $state<{ fromColIdx: number; taskId: string } | null>(null);
  let dragOverColIdx = $state<number | null>(null);
  const laneDots = ['var(--warning)', 'var(--primary)', 'var(--success)'];
  let detailOpen = $state(false);
  let activeTask = $state<{ colIdx: number; task: KanbanTask } | null>(null);

  const openTaskDetail = (colIdx: number, task: KanbanTask) => {
    activeTask = { colIdx, task };
    detailOpen = true;
  };

  const changeTaskStage = (targetColTitle: string) => {
    if (!activeTask) return;
    const targetIdx = columns.findIndex((c) => c.title === targetColTitle);
    if (targetIdx === -1 || targetIdx === activeTask.colIdx) return;
    const { colIdx, task } = activeTask;
    columns[colIdx].tasks = columns[colIdx].tasks.filter((t) => t.id !== task.id);
    columns[targetIdx].tasks.push(task);
    activeTask = { colIdx: targetIdx, task };
    toast.info(`Moved to ${targetColTitle}`);
  };

  const addTask = (e: Event, colId: string) => {
    e.preventDefault();
    const title = (newTaskTitle[colId] || '').trim();
    if (!title) return;
    const col = columns.find((c) => c.id === colId);
    if (!col) return;
    col.tasks.push({
      id: `k-${Date.now()}`,
      title,
      tag: 'App',
      tagColor: 'primary',
      dueDate: '05 Dec',
      comments: 0,
      attachments: 0,
      assignees: ['HA'],
      description: ''
    });
    newTaskTitle[colId] = '';
    toast.success('Task added', { description: `Added "${title}" to ${col.title}.` });
  };

  const moveTask = (fromColIdx: number, task: KanbanTask) => {
    const nextColIdx = (fromColIdx + 1) % columns.length;
    columns[fromColIdx].tasks = columns[fromColIdx].tasks.filter((t) => t.id !== task.id);
    columns[nextColIdx].tasks.push(task);
    toast.info(`Moved to ${columns[nextColIdx].title}`, { description: task.title });
  };

  const deleteTask = async (colIdx: number, taskId: string) => {
    const target = columns[colIdx]?.tasks.find((t) => t.id === taskId);
    const ok = await dialog.confirm({
      title: 'Delete Kanban Task?',
      description: target ? `Remove "${target.title}" permanently from this board?` : 'Remove this card?',
      tone: 'danger',
      confirmText: 'Delete Task'
    });
    if (!ok) return;
    columns[colIdx].tasks = columns[colIdx].tasks.filter((t) => t.id !== taskId);
    detailOpen = false;
    toast.success('Task removed');
  };

  const onDragStart = (fromColIdx: number, taskId: string, e: DragEvent) => {
    dragging = { fromColIdx, taskId };
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', taskId);
    }
  };

  const onDropColumn = (targetColIdx: number) => {
    const payload = dragging;
    dragging = null;
    dragOverColIdx = null;
    if (!payload || payload.fromColIdx === targetColIdx) return;
    const sourceCol = columns[payload.fromColIdx];
    const targetCol = columns[targetColIdx];
    const task = sourceCol?.tasks.find((t) => t.id === payload.taskId);
    if (!task || !targetCol) return;
    sourceCol.tasks = sourceCol.tasks.filter((t) => t.id !== task.id);
    targetCol.tasks.push(task);
    toast.info(`Moved to ${targetCol.title}`, { description: task.title });
  };
</script>

<div class="vexa-page-enter space-y-5">
  <VPageHeader
    title="Kanban Board"
    subtitle="Organize sprint tasks, add cards, and advance items across workflow stages."
  >
    {#snippet actions()}
      <VBadge variant="neutral">{columns.reduce((acc, c) => acc + c.tasks.length, 0)} total cards</VBadge>
    {/snippet}
  </VPageHeader>

  <div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
    {#each columns as col, colIdx (col.id)}
      <div
        role="region"
        aria-label={col.title}
        class="flex flex-col space-y-3 rounded-xl border p-3.5 transition-colors"
        style={dragOverColIdx === colIdx
          ? 'border-color: var(--primary); background-color: color-mix(in srgb, var(--primary-soft) 45%, transparent)'
          : 'border-color: var(--border-color); background-color: color-mix(in srgb, var(--bg-subtle) 60%, transparent)'}
        ondragover={(e) => {
          e.preventDefault();
          dragOverColIdx = colIdx;
        }}
        ondragleave={() => {
          if (dragOverColIdx === colIdx) dragOverColIdx = null;
        }}
        ondrop={(e) => {
          e.preventDefault();
          onDropColumn(colIdx);
        }}
      >
        <div class="flex items-center justify-between px-1">
          <div class="flex items-center gap-2">
            <span class="h-2 w-2 rounded-full" style="background-color: {laneDots[colIdx % laneDots.length]}"
            ></span>
            <h2 class="text-xs font-semibold tracking-wider uppercase">{col.title}</h2>
          </div>
          <VBadge variant="neutral">{col.tasks.length}</VBadge>
        </div>

        <div use:autoAnimate={{ duration: 180 }} class="flex-1 space-y-2.5">
          {#each col.tasks as task (task.id)}
            <div
              role="button"
              tabindex="0"
              draggable="true"
              class="vexa-card-interactive cursor-grab space-y-2.5 p-4 active:cursor-grabbing {dragging?.taskId ===
              task.id
                ? 'opacity-50'
                : ''}"
              ondragstart={(e) => onDragStart(colIdx, task.id, e)}
              ondragend={() => {
                dragging = null;
                dragOverColIdx = null;
              }}
              onclick={() => openTaskDetail(colIdx, task)}
              onkeydown={(e) => {
                if (e.key === 'Enter') openTaskDetail(colIdx, task);
              }}
            >
              <div class="flex items-center justify-between gap-2">
                <VBadge variant={task.tagColor}>{task.tag}</VBadge>
                <div class="flex items-center gap-1">
                  <button
                    type="button"
                    class="cursor-pointer rounded p-1 hover:opacity-80"
                    style="color: var(--primary)"
                    title="Move next"
                    onclick={(e) => {
                      e.stopPropagation();
                      moveTask(colIdx, task);
                    }}
                  >
                    <ArrowRight size={14} />
                  </button>
                  <button
                    type="button"
                    class="cursor-pointer rounded p-1 hover:opacity-80"
                    style="color: var(--danger)"
                    title="Delete"
                    onclick={(e) => {
                      e.stopPropagation();
                      deleteTask(colIdx, task.id);
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <p class="text-xs leading-snug font-semibold">{task.title}</p>
              {#if task.description}
                <p class="line-clamp-2 text-[11px] leading-relaxed" style="color: var(--text-secondary)">
                  {task.description}
                </p>
              {/if}

              <div
                class="flex items-center justify-between border-t pt-2 text-[11px]"
                style="border-color: var(--border-color); color: var(--text-muted)"
              >
                <div class="flex items-center gap-2.5">
                  <span class="inline-flex items-center gap-1 font-mono text-[10px]">
                    <Calendar size={11} />
                    {task.dueDate}
                  </span>
                  <span class="inline-flex items-center gap-1">
                    <Paperclip size={11} />
                    {task.attachments}
                  </span>
                  <span class="inline-flex items-center gap-1">
                    <MessageSquare size={11} />
                    {task.comments}
                  </span>
                </div>
                <div class="flex -space-x-1.5">
                  {#each task.assignees as a}
                    <span
                      class="flex h-5 w-5 items-center justify-center rounded-full font-mono text-[9px] font-bold text-white ring-2"
                      style="background-color: var(--primary); --tw-ring-color: var(--bg-card)"
                    >
                      {a}
                    </span>
                  {/each}
                </div>
              </div>
            </div>
          {/each}
        </div>

        <form class="flex gap-2 pt-1" onsubmit={(e) => addTask(e, col.id)}>
          <input
            bind:value={newTaskTitle[col.id]}
            placeholder="+ Add task..."
            class="vexa-input flex-1 px-3 py-1.5 text-xs"
          />
          <button
            type="submit"
            class="vexa-btn-primary cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-semibold"
          >
            <Plus size={14} />
          </button>
        </form>
      </div>
    {/each}
  </div>

  <VDrawer
    bind:open={detailOpen}
    title="Edit Sprint Task"
    description="Update card details, due date, or move across workflow stages"
  >
    {#if activeTask}
      <div class="space-y-4">
        <VInput bind:value={activeTask.task.title} label="Task Title" />
        <VTextarea
          bind:value={activeTask.task.description}
          label="Description"
          rows={4}
          placeholder="Add implementation details..."
        />
        <div class="grid grid-cols-2 gap-3">
          <VInput bind:value={activeTask.task.tag} label="Tag" />
          <VInput bind:value={activeTask.task.dueDate} label="Due Date" />
        </div>
        <VSelect
          value={columns[activeTask.colIdx]?.title ?? ''}
          label="Workflow Stage"
          options={columns.map((c) => c.title)}
          onchange={(v) => changeTaskStage(v)}
        />
      </div>
    {/if}
    {#snippet footer()}
      {#if activeTask}
        {@const current = activeTask}
        <VButton variant="danger" size="sm" onclick={() => deleteTask(current.colIdx, current.task.id)}>
          Delete
        </VButton>
        <VButton
          variant="primary"
          size="sm"
          onclick={() => {
            detailOpen = false;
            toast.success('Task updated');
          }}
        >
          Save Changes
        </VButton>
      {/if}
    {/snippet}
  </VDrawer>
</div>
