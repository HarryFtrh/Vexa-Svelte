<script module lang="ts">
  export interface VBarcodeScannerProps {
    label?: string;
    placeholder?: string;
    continuous?: boolean;
    onscan?: (code: string) => void;
    onerror?: (message: string) => void;
  }
</script>

<script lang="ts">
  import { onDestroy } from 'svelte';
  import { Camera, CameraOff, ScanLine } from '@lucide/svelte';

  interface ScannerControls {
    stop: () => void;
  }
  let {
    label = 'Barcode / QR Scanner',
    placeholder = 'Scan with USB gun or type code + Enter…',
    continuous = false,
    onscan,
    onerror
  }: VBarcodeScannerProps = $props();

  let videoEl = $state<HTMLVideoElement | null>(null);
  let manualInput = $state('');
  let scanning = $state(false);
  let lastCode = $state('');
  let errorMessage = $state('');
  let controls: ScannerControls | null = null;

  function handleDetected(code: string) {
    const cleaned = code.trim();
    if (!cleaned) return;
    lastCode = cleaned;
    onscan?.(cleaned);
    if (!continuous) {
      stopScanner();
    }
  }

  async function startScanner() {
    if (scanning || !videoEl) return;
    errorMessage = '';
    try {
      const { BrowserMultiFormatReader } = await import('@zxing/browser');
      const reader = new BrowserMultiFormatReader();
      scanning = true;
      controls = await reader.decodeFromVideoDevice(undefined, videoEl, (result) => {
        if (result) {
          handleDetected(result.getText());
        }
      });
    } catch (err) {
      scanning = false;
      const msg = err instanceof Error ? err.message : 'Unable to access camera device.';
      errorMessage = msg;
      onerror?.(msg);
    }
  }

  function stopScanner() {
    if (controls) {
      controls.stop();
      controls = null;
    }
    scanning = false;
  }

  function submitManual(e: SubmitEvent) {
    e.preventDefault();
    if (!manualInput.trim()) return;
    handleDetected(manualInput);
    manualInput = '';
  }

  onDestroy(() => {
    stopScanner();
  });
</script>

<div class="rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-card)] p-4">
  <div class="mb-3 flex items-center justify-between gap-2">
    <div class="flex items-center gap-2">
      <ScanLine class="h-4 w-4 text-[var(--primary)]" />
      <span class="text-sm font-semibold text-[var(--text-primary)]">{label}</span>
    </div>
    <button
      type="button"
      class="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--primary)]"
      onclick={() => (scanning ? stopScanner() : startScanner())}
    >
      {#if scanning}
        <CameraOff class="h-3.5 w-3.5 text-[var(--danger)]" />
        <span>Stop Camera</span>
      {:else}
        <Camera class="h-3.5 w-3.5 text-[var(--primary)]" />
        <span>Start Camera</span>
      {/if}
    </button>
  </div>

  <div
    class="relative mb-3 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-color)] bg-[var(--bg-input)]"
  >
    <video bind:this={videoEl} class="h-48 w-full object-cover" class:opacity-30={!scanning} muted playsinline
    ></video>
    {#if !scanning}
      <div
        class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 text-xs text-[var(--text-muted)]"
      >
        <Camera class="h-6 w-6 opacity-60" />
        <span>Camera idle — click Start Camera or use USB scanner below</span>
      </div>
    {/if}
  </div>

  <form class="flex items-center gap-2" onsubmit={submitManual}>
    <input
      bind:value={manualInput}
      type="text"
      {placeholder}
      class="w-full rounded-[var(--radius-sm)] border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--text-primary)] transition-colors outline-none focus:border-[var(--primary)]"
    />
    <button
      type="submit"
      class="shrink-0 rounded-[var(--radius-sm)] bg-[var(--primary)] px-3 py-2 text-xs font-semibold text-[var(--primary-foreground)] transition-opacity hover:opacity-90"
    >
      Submit
    </button>
  </form>

  {#if lastCode}
    <p class="mt-2 text-xs text-[var(--text-muted)]">
      Last scanned: <span class="font-mono font-semibold text-[var(--text-primary)]">{lastCode}</span>
    </p>
  {/if}
  {#if errorMessage}
    <p class="mt-2 text-xs text-[var(--danger)]">{errorMessage}</p>
  {/if}
</div>
