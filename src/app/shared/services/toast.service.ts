import { Injectable, signal } from '@angular/core';

export interface Toast {
    id: number;
    type: 'success' | 'error' | 'warning' | 'info';
    message: string;
    visible: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class ToastService {
    private toastId = 0;
    toasts = signal<Toast[]>([]);

    private add(type: Toast['type'], message: string) {
        const id = ++this.toastId;
        const toast: Toast = { id, type, message, visible: true };

        this.toasts.update(toasts => [...toasts, toast]);

        // Start slide-out after 2.5s, then remove after animation
        setTimeout(() => {
            this.toasts.update(toasts =>
                toasts.map(t => t.id === id ? { ...t, visible: false } : t)
            );
        }, 2500);

        // Remove from array after slide-out animation completes (500ms)
        setTimeout(() => {
            this.toasts.update(toasts => toasts.filter(t => t.id !== id));
        }, 3000);
    }

    success(message: string) {
        this.add('success', message);
    }

    error(message: string) {
        this.add('error', message);
    }

    warning(message: string) {
        this.add('warning', message);
    }

    info(message: string) {
        this.add('info', message);
    }

    dismiss(id: number) {
        this.toasts.update(toasts =>
            toasts.map(t => t.id === id ? { ...t, visible: false } : t)
        );
        setTimeout(() => {
            this.toasts.update(toasts => toasts.filter(t => t.id !== id));
        }, 500);
    }
}
