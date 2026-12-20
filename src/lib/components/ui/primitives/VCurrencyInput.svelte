<script lang="ts">
  let {
    value = $bindable(''),
    currency = 'USD',
    decimals = 2,
    label = '',
    placeholder = '0',
    error = '',
    required = false,
    disabled = false,
    floating = true,
    id = '',
    onchange
  }: {
    value?: string;
    currency?: 'IDR' | 'USD' | 'CNY' | 'EUR';
    decimals?: number;
    label?: string;
    placeholder?: string;
    error?: string;
    required?: boolean;
    disabled?: boolean;
    floating?: boolean;
    id?: string;
    onchange?: (canonical: string) => void;
  } = $props();

  const fallbackId = $props.id();
  let inputId = $derived(id || fallbackId);
  let useFloating = $derived(floating && Boolean(label));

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
  {#if !useFloating && label}
    <label for={inputId} class="text-foreground text-xs font-medium">
      {label}
      {#if required}<span class="text-danger">*</span>{/if}
    </label>
  {/if}
  <div class="relative">
    <div
      class="bg-input rounded-control flex items-center overflow-hidden border transition-colors {error
        ? 'border-danger ring-danger-soft ring-3'
        : focused
          ? 'border-primary ring-primary/30 ring-3'
          : 'border-border focus-within:border-primary'}"
    >
      <span
        class="border-border bg-subtle text-muted border-r px-3 font-mono text-xs font-semibold select-none {useFloating
          ? 'py-2.5'
          : 'py-2'}"
      >
        {prefix}
      </span>
      <input
        id={inputId}
        value={displayValue}
        type="text"
        inputmode="decimal"
        {placeholder}
        {required}
        {disabled}
        class="text-foreground w-full bg-transparent px-3 text-right font-mono text-xs outline-none disabled:cursor-not-allowed disabled:opacity-50 {useFloating
          ? 'py-2.5'
          : 'py-2'}"
        oninput={onInput}
        onfocus={onFocus}
        onblur={onBlur}
      />
    </div>
    {#if useFloating}
      <label
        for={inputId}
        class="vexa-floating-label"
        data-floated="true"
        data-focused={focused ? 'true' : 'false'}
        data-error={error ? 'true' : 'false'}
      >
        {label}
        {#if required}<span class="text-danger">*</span>{/if}
      </label>
    {/if}
  </div>
  {#if error}
    <p class="text-danger text-[11px] font-medium">{error}</p>
  {/if}
</div>
