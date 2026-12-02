<script lang="ts">
  let {
    value = $bindable(''),
    length = 6,
    disabled = false,
    error = '',
    masked = false,
    oncomplete
  }: {
    value?: string;
    length?: number;
    disabled?: boolean;
    error?: string;
    masked?: boolean;
    oncomplete?: (code: string) => void;
  } = $props();

  let inputs: (HTMLInputElement | undefined)[] = $state([]);

  let digits = $derived.by(() => {
    const chars = value.replace(/\D/g, '').slice(0, length).split('');
    return Array.from({ length }, (_, idx) => chars[idx] ?? '');
  });

  function updateAt(index: number, raw: string) {
    const clean = raw.replace(/\D/g, '');
    const next = [...digits];
    if (clean.length > 1) {
      clean
        .slice(0, length - index)
        .split('')
        .forEach((c, offset) => {
          next[index + offset] = c;
        });
      value = next.join('');
      inputs[Math.min(length - 1, index + clean.length)]?.focus();
      if (value.length === length) oncomplete?.(value);
      return;
    }

    next[index] = clean;
    value = next.join('');
    if (clean && index < length - 1) inputs[index + 1]?.focus();
    if (value.length === length) oncomplete?.(value);
  }

  function onKeydown(index: number, e: KeyboardEvent) {
    if (e.key === 'Backspace' && !digits[index] && index > 0) inputs[index - 1]?.focus();
    if (e.key === 'ArrowLeft' && index > 0) inputs[index - 1]?.focus();
    if (e.key === 'ArrowRight' && index < length - 1) inputs[index + 1]?.focus();
  }

  function onPaste(e: ClipboardEvent) {
    e.preventDefault();
    const pasted = e.clipboardData?.getData('text') ?? '';
    if (pasted) updateAt(0, pasted);
  }
</script>

<div class="flex flex-col gap-1.5">
  <div class="flex flex-wrap items-center gap-1.5 sm:gap-2" onpaste={onPaste}>
    {#each digits as digit, idx (idx)}
      <input
        bind:this={inputs[idx]}
        value={digit}
        type={masked ? 'password' : 'text'}
        inputmode="numeric"
        maxlength="1"
        autocomplete="one-time-code"
        {disabled}
        aria-label={`Digit ${idx + 1}`}
        class="h-10 w-9 rounded-[var(--radius-sm)] border bg-[var(--bg-input)] text-center font-mono text-base font-semibold text-[var(--text-primary)] transition-colors outline-none disabled:opacity-50 sm:h-11 sm:w-10 {error
          ? 'border-[var(--danger)]'
          : 'border-[var(--border-color)] focus:border-[var(--primary)]'}"
        oninput={(e) => updateAt(idx, e.currentTarget.value)}
        onkeydown={(e) => onKeydown(idx, e)}
      />
    {/each}
  </div>
  {#if error}
    <p class="text-xs text-[var(--danger)]">{error}</p>
  {/if}
</div>
