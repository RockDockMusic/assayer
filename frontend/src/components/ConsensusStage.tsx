'use client';

import { motion } from 'framer-motion';
import { TxState } from '@/hooks/useTransaction';
import { Specimen, EXPLORER, FAUCET } from '@/lib/contract';
import { verdictTheme, clampPct } from '@/lib/format';
import {
  Loader2,
  Check,
  Stamp,
  AlertTriangle,
  ExternalLink,
  Droplets,
} from './icons';

export interface ConsensusStageProps {
  tx: TxState;
  result: Specimen | null;
  onClose: () => void;
  onRetry: () => void;
}

const STEPS = [
  { key: 'PROPOSING', label: 'Examiner proposing', match: ['PENDING', 'PROPOSING'] },
  { key: 'COMMITTING', label: 'Validators committing', match: ['COMMITTING'] },
  { key: 'REVEALING', label: 'Findings revealing', match: ['REVEALING'] },
  { key: 'ACCEPTED', label: 'Sealed by consensus', match: ['ACCEPTED', 'FINALIZED'] },
];

function stepState(stepIndex: number, status: string): 'done' | 'active' | 'idle' {
  const order = ['PROPOSING', 'COMMITTING', 'REVEALING', 'ACCEPTED'];
  let current = 0;
  if (['PENDING', 'PROPOSING'].includes(status)) current = 0;
  else if (status === 'COMMITTING') current = 1;
  else if (status === 'REVEALING') current = 2;
  else if (['ACCEPTED', 'FINALIZED'].includes(status)) current = 3;
  else current = 0;
  if (stepIndex < current) return 'done';
  if (stepIndex === current) return 'active';
  return 'idle';
}

export function ConsensusStage({ tx, result, onClose, onRetry }: ConsensusStageProps) {
  const isTimeout = tx.liveStatus === 'LEADER_TIMEOUT' || tx.liveStatus === 'VALIDATORS_TIMEOUT';
  const draft = tx.draft;
  const draftTheme = draft ? verdictTheme(draft.verdict) : null;

  if (tx.phase === 'confirmed' && result) {
    const theme = verdictTheme(result.verdict);
    return (
      <div>
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          style={{ textAlign: 'center', padding: '8px 0 4px' }}
        >
          <motion.div
            className="seal-emboss"
            style={{ color: theme.color, background: theme.surface, margin: '0 auto 16px' }}
            initial={{ scale: 0.6, rotate: -12, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 14 }}
          >
            <Stamp size={22} aria-hidden />
            <span className="seal-verdict">{theme.label}</span>
            <span className="seal-conf">{clampPct(result.confidence)}%</span>
          </motion.div>
          <p className="label">Finding sealed under consensus</p>
          <h3 className="serif" style={{ fontSize: 26, margin: '6px 0 4px', fontWeight: 600 }}>
            {result.title}
          </h3>
          <p style={{ color: 'var(--ink-muted)', margin: 0 }}>
            Certificate {result.id} recorded in the archive.
          </p>
        </motion.div>

        {result.rationale ? (
          <p className="serif" style={{ fontStyle: 'italic', textAlign: 'center', color: 'var(--ink)', margin: '16px auto', maxWidth: 440 }}>
            {result.rationale}
          </p>
        ) : null}

        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 18 }}>
          {tx.hash ? (
            <a
              className="btn btn-outline"
              href={`${EXPLORER}/tx/${tx.hash}`}
              target="_blank"
              rel="noreferrer"
            >
              View transaction <ExternalLink size={15} />
            </a>
          ) : null}
          <button className="btn" onClick={onClose}>
            View certificate
          </button>
        </div>
      </div>
    );
  }

  if (tx.phase === 'error') {
    const feeIssue = /fee reserve|faucet/i.test(tx.error ?? '');
    return (
      <div style={{ textAlign: 'center', padding: '8px 0' }}>
        <div style={{ color: 'var(--danger)', display: 'flex', justifyContent: 'center' }}>
          <AlertTriangle size={30} aria-hidden />
        </div>
        <h3 className="serif" style={{ fontSize: 22, margin: '12px 0 6px', fontWeight: 600 }}>
          The examination did not complete
        </h3>
        <p style={{ color: 'var(--ink-muted)', maxWidth: 440, margin: '0 auto 18px' }}>
          {tx.error}
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
          {feeIssue ? (
            <a className="btn btn-outline" href={FAUCET} target="_blank" rel="noreferrer">
              <Droplets size={15} /> Open faucet
            </a>
          ) : null}
          <button className="btn" onClick={onRetry}>
            Try again
          </button>
        </div>
      </div>
    );
  }

  // In-flight consensus
  return (
    <div>
      <div style={{ textAlign: 'center', marginBottom: 6 }}>
        <span className="label">Specimen under examination</span>
        <p style={{ color: 'var(--ink-muted)', margin: '8px 0 0', fontSize: 14 }}>
          This can take several minutes while validators independently re-run the examination.
        </p>
      </div>

      <div className="stage-steps">
        {STEPS.map((s, i) => {
          const st = stepState(i, tx.liveStatus || 'PENDING');
          return (
            <div key={s.key} className={`stage-step ${st === 'active' ? 'active' : ''} ${st === 'done' ? 'done' : ''}`}>
              <span className="step-dot" style={st === 'done' ? { color: 'var(--emerald)', borderColor: 'var(--emerald)' } : undefined}>
                {st === 'done' ? (
                  <Check size={14} />
                ) : st === 'active' ? (
                  <Loader2 size={14} className="spin" />
                ) : (
                  i + 1
                )}
              </span>
              <span style={{ fontWeight: st === 'idle' ? 400 : 600 }}>{s.label}</span>
            </div>
          );
        })}
      </div>

      {isTimeout ? (
        <p style={{ textAlign: 'center', color: 'var(--ochre)', fontSize: 14, margin: '4px 0 0' }}>
          Rotating examiner, still working. Timeouts are expected and not an error.
        </p>
      ) : null}

      {draft && draftTheme ? (
        <motion.div
          className="draft-box"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <p className="label" style={{ color: 'var(--accent)' }}>
            Draft finding, sealing under consensus
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 10 }}>
            <span className="verdict-tag" style={{ color: draftTheme.color }}>
              {draftTheme.label}
            </span>
            {draft.confidence != null ? (
              <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                {clampPct(draft.confidence)}% confidence
              </span>
            ) : null}
          </div>
          {draft.rationale ? (
            <p className="serif" style={{ fontStyle: 'italic', margin: '10px 0 0', color: 'var(--ink)' }}>
              {draft.rationale}
            </p>
          ) : null}
          {draft.flags && draft.flags.length > 0 ? (
            <ul className="flag-list" style={{ marginTop: 8 }}>
              {draft.flags.map((f, i) => (
                <li key={i}>
                  <span className="flag-mark">
                    <AlertTriangle size={14} aria-hidden />
                  </span>
                  {f}
                </li>
              ))}
            </ul>
          ) : null}
          <p style={{ fontSize: 12, color: 'var(--ink-faint)', margin: '10px 0 0' }}>
            This is the leader draft. The authoritative certificate is read from the contract once
            consensus is reached.
          </p>
        </motion.div>
      ) : null}

      {tx.hash ? (
        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <a
            className="foot-link"
            style={{ fontSize: 13, justifyContent: 'center' }}
            href={`${EXPLORER}/tx/${tx.hash}`}
            target="_blank"
            rel="noreferrer"
          >
            Follow on explorer <ExternalLink size={13} />
          </a>
        </div>
      ) : null}
    </div>
  );
}
