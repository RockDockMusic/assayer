'use client';

import { Specimen } from '@/lib/contract';
import { verdictTheme, clampPct } from '@/lib/format';

export interface SpecimenListProps {
  specimens: Specimen[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  className?: string;
}

export function SpecimenList({ specimens, selectedId, onSelect, className }: SpecimenListProps) {
  return (
    <div className={`md-list ${className ?? ''}`} role="listbox" aria-label="Specimens">
      {specimens.map((s) => {
        const theme = verdictTheme(s.verdict);
        const active = s.id === selectedId;
        return (
          <button
            key={s.id}
            role="option"
            aria-selected={active}
            className={`sp-row ${active ? 'active' : ''}`}
            onClick={() => onSelect(s.id)}
          >
            <div className="sp-row-top">
              <span className="sp-title serif">{s.title}</span>
              <span className="mono" style={{ fontSize: 12, color: 'var(--ink-faint)' }}>
                {s.id}
              </span>
            </div>
            <div className="sp-meta">
              <span className="verdict-tag" style={{ color: theme.color }}>
                {theme.label}
              </span>
              <span className="label" style={{ letterSpacing: '0.08em' }}>
                {s.category}
              </span>
              <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--ink-muted)' }}>
                {clampPct(s.confidence)}% confidence
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
