<script lang="ts">
  let {
    value = $bindable(''),
    label = '',
    placeholder = '',
    hint = '',
    error = '',
    rows = 3,
    maxlength,
    disabled = false,
    required = false,
    id
  }: {
    value: string;
    label?: string;
    placeholder?: string;
    hint?: string;
    error?: string | string[];
    rows?: number;
    maxlength?: number;
    disabled?: boolean;
    required?: boolean;
    id?: string;
  } = $props();

  let errorText = $derived(Array.isArray(error) ? (error[0] ?? '') : (error ?? ''));
</script>

<div class="space-y-1">
  {#if label || maxlength}
    <div class="flex items-center justify-between gap-2">
      {#if label}
        <label for={id} class="block text-xs font-semibold">
          {label}
          {#if required}<span style="color: var(--danger)">*</span>{/if}
        </label>
      {/if}
      {#if maxlength}
        <span class="font-mono-num text-[11px]" style="color: var(--text-muted)">
          {value.length}/{maxlength}
        </span>
      {/if}
    </div>
  {/if}
  <textarea
    {id}
    bind:value
    {rows}
    {maxlength}
    {placeholder}
    {disabled}
    {required}
    class="vexa-input w-full resize-y px-3 py-2 text-xs leading-relaxed disabled:cursor-not-allowed disabled:opacity-55"
    style={errorText ? 'border-color: var(--danger); box-shadow: 0 0 0 3px var(--danger-soft);' : undefined}
  ></textarea>
  {#if errorText}
    <p class="text-[11px] font-medium" style="color: var(--danger)">{errorText}</p>
  {:else if hint}
    <p class="text-[11px]" style="color: var(--text-muted)">{hint}</p>
  {/if}
</div>
