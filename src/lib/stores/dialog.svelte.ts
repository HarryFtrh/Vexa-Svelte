type DialogTone = 'primary' | 'success' | 'warning' | 'danger' | 'info';
type DialogMode = 'alert' | 'confirm' | 'prompt';

interface DialogBaseOptions {
  title: string;
  description?: string;
  tone?: DialogTone;
  confirmText?: string;
  cancelText?: string;
  requireText?: string;
  inputLabel?: string;
  placeholder?: string;
  defaultValue?: string;
  timer?: number;
  onConfirm?: (value?: string) => void | Promise<void>;
}

interface DialogEntry extends DialogBaseOptions {
  id: string;
  mode: DialogMode;
  tone: DialogTone;
  confirmText: string;
  cancelText: string;
  resolve: (result: boolean | string | null | undefined) => void;
}

class DialogStore {
  queue = $state<DialogEntry[]>([]);
  loading = $state(false);
  error = $state<string | null>(null);

  enqueue = <T>(mode: DialogMode, opts: DialogBaseOptions): Promise<T> => {
    return new Promise<T>((resolve) => {
      const defaultTone: DialogTone = mode === 'alert' ? 'info' : 'primary';
      const entry: DialogEntry = {
        id: `dlg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        mode,
        title: opts.title,
        description: opts.description,
        tone: opts.tone ?? defaultTone,
        confirmText: opts.confirmText ?? (mode === 'alert' ? 'OK' : 'Confirm'),
        cancelText: opts.cancelText ?? 'Cancel',
        requireText: opts.requireText,
        inputLabel: opts.inputLabel,
        placeholder: opts.placeholder,
        defaultValue: opts.defaultValue,
        timer: opts.timer,
        onConfirm: opts.onConfirm,
        resolve: resolve as DialogEntry['resolve']
      };
      this.queue = [...this.queue, entry];
    });
  };

  private finish = (result: boolean | string | null | undefined) => {
    const [current, ...rest] = this.queue;
    this.queue = rest;
    this.loading = false;
    this.error = null;
    current?.resolve(result);
  };

  confirmActive = async (inputValue?: string) => {
    const current = this.queue[0];
    if (!current || this.loading) return;
    this.error = null;

    if (current.onConfirm) {
      this.loading = true;
      try {
        await current.onConfirm(current.mode === 'prompt' ? inputValue : undefined);
      } catch (err) {
        this.loading = false;
        this.error = err instanceof Error ? err.message : 'Action failed. Please try again.';
        return;
      }
    }

    if (current.mode === 'prompt') {
      this.finish(inputValue ?? '');
    } else if (current.mode === 'confirm') {
      this.finish(true);
    } else {
      this.finish(undefined);
    }
  };

  cancelActive = () => {
    const current = this.queue[0];
    if (!current || this.loading) return;
    if (current.mode === 'prompt') {
      this.finish(null);
    } else if (current.mode === 'confirm') {
      this.finish(false);
    } else {
      this.finish(undefined);
    }
  };
}

export const dialogStore = new DialogStore();

export const dialog = {
  confirm: (opts: DialogBaseOptions) => dialogStore.enqueue<boolean>('confirm', opts),
  prompt: (opts: DialogBaseOptions) => dialogStore.enqueue<string | null>('prompt', opts),
  alert: (opts: DialogBaseOptions) => dialogStore.enqueue<void>('alert', opts),
  success: (title: string, description?: string, opts: Partial<DialogBaseOptions> = {}) =>
    dialogStore.enqueue<void>('alert', {
      title,
      description,
      tone: 'success',
      confirmText: 'Done',
      ...opts
    }),
  warning: (title: string, description?: string, opts: Partial<DialogBaseOptions> = {}) =>
    dialogStore.enqueue<void>('alert', {
      title,
      description,
      tone: 'warning',
      confirmText: 'Got it',
      ...opts
    }),
  error: (title: string, description?: string, opts: Partial<DialogBaseOptions> = {}) =>
    dialogStore.enqueue<void>('alert', {
      title,
      description,
      tone: 'danger',
      confirmText: 'Understood',
      ...opts
    }),
  info: (title: string, description?: string, opts: Partial<DialogBaseOptions> = {}) =>
    dialogStore.enqueue<void>('alert', {
      title,
      description,
      tone: 'info',
      confirmText: 'Got it',
      ...opts
    })
};
