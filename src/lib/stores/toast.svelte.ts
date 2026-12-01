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

  dismiss = (id: string) => {
    this.items = this.items.filter((t) => t.id !== id);
  };

  push = (title: string, variant: ToastVariant = 'default', opts: ToastOptions = {}) => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const duration = opts.duration ?? 4000;
    const next = [
      ...this.items,
      { id, title, description: opts.description, variant, duration, action: opts.action }
    ];
    this.items = next.length > 5 ? next.slice(next.length - 5) : next;
    if (duration > 0) setTimeout(() => this.dismiss(id), duration);
    return id;
  };

  clear = () => {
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
