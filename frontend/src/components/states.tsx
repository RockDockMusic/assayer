'use client';

import { ReactNode } from 'react';
import { AlertTriangle, Search } from './icons';

export function EmptyState({
  title,
  hint,
  icon,
}: {
  title: string;
  hint?: string;
  icon?: ReactNode;
}) {
  return (
    <div className="state-box">
      <div style={{ color: 'var(--ink-faint)', display: 'flex', justifyContent: 'center' }}>
        {icon ?? <Search size={28} aria-hidden />}
      </div>
      <p className="serif" style={{ fontSize: 20, margin: '14px 0 6px', color: 'var(--ink)' }}>
        {title}
      </p>
      {hint ? <p style={{ margin: 0, fontSize: 14 }}>{hint}</p> : null}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="state-box">
      <div style={{ color: 'var(--danger)', display: 'flex', justifyContent: 'center' }}>
        <AlertTriangle size={28} aria-hidden />
      </div>
      <p className="serif" style={{ fontSize: 20, margin: '14px 0 6px', color: 'var(--ink)' }}>
        Could not load the desk
      </p>
      <p style={{ margin: '0 auto', maxWidth: 460, fontSize: 14 }}>{message}</p>
      {onRetry ? (
        <button className="btn btn-outline btn-sm" style={{ marginTop: 16 }} onClick={onRetry}>
          Retry
        </button>
      ) : null}
    </div>
  );
}

export function Skeleton({ height = 16, width = '100%' }: { height?: number; width?: number | string }) {
  return <div className="skeleton" style={{ height, width }} />;
}

export function SpecimenListSkeleton() {
  return (
    <div>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} style={{ padding: 16, borderBottom: '1px solid var(--rule)' }}>
          <Skeleton height={18} width="70%" />
          <div style={{ height: 8 }} />
          <Skeleton height={12} width="40%" />
        </div>
      ))}
    </div>
  );
}
