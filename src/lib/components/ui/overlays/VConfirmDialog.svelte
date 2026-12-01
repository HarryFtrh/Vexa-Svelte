<script lang="ts">
  import VModal from '#lib/components/ui/overlays/VModal.svelte';
  import VButton from '#lib/components/ui/primitives/VButton.svelte';

  let {
    open = $bindable(false),
    title,
    description = '',
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    variant = 'danger',
    loading = false,
    onConfirm
  }: {
    open: boolean;
    title: string;
    description?: string;
    confirmText?: string;
    cancelText?: string;
    variant?: 'danger' | 'primary';
    loading?: boolean;
    onConfirm: () => void;
  } = $props();
</script>

<VModal bind:open {title} {description}>
  <div class="flex justify-end gap-2 pt-2">
    <VButton variant="secondary" disabled={loading} onclick={() => (open = false)}>
      {cancelText}
    </VButton>
    <VButton {variant} {loading} onclick={onConfirm}>
      {confirmText}
    </VButton>
  </div>
</VModal>
