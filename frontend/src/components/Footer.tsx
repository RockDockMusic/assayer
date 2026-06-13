'use client';

import { CONTRACT_ADDRESS, EXPLORER, FAUCET } from '@/lib/contract';
import { shortAddr } from '@/lib/format';
import { Droplets, BookOpen, Search, ExternalLink } from './icons';

const ZERO = '0x0000000000000000000000000000000000000000';

export function Footer() {
  const deployed = CONTRACT_ADDRESS.toLowerCase() !== ZERO;
  return (
    <footer className="foot">
      <div className="wrap foot-split">
        <div className="foot-block">
          <p className="label">Archive and resources</p>
          <div className="foot-links">
            <a className="foot-link" href={FAUCET} target="_blank" rel="noreferrer">
              <Droplets size={16} /> Bradbury faucet <ExternalLink size={13} />
            </a>
            <a className="foot-link" href={EXPLORER} target="_blank" rel="noreferrer">
              <Search size={16} /> Bradbury explorer <ExternalLink size={13} />
            </a>
            <a className="foot-link" href="https://docs.genlayer.com" target="_blank" rel="noreferrer">
              <BookOpen size={16} /> GenLayer docs <ExternalLink size={13} />
            </a>
          </div>
        </div>

        <div className="foot-rule" aria-hidden />

        <div className="foot-block">
          <p className="label">The contract</p>
          <div className="foot-links">
            <div>
              <span className="label" style={{ display: 'block', marginBottom: 4 }}>
                Address
              </span>
              {deployed ? (
                <a
                  className="foot-link mono"
                  style={{ fontSize: 14 }}
                  href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {shortAddr(CONTRACT_ADDRESS)} <ExternalLink size={13} />
                </a>
              ) : (
                <span className="mono" style={{ fontSize: 14, color: 'var(--ink-faint)' }}>
                  Pending deployment
                </span>
              )}
            </div>
            <div>
              <span className="label" style={{ display: 'block', marginBottom: 4 }}>
                Network
              </span>
              <span style={{ fontSize: 14, color: 'var(--ink-muted)' }}>
                GenLayer Bradbury Testnet
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="wrap" style={{ padding: '18px 24px', borderTop: '1px solid var(--rule)' }}>
        <p className="serif" style={{ margin: 0, fontStyle: 'italic', color: 'var(--ink-faint)', fontSize: 14 }}>
          Assayer, an impartial authenticity desk recorded on chain.
        </p>
      </div>
    </footer>
  );
}
