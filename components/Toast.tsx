import React, { useEffect } from 'react';
import { CheckCircleIcon, XCircleIcon, AlertCircleIcon } from './icons';

export type ToastType = 'success' | 'error' | 'info';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface ToastItemProps {
  toast: Toast;
  onDismiss: (id: string) => void;
}

const ToastItem: React.FC<ToastItemProps> = ({ toast, onDismiss }) => {
  const { id, message, type, duration = 4000, action } = toast;

  useEffect(() => {
    if (!action) {
      const timer = setTimeout(() => {
        onDismiss(id);
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [id, duration, onDismiss, action]);

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircleIcon className="w-5 h-5 text-green-400 flex-shrink-0" />;
      case 'error':
        return <XCircleIcon className="w-5 h-5 text-red-400 flex-shrink-0" />;
      case 'info':
        return <AlertCircleIcon className="w-5 h-5 text-blue-400 flex-shrink-0" />;
    }
  };

  const getBackgroundColor = () => {
    switch (type) {
      case 'success':
        return 'bg-green-900/90 border-green-600';
      case 'error':
        return 'bg-red-900/90 border-red-600';
      case 'info':
        return 'bg-blue-900/90 border-blue-600';
    }
  };

  return (
    <div
      role="alert"
      aria-live="polite"
      className={`${getBackgroundColor()} backdrop-blur-sm border rounded-lg shadow-2xl p-4 min-w-[300px] max-w-md animate-slide-in-right flex items-center gap-3`}
    >
      {getIcon()}
      <p className="flex-1 text-sm text-white font-medium">{message}</p>
      {action && (
        <button
          onClick={() => {
            action.onClick();
            onDismiss(id);
          }}
          className="text-xs font-semibold text-white bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-md transition-colors duration-200"
        >
          {action.label}
        </button>
      )}
      <button
        onClick={() => onDismiss(id)}
        aria-label="Dismiss notification"
        className="text-white/60 hover:text-white transition-colors duration-200"
      >
        <XCircleIcon className="w-4 h-4" />
      </button>
    </div>
  );
};

interface ToastContainerProps {
  toasts: Toast[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  return (
    <div
      className="fixed top-20 right-4 z-50 flex flex-col gap-3 pointer-events-none"
      aria-label="Notifications"
    >
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <ToastItem toast={toast} onDismiss={onDismiss} />
        </div>
      ))}
    </div>
  );
};

// Hook for managing toasts
export const useToast = () => {
  const [toasts, setToasts] = React.useState<Toast[]>([]);

  const showToast = React.useCallback((message: string, type: ToastType = 'info', action?: Toast['action']) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type, action }]);
    return id;
  }, []);

  const dismissToast = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  return { toasts, showToast, dismissToast };
};
