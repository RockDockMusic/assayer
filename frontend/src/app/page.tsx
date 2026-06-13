'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { HowItWorks } from '@/components/HowItWorks';
import { SpecimenList } from '@/components/SpecimenList';
import { CertificatePanel } from '@/components/CertificatePanel';
import { SubmitModal, SubmitValues } from '@/components/SubmitModal';
import { Footer } from '@/components/Footer';
import { DataBoundary } from '@/components/DataBoundary';
import { EmptyState, ErrorState, SpecimenListSkeleton } from '@/components/states';
import { ToastProvider, useToast } from '@/components/Toast';
import { useWallet } from '@/hooks/useWallet';
import { useContractData } from '@/hooks/useContractData';
import { useTransaction } from '@/hooks/useTransaction';
import { assay, fetchSpecimen, fetchSpecimens, LeaderDraft, Specimen } from '@/lib/contract';
import { verdictTheme, shortAddr } from '@/lib/format';
import { Stamp, ScrollText } from '@/components/icons';

function Desk() {
  const wallet = useWallet();
  const data = useContractData();
  const { state: tx, run, reset } = useTransaction();
  const toast = useToast();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [mobileDetail, setMobileDetail] = useState(false);
  const [result, setResult] = useState<Specimen | null>(null);

  // Keep a selection as data arrives.
  useEffect(() => {
    if (!selectedId && data.specimens.length > 0) {
      setSelectedId(data.specimens[0].id);
    }
  }, [data.specimens, selectedId]);

  const selected = useMemo(
    () => data.specimens.find((s) => s.id === selectedId) ?? null,
    [data.specimens, selectedId],
  );

  const openSubmit = useCallback(() => {
    reset();
    setResult(null);
    setModalOpen(true);
  }, [reset]);

  const handleConfirmed = useCallback(
    async (_status: string, draft: LeaderDraft | null) => {
      try {
        // Read the authoritative record from the contract: newest specimen.
        const fresh = await fetchSpecimens(0);
        const newest = fresh[0] ?? null;
        if (newest) {
          try {
            const authoritative = await fetchSpecimen(newest.id);
            setResult(authoritative);
            setSelectedId(authoritative.id);
          } catch {
            setResult(newest);
            setSelectedId(newest.id);
          }
        }
        await data.refresh();
        toast.push({
          kind: 'success',
          title: 'Certificate sealed',
          message: newest
            ? `${newest.title} recorded as ${verdictTheme(newest.verdict).label}.`
            : 'The finding was recorded in the archive.',
          txHash: tx.hash ?? undefined,
        });
      } catch {
        toast.push({
          kind: 'info',
          title: 'Finding sealed',
          message: 'The certificate was recorded. Refreshing the archive.',
        });
        await data.refresh();
      }
      void draft;
    },
    [data, toast, tx.hash],
  );

  const submit = useCallback(
    (values: SubmitValues) => {
      if (!wallet.address) {
        toast.push({ kind: 'error', title: 'Wallet not connected', message: 'Connect a wallet to submit.' });
        return;
      }
      toast.push({
        kind: 'info',
        title: 'Examination submitted',
        message: 'Validators are now reviewing the specimen. This can take several minutes.',
      });
      run({
        account: wallet.address,
        send: (client) =>
          assay(
            client,
            values.title.trim(),
            values.category.trim(),
            values.description.trim(),
            values.provenance,
            values.claimedOrigin.trim(),
          ),
        onBusy: data.setBusy,
        onConfirmed: handleConfirmed,
      });
    },
    [wallet.address, run, data.setBusy, handleConfirmed, toast],
  );

  return (
    <>
      <Header wallet={wallet} />
      <main>
        <Hero stats={data.stats} onSubmit={openSubmit} />

        <section className="wrap section" id="desk">
          <div className="section-head">
            <div>
              <p className="label">The register</p>
              <h2 className="serif section-title">Specimens on the desk</h2>
            </div>
            <button className="btn btn-sm" onClick={openSubmit}>
              <Stamp size={15} /> Submit an artifact
            </button>
          </div>

          <DataBoundary>
            {data.error && data.specimens.length === 0 ? (
              <div className="surface">
                <ErrorState message={data.error} onRetry={() => data.refresh()} />
              </div>
            ) : data.loading && data.specimens.length === 0 ? (
              <div className="md-split">
                <div className="md-list">
                  <SpecimenListSkeleton />
                </div>
                <div className="md-detail" />
              </div>
            ) : data.specimens.length === 0 ? (
              <div className="surface">
                <EmptyState
                  title="No specimens have been lodged yet"
                  hint="Submit the first artifact to open the register."
                  icon={<Stamp size={28} aria-hidden />}
                />
              </div>
            ) : (
              <div className="md-split">
                <SpecimenList
                  specimens={data.specimens}
                  selectedId={selectedId}
                  onSelect={(id) => {
                    setSelectedId(id);
                    setMobileDetail(true);
                  }}
                  className={mobileDetail ? 'hide-mobile' : ''}
                />
                <CertificatePanel
                  specimen={selected}
                  className={mobileDetail ? '' : 'hide-mobile'}
                  onBack={() => setMobileDetail(false)}
                />
              </div>
            )}
          </DataBoundary>
        </section>

        <section className="wrap section" id="archive">
          <div className="section-head">
            <div>
              <p className="label">The ledger</p>
              <h2 className="serif section-title">Archive of findings</h2>
            </div>
          </div>
          <DataBoundary>
            {data.ledger.length === 0 ? (
              <div className="surface">
                <EmptyState
                  title="The archive is empty"
                  hint="Sealed findings are recorded here as they are certified."
                  icon={<ScrollText size={28} aria-hidden />}
                />
              </div>
            ) : (
              <div className="surface" style={{ overflow: 'hidden' }}>
                {data.ledger.map((e, i) => {
                  const theme = verdictTheme(e.verdict);
                  return (
                    <div
                      key={`${e.specimen}-${i}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 14,
                        padding: '14px 18px',
                        borderTop: i === 0 ? 'none' : '1px solid var(--rule)',
                      }}
                    >
                      <span className="mono" style={{ fontSize: 12, color: 'var(--ink-faint)', width: 52 }}>
                        {e.specimen}
                      </span>
                      <button
                        className="serif"
                        style={{
                          background: 'none',
                          border: 0,
                          padding: 0,
                          cursor: 'pointer',
                          fontSize: 17,
                          fontWeight: 600,
                          color: 'var(--ink)',
                          textAlign: 'left',
                          flex: 1,
                        }}
                        onClick={() => {
                          setSelectedId(e.specimen);
                          setMobileDetail(true);
                          document.getElementById('desk')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                      >
                        {e.title}
                      </button>
                      <span className="label" style={{ minWidth: 90, textAlign: 'right' }}>
                        {e.category}
                      </span>
                      <span className="verdict-tag" style={{ color: theme.color }}>
                        {theme.label}
                      </span>
                      <span className="mono" style={{ fontSize: 12, color: 'var(--ink-muted)', width: 96, textAlign: 'right' }}>
                        {shortAddr(e.submitter)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </DataBoundary>
        </section>

        <HowItWorks />
      </main>
      <Footer />

      <SubmitModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={submit}
        onRetry={() => {
          reset();
        }}
        tx={tx}
        result={result}
        walletReady={!!wallet.address}
        onChain={wallet.onChain}
        hasProvider={wallet.hasProvider}
        onConnect={() => wallet.connect()}
      />
    </>
  );
}

export default function Page() {
  return (
    <ToastProvider>
      <Desk />
    </ToastProvider>
  );
}
