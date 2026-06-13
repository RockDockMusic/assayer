'use client';

import { useEffect, useMemo, useState } from 'react';
import { Modal } from './Modal';
import { ConsensusStage } from './ConsensusStage';
import { TxState } from '@/hooks/useTransaction';
import { Specimen } from '@/lib/contract';
import { Wallet, Stamp, AlertTriangle } from './icons';

export interface SubmitValues {
  title: string;
  category: string;
  description: string;
  claimedOrigin: string;
  provenance: string;
}

export interface SubmitModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: SubmitValues) => void;
  onRetry: () => void;
  tx: TxState;
  result: Specimen | null;
  walletReady: boolean;
  onChain: boolean;
  hasProvider: boolean;
  onConnect: () => void;
}

const LIMITS = {
  title: { min: 3, max: 100 },
  category: { min: 2, max: 40 },
  description: { min: 10, max: 500 },
  claimedOrigin: { min: 2, max: 120 },
  provenance: { min: 0, max: 900 },
};

const MIN_PROVENANCE = 24;

const EMPTY: SubmitValues = {
  title: '',
  category: '',
  description: '',
  claimedOrigin: '',
  provenance: '',
};

type Mode = 'form' | 'confirm' | 'stage';

export function SubmitModal({
  open,
  onClose,
  onSubmit,
  onRetry,
  tx,
  result,
  walletReady,
  onChain,
  hasProvider,
  onConnect,
}: SubmitModalProps) {
  const [values, setValues] = useState<SubmitValues>(EMPTY);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [mode, setMode] = useState<Mode>('form');

  useEffect(() => {
    if (!open) {
      setValues(EMPTY);
      setTouched({});
      setMode('form');
    }
  }, [open]);

  // Once a transaction is in flight or finished, show the stage.
  useEffect(() => {
    if (tx.phase !== 'idle') setMode('stage');
  }, [tx.phase]);

  const errors = useMemo(() => {
    const e: Partial<Record<keyof SubmitValues, string>> = {};
    const t = values.title.trim();
    if (t.length < LIMITS.title.min || t.length > LIMITS.title.max)
      e.title = `Title must be ${LIMITS.title.min} to ${LIMITS.title.max} characters`;
    const c = values.category.trim();
    if (c.length < LIMITS.category.min || c.length > LIMITS.category.max)
      e.category = `Category must be ${LIMITS.category.min} to ${LIMITS.category.max} characters`;
    const d = values.description.trim();
    if (d.length < LIMITS.description.min || d.length > LIMITS.description.max)
      e.description = `Description must be ${LIMITS.description.min} to ${LIMITS.description.max} characters`;
    const o = values.claimedOrigin.trim();
    if (o.length < LIMITS.claimedOrigin.min || o.length > LIMITS.claimedOrigin.max)
      e.claimedOrigin = `Claimed origin must be ${LIMITS.claimedOrigin.min} to ${LIMITS.claimedOrigin.max} characters`;
    if (values.provenance.length > LIMITS.provenance.max)
      e.provenance = `Provenance must be at most ${LIMITS.provenance.max} characters`;
    return e;
  }, [values]);

  const valid = Object.keys(errors).length === 0;
  const thinProvenance = values.provenance.trim().length < MIN_PROVENANCE;

  const set = (key: keyof SubmitValues, v: string) =>
    setValues((prev) => ({ ...prev, [key]: v }));
  const markTouched = (key: string) => setTouched((prev) => ({ ...prev, [key]: true }));

  const tryAdvance = () => {
    setTouched({
      title: true,
      category: true,
      description: true,
      claimedOrigin: true,
      provenance: true,
    });
    if (valid) setMode('confirm');
  };

  const confirmSubmit = () => {
    onSubmit(values);
  };

  const title =
    mode === 'stage'
      ? tx.phase === 'confirmed'
        ? 'Certificate sealed'
        : 'Examination in progress'
      : mode === 'confirm'
        ? 'Confirm submission'
        : 'Submit an artifact';

  const stageBusy = mode === 'stage' && tx.phase !== 'confirmed' && tx.phase !== 'error';

  return (
    <Modal
      open={open}
      title={title}
      onClose={() => {
        if (stageBusy) return; // do not allow closing mid-flight
        onClose();
      }}
      footer={
        mode === 'form' ? (
          <>
            <button className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            {walletReady && onChain ? (
              <button className="btn" onClick={tryAdvance}>
                <Stamp size={15} /> Review
              </button>
            ) : null}
          </>
        ) : mode === 'confirm' ? (
          <>
            <button className="btn btn-outline" onClick={() => setMode('form')}>
              Back
            </button>
            <button className="btn" onClick={confirmSubmit}>
              <Stamp size={15} /> Submit transaction
            </button>
          </>
        ) : undefined
      }
    >
      {mode === 'form' ? (
        !walletReady ? (
          <ConnectPrompt hasProvider={hasProvider} onConnect={onConnect} reason="connect" />
        ) : !onChain ? (
          <ConnectPrompt hasProvider={hasProvider} onConnect={onConnect} reason="network" />
        ) : (
          <div>
            <Field
              label="Title"
              value={values.title}
              max={LIMITS.title.max}
              error={touched.title ? errors.title : undefined}
            >
              <input
                value={values.title}
                maxLength={LIMITS.title.max}
                placeholder="A short name for the artifact"
                onChange={(e) => set('title', e.target.value)}
                onBlur={() => markTouched('title')}
              />
            </Field>

            <Field
              label="Category"
              value={values.category}
              max={LIMITS.category.max}
              error={touched.category ? errors.category : undefined}
            >
              <input
                value={values.category}
                maxLength={LIMITS.category.max}
                placeholder="Painting, manuscript, coin, fossil"
                onChange={(e) => set('category', e.target.value)}
                onBlur={() => markTouched('category')}
              />
            </Field>

            <Field
              label="Claimed origin"
              value={values.claimedOrigin}
              max={LIMITS.claimedOrigin.max}
              error={touched.claimedOrigin ? errors.claimedOrigin : undefined}
            >
              <input
                value={values.claimedOrigin}
                maxLength={LIMITS.claimedOrigin.max}
                placeholder="Where and when it is said to come from"
                onChange={(e) => set('claimedOrigin', e.target.value)}
                onBlur={() => markTouched('claimedOrigin')}
              />
            </Field>

            <Field
              label="Description"
              value={values.description}
              max={LIMITS.description.max}
              error={touched.description ? errors.description : undefined}
            >
              <textarea
                value={values.description}
                maxLength={LIMITS.description.max}
                placeholder="Describe the artifact in detail"
                onChange={(e) => set('description', e.target.value)}
                onBlur={() => markTouched('description')}
              />
            </Field>

            <Field
              label="Provenance chain"
              value={values.provenance}
              max={LIMITS.provenance.max}
              error={touched.provenance ? errors.provenance : undefined}
            >
              <textarea
                style={{ minHeight: 140 }}
                value={values.provenance}
                maxLength={LIMITS.provenance.max}
                placeholder="The ownership history and supporting evidence"
                onChange={(e) => set('provenance', e.target.value)}
                onBlur={() => markTouched('provenance')}
              />
            </Field>
            {thinProvenance ? (
              <p style={{ display: 'flex', gap: 8, alignItems: 'flex-start', color: 'var(--ochre)', fontSize: 13, margin: '-6px 0 0' }}>
                <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
                Provenance under {MIN_PROVENANCE} characters is too thin to be certified authentic.
              </p>
            ) : null}
          </div>
        )
      ) : null}

      {mode === 'confirm' ? (
        <div>
          <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--ink)' }}>
            This submits a transaction on Bradbury Testnet. Network fees apply. Continue?
          </p>
          <dl className="kv" style={{ marginTop: 12 }}>
            <dt>Title</dt>
            <dd>{values.title}</dd>
            <dt>Category</dt>
            <dd>{values.category}</dd>
            <dt>Claimed origin</dt>
            <dd>{values.claimedOrigin}</dd>
          </dl>
          <p style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: 14 }}>
            The examination runs an AI model under validator consensus and can take several minutes.
            Keep this window open.
          </p>
        </div>
      ) : null}

      {mode === 'stage' ? (
        <ConsensusStage tx={tx} result={result} onClose={onClose} onRetry={onRetry} />
      ) : null}
    </Modal>
  );
}

function Field({
  label,
  value,
  max,
  error,
  children,
}: {
  label: string;
  value: string;
  max: number;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="field">
      <div className="field-row">
        <label className="label">{label}</label>
        <span className="counter">
          {value.length}/{max}
        </span>
      </div>
      {children}
      {error ? <span className="err">{error}</span> : null}
    </div>
  );
}

function ConnectPrompt({
  hasProvider,
  onConnect,
  reason,
}: {
  hasProvider: boolean;
  onConnect: () => void;
  reason: 'connect' | 'network';
}) {
  return (
    <div className="state-box">
      <div style={{ color: 'var(--ink-faint)', display: 'flex', justifyContent: 'center' }}>
        <Wallet size={28} aria-hidden />
      </div>
      <p className="serif" style={{ fontSize: 20, margin: '12px 0 6px', color: 'var(--ink)' }}>
        {reason === 'network' ? 'Switch to Bradbury Testnet' : 'Connect your wallet'}
      </p>
      <p style={{ margin: '0 auto 16px', maxWidth: 380, fontSize: 14 }}>
        {!hasProvider
          ? 'No wallet was detected in this browser. Install a compatible wallet to submit an artifact.'
          : reason === 'network'
            ? 'Your wallet is connected to a different network. Switch to Bradbury Testnet to continue.'
            : 'Submitting an artifact requires a connected wallet on Bradbury Testnet.'}
      </p>
      {hasProvider ? (
        <button className="btn" onClick={onConnect}>
          <Wallet size={15} /> {reason === 'network' ? 'Switch network' : 'Connect wallet'}
        </button>
      ) : null}
    </div>
  );
}
