'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Specimen, EXPLORER } from '@/lib/contract';
import { verdictTheme, clampPct, shortAddr, copyText } from '@/lib/format';
import { Stamp, AlertTriangle, Copy, Check, ExternalLink, ArrowRight } from './icons';

export interface CertificatePanelProps {
  specimen: Specimen | null;
  className?: string;
  onBack?: () => void;
}

export function CertificatePanel({ specimen, className, onBack }: CertificatePanelProps) {
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (value: string, key: string) => {
    const ok = await copyText(value);
    if (ok) {
      setCopied(key);
      window.setTimeout(() => setCopied((c) => (c === key ? null : c)), 1600);
    }
  };

  if (!specimen) {
    return (
      <div className={`md-detail ${className ?? ''}`}>
        <div className="state-box">
          <div style={{ color: 'var(--ink-faint)', display: 'flex', justifyContent: 'center' }}>
            <Stamp size={30} aria-hidden />
          </div>
          <p className="serif" style={{ fontSize: 20, margin: '14px 0 4px', color: 'var(--ink)' }}>
            Select a specimen
          </p>
          <p style={{ margin: 0, fontSize: 14 }}>
            Choose an entry from the register to read its certificate.
          </p>
        </div>
      </div>
    );
  }

  const theme = verdictTheme(specimen.verdict);
  const conf = clampPct(specimen.confidence);

  return (
    <motion.div
      key={specimen.id}
      className={`md-detail ${className ?? ''}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      {onBack ? (
        <button
          className="btn btn-outline btn-sm"
          style={{ marginBottom: 16 }}
          onClick={onBack}
        >
          Back to register
        </button>
      ) : null}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <span className="label">Certificate of examination</span>
        <span className="label">{specimen.status || 'CERTIFIED'}</span>
      </div>

      <div style={{ display: 'flex', gap: 22, alignItems: 'center', margin: '16px 0 8px' }}>
        <motion.div
          className="seal-emboss"
          style={{ color: theme.color, background: theme.surface }}
          initial={{ scale: 0.8, opacity: 0, rotate: -6 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 16 }}
        >
          <Stamp size={20} aria-hidden />
          <span className="seal-verdict">{theme.label}</span>
          <span className="seal-conf">{conf}%</span>
        </motion.div>
        <div style={{ flex: 1 }}>
          <h3 className="serif" style={{ fontSize: 28, margin: '0 0 6px', fontWeight: 600 }}>
            {specimen.title}
          </h3>
          <p style={{ margin: '0 0 10px', color: 'var(--ink-muted)' }}>{specimen.category}</p>
          <div className="label" style={{ marginBottom: 4 }}>
            Confidence
          </div>
          <div className="conf-bar">
            <motion.div
              className="conf-fill"
              style={{ background: theme.color }}
              initial={{ width: 0 }}
              animate={{ width: `${conf}%` }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
            />
          </div>
        </div>
      </div>

      {specimen.rationale ? (
        <p className="serif" style={{ fontStyle: 'italic', fontSize: 17, color: 'var(--ink)', lineHeight: 1.5, margin: '18px 0' }}>
          {specimen.rationale}
        </p>
      ) : null}

      <div style={{ margin: '20px 0' }}>
        <p className="label" style={{ marginBottom: 4 }}>
          Red flags
        </p>
        {specimen.flags.length > 0 ? (
          <ul className="flag-list">
            {specimen.flags.map((f, i) => (
              <li key={i}>
                <span className="flag-mark">
                  <AlertTriangle size={16} aria-hidden />
                </span>
                {f}
              </li>
            ))}
          </ul>
        ) : (
          <p style={{ margin: 0, color: 'var(--ink-muted)', fontSize: 15 }}>
            No red flags were raised during examination.
          </p>
        )}
      </div>

      <dl className="kv">
        <dt>Claimed origin</dt>
        <dd>{specimen.claimed_origin || '-'}</dd>
        <dt>Description</dt>
        <dd>{specimen.description || '-'}</dd>
        <dt>Provenance</dt>
        <dd style={{ whiteSpace: 'pre-wrap' }}>{specimen.provenance || 'None supplied'}</dd>
        <dt>Submitter</dt>
        <dd>
          <span className="mono" style={{ fontSize: 13 }}>
            {shortAddr(specimen.submitter)}
          </span>
          <button
            className="icon-btn"
            style={{ width: 26, height: 26, marginLeft: 6, verticalAlign: 'middle' }}
            aria-label="Copy submitter address"
            onClick={() => copy(specimen.submitter, 'sub')}
          >
            {copied === 'sub' ? <Check size={14} /> : <Copy size={14} />}
          </button>
        </dd>
        <dt>Specimen id</dt>
        <dd>
          <span className="mono" style={{ fontSize: 13 }}>
            {specimen.id}
          </span>
          <button
            className="icon-btn"
            style={{ width: 26, height: 26, marginLeft: 6, verticalAlign: 'middle' }}
            aria-label="Copy specimen id"
            onClick={() => copy(specimen.id, 'id')}
          >
            {copied === 'id' ? <Check size={14} /> : <Copy size={14} />}
          </button>
        </dd>
      </dl>

      <a
        className="foot-link"
        style={{ marginTop: 18, fontSize: 14 }}
        href={`${EXPLORER}/address/${specimen.submitter}`}
        target="_blank"
        rel="noreferrer"
      >
        View submitter on explorer <ExternalLink size={14} />
      </a>
    </motion.div>
  );
}
