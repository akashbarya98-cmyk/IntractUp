'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Info, Sparkles, X } from 'lucide-react';

export type ToastVariant = 'success' | 'info' | 'amber';

export interface ToastInput {
  title: string;
  description?: string;
  variant?: ToastVariant;
  durationMs?: number;
}

interface ToastItem extends Required<Pick<ToastInput, 'title' | 'variant'>> {
  id: string;
  description?: string;
}

interface ToastContextValue {
  showToast: (input: ToastInput) => void;
}

const ToastContext = createContext<ToastContextValue>({
  showToast: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());

  const dismissToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    ({
      title,
      description,
      variant = 'success',
      durationMs = 3400,
    }: ToastInput) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, description, variant }]);
      const timer = window.setTimeout(() => {
        dismissToast(id);
      }, durationMs);
      timersRef.current.set(id, timer);
    },
    [dismissToast]
  );

  useEffect(() => {
    const map = timersRef.current;
    return () => {
      map.forEach((timer) => window.clearTimeout(timer));
      map.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {/* Top-Right Toast Viewport (clear of bottom-right Quick Jump pill) */}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed right-3 top-20 z-[100] flex w-[calc(100vw-1.5rem)] max-w-sm flex-col gap-2.5 sm:right-5 sm:top-22"
      >
        <AnimatePresence initial={false}>
          {toasts.map((item) => {
            const accentClasses =
              item.variant === 'amber'
                ? 'border-amber-500/30 bg-amber-500/12 text-amber-700 dark:border-amber-400/30 dark:bg-amber-400/15 dark:text-amber-300'
                : item.variant === 'info'
                  ? 'border-[#0891B2]/30 bg-[#0891B2]/12 text-[#0891B2] dark:border-[#06B6D4]/30 dark:bg-[#06B6D4]/15 dark:text-[#67E8F9]'
                  : 'border-emerald-600/25 bg-emerald-500/12 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300';

            const borderAccent =
              item.variant === 'amber'
                ? 'border-amber-500/30 dark:border-amber-400/25'
                : item.variant === 'info'
                  ? 'border-[#0891B2]/25 dark:border-[#06B6D4]/25'
                  : 'border-slate-200/90 dark:border-white/[0.12]';

            return (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: -12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 24, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                role="status"
                className={`surface-elevated pointer-events-auto flex items-start gap-3 rounded-2xl border bg-white/95 p-3.5 text-[#0F172A] backdrop-blur-xl dark:bg-[#13131B]/95 dark:text-white ${borderAccent}`}
              >
                <span
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${accentClasses}`}
                >
                  {item.variant === 'amber' ? (
                    <Sparkles className="h-4 w-4" strokeWidth={1.75} />
                  ) : item.variant === 'info' ? (
                    <Info className="h-4 w-4" strokeWidth={1.75} />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                  )}
                </span>

                <div className="min-w-0 flex-1 pr-1">
                  <p className="text-xs font-bold leading-snug text-[#0F172A] dark:text-white sm:text-sm">
                    {item.title}
                  </p>
                  {item.description && (
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
                      {item.description}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => dismissToast(item.id)}
                  aria-label="Dismiss notification"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] dark:text-slate-500 dark:hover:bg-white/[0.08] dark:hover:text-white"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
