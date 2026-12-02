export type ToastVariant = 'default' | 'success' | 'info' | 'warning' | 'error';

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
  duration: number;
  action?: { label: string; onClick: () => void };
}

export interface ToastOptions {
  description?: string;
  duration?: number;
  action?: { label: string; onClick: () => void };
}

class ToastStore {
  items = $state<ToastItem[]>([]);
  private timers = new Map<string, ReturnType<typeof setTimeout>>();

  private clearTimer = (id: string) => {
    const timer = this.timers.get(id);
    if (timer) {
      clearTimeout(timer);
      this.timers.delete(id);
    }
  };

  dismiss = (id: string) => {
    this.clearTimer(id);
    this.items = this.items.filter((t) => t.id !== id);
  };

  push = (title: string, variant: ToastVariant = 'default', opts: ToastOptions = {}) => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const duration = opts.duration ?? 4000;
    const next = [
      ...this.items,
      { id, title, description: opts.description, variant, duration, action: opts.action }
    ];
    if (next.length > 5) {
      for (const evicted of next.slice(0, next.length - 5)) {
        this.clearTimer(evicted.id);
      }
      this.items = next.slice(next.length - 5);
    } else {
      this.items = next;
    }
    if (duration > 0) {
      this.timers.set(
        id,
        setTimeout(() => this.dismiss(id), duration)
      );
    }
    return id;
  };

  clear = () => {
    this.timers.forEach((timer) => clearTimeout(timer));
    this.timers.clear();
    this.items = [];
  };
}

export const toastStore = new ToastStore();

export const toast = {
  show: (title: string, opts?: ToastOptions) => toastStore.push(title, 'default', opts),
  success: (title: string, opts?: ToastOptions) => toastStore.push(title, 'success', opts),
  info: (title: string, opts?: ToastOptions) => toastStore.push(title, 'info', opts),
  warning: (title: string, opts?: ToastOptions) => toastStore.push(title, 'warning', opts),
  error: (title: string, opts?: ToastOptions) => toastStore.push(title, 'error', opts),
  dismiss: (id: string) => toastStore.dismiss(id),
  clear: () => toastStore.clear()
};
