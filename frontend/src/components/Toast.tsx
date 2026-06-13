'use client';

import { createContext, ReactNode, useCallback, useContext, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CircleCheck,
  CircleX,
  Info,
  Loader2,
  X,
  ExternalLink,
} from './icons';
import { EXPLORER } from '@/lib/contract';

export type ToastKind = 'loading' | 'success' | 'error' | 'info';

export interface ToastItem {
  id: number;
  kind: ToastKind;
  title: string;
  message?: string;
  txHash?: string;
}

interface ToastApi {
  push: (t: Omit<ToastItem, 'id'>) => number;
  dismiss: (id: number) => void;
  update: (id: number, patch: Partial<Omit<ToastItem, 'id'>>) => void;
}

const ToastCtx = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

function Icon({ kind }: { kind: ToastKind }) {
  if (kind === 'loading') return <Loader2 size={18} className="spin" aria-hidden />;
  if (kind === 'success') return <CircleCheck size={18} aria-hidden />;
  if (kind === 'error') return <CircleX size={18} aria-hidden />;
  return <Info size={18} aria-hidden />;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const seq = useRef(0);

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (t: Omit<ToastItem, 'id'>) => {
      const id = ++seq.current;
      setItems((prev) => [...prev, { ...t, id }]);
      if (t.kind === 'success' || t.kind === 'info') {
        window.setTimeout(() => dismiss(id), 6500);
      }
      return id;
    },
    [dismiss],
  );

  const update = useCallback(
    (id: number, patch: Partial<Omit<ToastItem, 'id'>>) => {
      setItems((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
      if (patch.kind === 'success' || patch.kind === 'info') {
        window.setTimeout(() => dismiss(id), 6500);
      }
    },
    [dismiss],
  );

  return (
    <ToastCtx.Provider value={{ push, dismiss, update }}>
      {children}
      <div className="toast-stack" aria-live="polite" aria-atomic="false">
        <AnimatePresence>
          {items.map((t) => (
            <motion.div
              key={t.id}
              className={`toast ${t.kind}`}
              initial={{ opacity: 0, x: 40, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.96 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <span style={{ color: 'var(--ink)', flexShrink: 0, marginTop: 1 }}>
                <Icon kind={t.kind} />
              </span>
              <div style={{ flex: 1 }}>
                <div className="toast-title">{t.title}</div>
                {t.message ? <div className="toast-msg">{t.message}</div> : null}
                {t.txHash ? (
                  <a
                    className="foot-link"
                    style={{ fontSize: 12, marginTop: 6 }}
                    href={`${EXPLORER}/tx/${t.txHash}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View transaction <ExternalLink size={12} />
                  </a>
                ) : null}
              </div>
              <button
                className="icon-btn"
                style={{ width: 28, height: 28 }}
                aria-label="Dismiss notification"
                onClick={() => dismiss(t.id)}
              >
                <X size={16} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}
