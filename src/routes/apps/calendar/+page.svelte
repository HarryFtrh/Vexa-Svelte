<script lang="ts">
  import { INITIAL_CALENDAR_EVENTS, type CalendarEvent } from '#lib/data';
  import type { DateRangeValue } from '#lib/utils/theme';
  import {
    VBadge,
    VButton,
    VCheckbox,
    VDatePicker,
    VDescriptionList,
    VDrawer,
    VEmptyState,
    VInput,
    VModal,
    VPageHeader,
    VSegmented,
    VSelect
  } from '#lib/components/ui';
  import { toast } from '#lib/stores/toast.svelte';
  import { validateCalendarEvent } from '#lib/utils/validation';
  import { ChevronLeft, ChevronRight, Plus, Trash2 } from '@lucide/svelte';

  let events = $state<CalendarEvent[]>(INITIAL_CALENDAR_EVENTS.map((e) => ({ ...e })));
  const categories = ['Business', 'Personal', 'Family', 'Holiday', 'ETC'] as const;
  let activeCategories = $state<string[]>([...categories]);

  let viewYear = $state(2026);
  let viewMonth = $state(10); // November 2026
  let viewMode = $state('Month');
  let modalOpen = $state(false);
  let detailOpen = $state(false);
  let selectedEvent = $state<CalendarEvent | null>(null);

  let formTitle = $state('');
  let formDate = $state<string | DateRangeValue>('2026-11-28');
  let formTime = $state('09:00 AM');
  let formCategory = $state<CalendarEvent['category']>('Business');
  let formLocation = $state('Google Meet');

  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const todayKey = '2026-11-29';

  const formatKey = (y: number, m: number, d: number) =>
    `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

  let monthLabel = $derived(
    new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  );

  let calendarCells = $derived.by(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();
    const cells: Array<{ key: string; day: number; inMonth: boolean }> = [];

    for (let i = firstDay - 1; i >= 0; i--) {
      const d = prevMonthDays - i;
      const prevM = viewMonth === 0 ? 11 : viewMonth - 1;
      const prevY = viewMonth === 0 ? viewYear - 1 : viewYear;
      cells.push({ key: formatKey(prevY, prevM, d), day: d, inMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ key: formatKey(viewYear, viewMonth, d), day: d, inMonth: true });
    }
    while (cells.length < 42) {
      const d = cells.length - (firstDay + daysInMonth) + 1;
      const nextM = viewMonth === 11 ? 0 : viewMonth + 1;
      const nextY = viewMonth === 11 ? viewYear + 1 : viewYear;
      cells.push({ key: formatKey(nextY, nextM, d), day: d, inMonth: false });
    }
    return cells;
  });

  const prevMonth = () => {
    if (viewMonth === 0) {
      viewMonth = 11;
      viewYear--;
    } else viewMonth--;
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      viewMonth = 0;
      viewYear++;
    } else viewMonth++;
  };

  const jumpToday = () => {
    viewYear = 2026;
    viewMonth = 10;
  };

  const catVariant = (cat: CalendarEvent['category']) => {
    if (cat === 'Business') return 'primary';
    if (cat === 'Personal') return 'danger';
    if (cat === 'Family') return 'warning';
    if (cat === 'Holiday') return 'success';
    return 'info';
  };

  const catBgClass = (cat: CalendarEvent['category']) => {
    if (cat === 'Business') return 'bg-primary';
    if (cat === 'Personal') return 'bg-danger';
    if (cat === 'Family') return 'bg-warning';
    if (cat === 'Holiday') return 'bg-success';
    return 'bg-info';
  };

  let visibleEvents = $derived(
    events.filter((e) => activeCategories.includes(e.category)).sort((a, b) => a.date.localeCompare(b.date))
  );

  const eventsOnKey = (key: string) => visibleEvents.filter((e) => e.date === key);

  const toggleCat = (cat: string) => {
    if (activeCategories.includes(cat)) {
      activeCategories = activeCategories.filter((c) => c !== cat);
    } else {
      activeCategories = [...activeCategories, cat];
    }
  };

  const openCreateForDate = (dateKey: string) => {
    formTitle = '';
    formDate = dateKey;
    formTime = '10:00 AM';
    formCategory = 'Business';
    formLocation = 'Google Meet';
    modalOpen = true;
  };

  const openEventDetail = (ev: CalendarEvent) => {
    selectedEvent = ev;
    detailOpen = true;
  };

  let formErrors = $state<Record<string, string[]>>({});

  const addEvent = (e: Event) => {
    e.preventDefault();
    const res = validateCalendarEvent({
      title: formTitle,
      date: typeof formDate === 'string' ? formDate : formDate.start
    });
    if (!res.ok) {
      formErrors = res.errors;
      return;
    }
    formErrors = {};
    const dateStr = typeof formDate === 'string' ? formDate : formDate.start;
    events = [
      ...events,
      {
        id: `ev-${Date.now()}`,
        title: formTitle.trim(),
        date: dateStr,
        time: formTime,
        category: formCategory,
        location: formLocation
      }
    ];
    toast.success('Event scheduled', { description: `${formTitle} · ${dateStr}` });
    modalOpen = false;
  };

  const deleteEvent = (id: string) => {
    const removed = events.find((e) => e.id === id);
    events = events.filter((e) => e.id !== id);
    if (selectedEvent?.id === id) {
      detailOpen = false;
      selectedEvent = null;
    }
    if (removed) {
      toast.show('Event deleted', {
        description: removed.title,
        action: { label: 'Undo', onClick: () => (events = [...events, removed]) }
      });
    }
  };
</script>

<div class="vexa-page-enter space-y-5">
  <VPageHeader
    title="Schedule & Calendar"
    subtitle="Interactive monthly grid & agenda — click any date to create or click an event to inspect"
  >
    {#snippet actions()}
      <VSegmented bind:value={viewMode} options={['Month', 'Agenda']} />
      <VButton variant="primary" size="sm" onclick={() => openCreateForDate(todayKey)}>
        <Plus size={14} /> Add Event
      </VButton>
    {/snippet}
  </VPageHeader>

  <div class="vexa-card grid grid-cols-1 overflow-hidden lg:grid-cols-12">
    <div class="border-border space-y-6 border-b p-5 lg:col-span-3 lg:border-r lg:border-b-0">
      <div>
        <p class="text-muted mb-3 text-[11px] font-semibold tracking-wider uppercase">Event Calendars</p>
        <div class="space-y-2.5">
          {#each categories as cat (cat)}
            <div class="flex items-center justify-between">
              <VCheckbox
                checked={activeCategories.includes(cat)}
                label={cat}
                onchange={() => toggleCat(cat)}
              />
              <span class="h-2.5 w-2.5 rounded-full {catBgClass(cat)}"></span>
            </div>
          {/each}
        </div>
      </div>

      <div class="border-border border-t pt-4">
        <p class="text-muted mb-2.5 text-[11px] font-semibold tracking-wider uppercase">
          Upcoming ({visibleEvents.length})
        </p>
        <div class="space-y-2">
          {#each visibleEvents.slice(0, 6) as ev (ev.id)}
            <button
              type="button"
              class="vexa-table-row border-border bg-subtle flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border p-2.5 text-left text-xs"
              onclick={() => openEventDetail(ev)}
            >
              <div class="min-w-0">
                <p class="truncate font-semibold">{ev.title}</p>
                <p class="font-mono-num text-muted text-[11px]">
                  {ev.date} · {ev.time}
                </p>
              </div>
              <span class="h-2 w-2 shrink-0 rounded-full {catBgClass(ev.category)}"></span>
            </button>
          {/each}
        </div>
      </div>
    </div>

    <div class="flex flex-col lg:col-span-9">
      <div class="border-border flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5">
        <div class="flex items-center gap-2">
          <VButton variant="secondary" size="xs" onclick={prevMonth}>
            <ChevronLeft size={14} />
          </VButton>
          <VButton variant="secondary" size="xs" onclick={nextMonth}>
            <ChevronRight size={14} />
          </VButton>
          <VButton variant="ghost" size="xs" onclick={jumpToday}>Today</VButton>
          <h2 class="ml-2 text-sm font-bold tracking-tight">{monthLabel}</h2>
        </div>
        <span class="text-muted text-[11px]">Click any cell to schedule</span>
      </div>

      {#if viewMode === 'Month'}
        <div class="overflow-x-auto">
          <div class="min-w-[560px]">
            <div
              class="border-border bg-subtle text-muted grid grid-cols-7 border-b text-center text-[11px] font-semibold tracking-wider uppercase"
            >
              {#each weekdays as wd (wd)}
                <div class="py-2">{wd}</div>
              {/each}
            </div>

            <div class="grid flex-1 grid-cols-7">
              {#each calendarCells as cell (cell.key)}
                <div
                  role="button"
                  tabindex="0"
                  class="hover:bg-hover border-border min-h-[92px] cursor-pointer border-r border-b p-1.5 transition {cell.inMonth
                    ? 'opacity-100'
                    : 'opacity-45'}"
                  onclick={() => openCreateForDate(cell.key)}
                  onkeydown={(e) => e.key === 'Enter' && openCreateForDate(cell.key)}
                >
                  <div class="mb-1 flex items-center justify-between">
                    <span
                      class="font-mono-num flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold {cell.key ===
                      todayKey
                        ? 'bg-primary text-primary-foreground'
                        : 'text-secondary'}"
                    >
                      {cell.day}
                    </span>
                  </div>
                  <div class="space-y-1">
                    {#each eventsOnKey(cell.key) as ev (ev.id)}
                      <button
                        type="button"
                        class="block w-full cursor-pointer truncate rounded px-1.5 py-0.5 text-left text-[10px] font-semibold text-white transition hover:opacity-90 {catBgClass(
                          ev.category
                        )}"
                        onclick={(e) => {
                          e.stopPropagation();
                          openEventDetail(ev);
                        }}
                      >
                        {ev.title}
                      </button>
                    {/each}
                  </div>
                </div>
              {/each}
            </div>
          </div>
        </div>
      {:else}
        <div class="border-border divide-y p-4">
          {#if visibleEvents.length === 0}
            <VEmptyState
              title="No scheduled events"
              description="Enable a calendar filter or click Add Event to schedule a new session."
            />
          {:else}
            {#each visibleEvents as ev (ev.id)}
              <button
                type="button"
                class="vexa-table-row flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-3 text-left"
                onclick={() => openEventDetail(ev)}
              >
                <div class="flex items-center gap-3">
                  <span class="h-2.5 w-2.5 rounded-full {catBgClass(ev.category)}"></span>
                  <div>
                    <p class="text-xs font-semibold">{ev.title}</p>
                    <p class="font-mono-num text-muted text-[11px]">
                      {ev.date} · {ev.time}
                      {ev.location ? `· ${ev.location}` : ''}
                    </p>
                  </div>
                </div>
                <VBadge variant={catVariant(ev.category)}>{ev.category}</VBadge>
              </button>
            {/each}
          {/if}
        </div>
      {/if}
    </div>
  </div>

  <VModal
    bind:open={modalOpen}
    title="Schedule New Event"
    description="Add an event to your workspace calendar"
  >
    <form class="space-y-3.5" novalidate onsubmit={addEvent}>
      <VInput
        id="cal-title"
        bind:value={formTitle}
        label="Event Title"
        placeholder="Sprint Review"
        error={formErrors.title}
      />
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <span class="mb-1.5 block text-xs font-semibold">Date</span>
          <VDatePicker bind:value={formDate} mode="single" />
          {#if formErrors.date?.[0]}
            <p class="text-danger mt-1 text-[11px] font-medium">{formErrors.date[0]}</p>
          {/if}
        </div>
        <VInput id="cal-time" bind:value={formTime} label="Time" placeholder="10:00 AM" />
      </div>
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <VSelect id="cal-cat" bind:value={formCategory} label="Category" options={[...categories]} />
        <VInput id="cal-loc" bind:value={formLocation} label="Location" placeholder="Google Meet / Room A" />
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <VButton variant="secondary" onclick={() => (modalOpen = false)}>Cancel</VButton>
        <VButton type="submit" variant="primary">Save Event</VButton>
      </div>
    </form>
  </VModal>

  <VDrawer
    bind:open={detailOpen}
    title={selectedEvent?.title ?? 'Event Details'}
    description="Inspect schedule metadata or remove this event"
    size="sm"
  >
    {#if selectedEvent}
      <div class="space-y-4">
        <VBadge variant={catVariant(selectedEvent.category)}>{selectedEvent.category}</VBadge>
        <VDescriptionList
          columns={1}
          items={[
            { label: 'Date', value: selectedEvent.date, mono: true },
            { label: 'Time', value: selectedEvent.time, mono: true },
            { label: 'Location', value: selectedEvent.location || 'Workspace Virtual Room' }
          ]}
        />
        {#if selectedEvent.description}
          <p class="text-secondary text-xs leading-relaxed">
            {selectedEvent.description}
          </p>
        {/if}
      </div>
    {/if}
    {#snippet footer()}
      {#if selectedEvent}
        <VButton variant="danger" size="sm" onclick={() => selectedEvent && deleteEvent(selectedEvent.id)}>
          <Trash2 size={13} /> Delete Event
        </VButton>
      {/if}
      <VButton variant="secondary" size="sm" onclick={() => (detailOpen = false)}>Close</VButton>
    {/snippet}
  </VDrawer>
</div>
