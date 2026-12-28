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

<div class="border-border bg-card rounded-panel border p-4">
  <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
    <div class="flex min-w-0 items-center gap-2">
      <ScanLine class="text-primary h-4 w-4 shrink-0" />
      <span class="text-foreground text-sm font-semibold">{label}</span>
    </div>
    <button
      type="button"
      class="border-border bg-subtle text-foreground hover:border-primary rounded-control inline-flex shrink-0 cursor-pointer items-center gap-1.5 border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors"
      onclick={() => (scanning ? stopScanner() : startScanner())}
    >
      {#if scanning}
        <CameraOff class="text-danger h-3.5 w-3.5" />
        <span>Stop Camera</span>
      {:else}
        <Camera class="text-primary h-3.5 w-3.5" />
        <span>Start Camera</span>
      {/if}
    </button>
  </div>

  <div class="border-border bg-input rounded-control relative mb-3 overflow-hidden border">
    <video
      bind:this={videoEl}
      class="h-48 w-full object-cover {scanning ? '' : 'opacity-30'}"
      muted
      playsinline
    ></video>
    {#if !scanning}
      <div
        class="text-muted pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 text-xs"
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
      class="border-border bg-input text-foreground focus:border-primary rounded-control w-full border px-3 py-2 text-xs transition-colors outline-none"
    />
    <button
      type="submit"
      class="bg-primary text-primary-foreground rounded-control shrink-0 px-3 py-2 text-xs font-semibold transition-opacity hover:opacity-90"
    >
      Submit
    </button>
  </form>

  {#if lastCode}
    <p class="text-muted mt-2 text-xs">
      Last scanned: <span class="text-foreground font-mono font-semibold">{lastCode}</span>
    </p>
  {/if}
  {#if errorMessage}
    <p class="text-danger mt-2 text-xs">{errorMessage}</p>
  {/if}
</div>
