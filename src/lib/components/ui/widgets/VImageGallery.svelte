<script lang="ts">
  import {
    ChevronLeft,
    ChevronRight,
    Download,
    ImageOff,
    Maximize2,
    X,
    ZoomIn,
    ZoomOut
  } from '@lucide/svelte';

  interface VGalleryItem {
    id: string;
    src: string;
    alt: string;
    title?: string;
    caption?: string;
    category?: string;
    dimensions?: string;
  }

  let {
    items,
    columns = 3,
    aspect = 'photo'
  }: {
    items: VGalleryItem[];
    columns?: 2 | 3 | 4;
    aspect?: 'square' | 'video' | 'photo';
  } = $props();

  let activeIndex = $state<number | null>(null);
  let zoomed = $state(false);
  let loadedMap = $state<Record<string, boolean>>({});
  let failedMap = $state<Record<string, boolean>>({});

  let activeItem = $derived(activeIndex !== null ? (items[activeIndex] ?? null) : null);

  let gridClass = $derived(
    columns === 2
      ? 'grid-cols-1 sm:grid-cols-2'
      : columns === 4
        ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
  );

  let aspectClass = $derived(
    aspect === 'square' ? 'aspect-square' : aspect === 'video' ? 'aspect-video' : 'aspect-[4/3]'
  );

  const openAt = (idx: number) => {
    activeIndex = idx;
    zoomed = false;
  };

  const close = () => {
    activeIndex = null;
    zoomed = false;
  };

  const prev = () => {
    if (activeIndex === null || items.length === 0) return;
    activeIndex = (activeIndex - 1 + items.length) % items.length;
    zoomed = false;
  };

  const next = () => {
    if (activeIndex === null || items.length === 0) return;
    activeIndex = (activeIndex + 1) % items.length;
    zoomed = false;
  };

  const onKeydown = (e: KeyboardEvent) => {
    if (activeIndex === null) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') prev();
    else if (e.key === 'ArrowRight') next();
  };
</script>

<svelte:window onkeydown={onKeydown} />

<div>
  <div class="grid gap-3 {gridClass}">
    {#each items as item, idx (item.id)}
      <button
        type="button"
        class="group relative overflow-hidden rounded-xl border text-left transition focus:outline-none"
        style="border-color: var(--border-color); background-color: var(--bg-subtle)"
        onclick={() => openAt(idx)}
      >
        <div class="relative w-full overflow-hidden {aspectClass}">
          {#if !loadedMap[item.id] && !failedMap[item.id]}
            <div class="vexa-skeleton absolute inset-0"></div>
          {/if}
          {#if failedMap[item.id]}
            <div
              class="flex h-full w-full flex-col items-center justify-center gap-1.5 text-xs"
              style="color: var(--text-muted)"
            >
              <ImageOff size={20} />
              <span>Image unavailable</span>
            </div>
          {:else}
            <img
              src={item.src}
              alt={item.alt}
              loading="lazy"
              class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              onload={() => (loadedMap[item.id] = true)}
              onerror={() => (failedMap[item.id] = true)}
            />
          {/if}

          <div
            class="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-black/65 via-black/10 to-transparent p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
          >
            <div class="min-w-0 pr-2 text-white">
              {#if item.title}
                <p class="truncate text-xs font-semibold">{item.title}</p>
              {/if}
              {#if item.category}
                <p class="truncate text-[10.5px] text-white/75">{item.category}</p>
              {/if}
            </div>
            <span
              class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-black/50 text-white backdrop-blur-sm"
            >
              <Maximize2 size={13} />
            </span>
          </div>
        </div>
      </button>
    {/each}
  </div>

  {#if activeItem && activeIndex !== null}
    <div
      role="dialog"
      aria-modal="true"
      aria-label={activeItem.title ?? activeItem.alt}
      class="vexa-backdrop-in fixed inset-0 z-[110] flex flex-col bg-black/85 backdrop-blur-sm"
    >
      <div class="flex items-center justify-between px-4 py-3 text-white sm:px-6">
        <div class="min-w-0">
          <p class="truncate text-sm font-semibold">{activeItem.title ?? activeItem.alt}</p>
          <p class="font-mono-num text-[11px] text-white/60">
            {activeIndex + 1} / {items.length}
            {#if activeItem.dimensions}
              · {activeItem.dimensions}
            {/if}
          </p>
        </div>
        <div class="flex items-center gap-1.5">
          <button
            type="button"
            title={zoomed ? 'Reset zoom' : 'Zoom in'}
            class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-white/20"
            onclick={() => (zoomed = !zoomed)}
          >
            {#if zoomed}
              <ZoomOut size={15} />
            {:else}
              <ZoomIn size={15} />
            {/if}
          </button>
          <a
            href={activeItem.src}
            download="{activeItem.id}.png"
            target="_blank"
            rel="noopener noreferrer"
            title="Open / Download"
            class="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-white/20"
          >
            <Download size={15} />
          </a>
          <button
            type="button"
            aria-label="Close lightbox"
            class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-white/20"
            onclick={close}
          >
            <X size={16} />
          </button>
        </div>
      </div>

      <div class="relative flex flex-1 items-center justify-center overflow-hidden px-4 sm:px-14">
        <button
          type="button"
          aria-label="Close backdrop"
          class="absolute inset-0 cursor-default"
          onclick={close}
        ></button>

        {#if items.length > 1}
          <button
            type="button"
            aria-label="Previous image"
            class="absolute left-3 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/75 sm:left-5"
            onclick={prev}
          >
            <ChevronLeft size={20} />
          </button>
        {/if}

        <button
          type="button"
          class="relative z-10 bg-transparent p-0 focus:outline-none"
          onclick={() => (zoomed = !zoomed)}
        >
          <img
            src={activeItem.src}
            alt={activeItem.alt}
            class="vexa-modal-in max-h-[72vh] max-w-full rounded-lg object-contain shadow-2xl transition-transform duration-200 select-none {zoomed
              ? 'scale-150 cursor-zoom-out'
              : 'cursor-zoom-in'}"
          />
        </button>

        {#if items.length > 1}
          <button
            type="button"
            aria-label="Next image"
            class="absolute right-3 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/75 sm:right-5"
            onclick={next}
          >
            <ChevronRight size={20} />
          </button>
        {/if}
      </div>

      <div class="flex flex-col items-center gap-2.5 px-4 py-3.5 text-center">
        {#if activeItem.caption}
          <p class="max-w-xl text-xs text-white/75">{activeItem.caption}</p>
        {/if}
        {#if items.length > 1}
          <div class="flex max-w-full items-center gap-2 overflow-x-auto py-1">
            {#each items as thumb, idx (`thumb-${thumb.id}`)}
              <button
                type="button"
                class="h-11 w-16 shrink-0 cursor-pointer overflow-hidden rounded-md border-2 transition"
                style="border-color: {idx === activeIndex
                  ? 'var(--primary)'
                  : 'transparent'}; opacity: {idx === activeIndex ? 1 : 0.55}"
                onclick={() => openAt(idx)}
              >
                <img src={thumb.src} alt={thumb.alt} class="h-full w-full object-cover" />
              </button>
            {/each}
          </div>
        {/if}
      </div>
    </div>
  {/if}
</div>
