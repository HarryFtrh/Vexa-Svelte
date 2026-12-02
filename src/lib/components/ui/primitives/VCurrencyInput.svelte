<script lang="ts">
  let {
    value = $bindable(''),
    currency = 'USD',
    decimals = 2,
    label = '',
    placeholder = '0',
    error = '',
    disabled = false,
    onchange
  }: {
    value?: string;
    currency?: 'IDR' | 'USD' | 'CNY' | 'EUR';
    decimals?: number;
    label?: string;
    placeholder?: string;
    error?: string;
    disabled?: boolean;
    onchange?: (canonical: string) => void;
  } = $props();

  const prefixMap: Record<string, string> = { IDR: 'Rp', USD: '$', CNY: '¥', EUR: '€' };
  let isIdLocale = $derived(currency === 'IDR' || currency === 'EUR');
  let thousandSep = $derived(isIdLocale ? '.' : ',');
  let decimalSep = $derived(isIdLocale ? ',' : '.');
  let prefix = $derived(prefixMap[currency] ?? currency);

  function formatDisplay(raw: string): string {
    if (!raw) return '';
    const cleaned = raw.replace(/[^0-9.-]/g, '');
    if (!cleaned || cleaned === '-') return cleaned;
    const isNeg = cleaned.startsWith('-');
    const unsigned = isNeg ? cleaned.slice(1) : cleaned;
    const [intPart = '', fracPart] = unsigned.split('.');
    const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, thousandSep);
    const sign = isNeg ? '-' : '';
    if (decimals > 0 && fracPart !== undefined) {
      return `${sign}${formattedInt}${decimalSep}${fracPart.slice(0, decimals)}`;
    }
    return `${sign}${formattedInt}`;
  }

  function parseToCanonical(input: string): string {
    const isNeg = input.trim().startsWith('-');
    const stripped = input
      .replaceAll(thousandSep, '')
      .replace(decimalSep, '.')
      .replace(/[^0-9.]/g, '');
    if (!stripped) return '';
    const [intPart = '0', fracPart] = stripped.split('.');
    const normalizedInt = intPart.replace(/^0+(?=\d)/, '') || '0';
    const sign = isNeg ? '-' : '';
    if (decimals > 0 && fracPart !== undefined) {
      return `${sign}${normalizedInt}.${fracPart.slice(0, decimals)}`;
    }
    return `${sign}${normalizedInt}`;
  }

  let focused = $state(false);
  let draft = $state('');
  let displayValue = $derived(focused ? draft : formatDisplay(value));

  function onInput(e: Event) {
    const target = e.currentTarget as HTMLInputElement;
    draft = target.value;
    const canonical = parseToCanonical(target.value);
    value = canonical;
    onchange?.(canonical);
  }

  function onFocus() {
    draft = formatDisplay(value);
    focused = true;
  }

  function onBlur() {
    focused = false;
  }
</script>

<div class="flex flex-col gap-1.5">
  {#if label}
    <span class="text-xs font-medium text-[var(--text-primary)]">{label}</span>
  {/if}
  <div
    class="flex items-center overflow-hidden rounded-[var(--radius-sm)] border bg-[var(--bg-input)] transition-colors {error
      ? 'border-[var(--danger)]'
      : 'border-[var(--border-color)] focus-within:border-[var(--primary)]'}"
  >
    <span
      class="border-r border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-2 font-mono text-xs font-semibold text-[var(--text-muted)] select-none"
    >
      {prefix}
    </span>
    <input
      value={displayValue}
      type="text"
      inputmode="decimal"
      {placeholder}
      {disabled}
      class="w-full bg-transparent px-3 py-2 text-right font-mono text-sm text-[var(--text-primary)] outline-none disabled:cursor-not-allowed disabled:opacity-50"
      oninput={onInput}
      onfocus={onFocus}
      onblur={onBlur}
    />
  </div>
  {#if error}
    <p class="text-xs text-[var(--danger)]">{error}</p>
  {/if}
</div>
