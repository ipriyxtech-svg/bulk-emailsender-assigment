import { writable } from 'svelte/store';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  duration?: number;
}

function createToastStore() {
  const { subscribe, update } = writable<Toast[]>([]);

  return {
    subscribe,
    add: (message: string, type: Toast['type'] = 'info', duration = 4000) => {
      const id = Math.random().toString(36).substring(2, 9);
      const toast: Toast = { id, type, message, duration };

      update((toasts) => [...toasts, toast]);

      if (duration > 0) {
        setTimeout(() => {
          update((toasts) => toasts.filter((t) => t.id !== id));
        }, duration);
      }
    },
    success: (msg: string, duration?: number) => createToastStore().add(msg, 'success', duration),
    error: (msg: string, duration?: number) => createToastStore().add(msg, 'error', duration),
    info: (msg: string, duration?: number) => createToastStore().add(msg, 'info', duration),
    warning: (msg: string, duration?: number) => createToastStore().add(msg, 'warning', duration),
    remove: (id: string) => {
      update((toasts) => toasts.filter((t) => t.id !== id));
    }
  };
}

export const toasts = createToastStore();
