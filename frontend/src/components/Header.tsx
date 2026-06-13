'use client';

import { useEffect, useRef, useState } from 'react';
import { WalletState } from '@/hooks/useWallet';
import { shortAddr, copyText } from '@/lib/format';
import { Wallet, ChevronDown, Copy, Check, ExternalLink } from './icons';
import { EXPLORER } from '@/lib/contract';

export interface HeaderProps {
  wallet: WalletState;
}

export function Header({ wallet }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const doCopy = async () => {
    if (!wallet.address) return;
    const ok = await copyText(wallet.address);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <header>
      <div className="wrap masthead">
        <h1 className="serif masthead-word">Assayer</h1>
        <p className="masthead-sub label">An on-chain authenticity desk</p>
        <div className="masthead-rule-line">
          <nav className="masthead-nav" aria-label="Primary">
            <a href="#desk">The Desk</a>
            <a href="#archive">Archive</a>
            <a href="#how">How it works</a>
          </nav>
          <div className="masthead-wallet" ref={ref}>
            <span className="net-badge" title={wallet.onChain ? 'Bradbury Testnet' : 'Wrong network'}>
              <span className={`net-dot ${wallet.onChain ? '' : 'off'}`} />
              {wallet.onChain ? 'Bradbury' : wallet.address ? 'Switch network' : 'Testnet'}
            </span>
            {wallet.address ? (
              <div style={{ position: 'relative' }}>
                <button
                  className="chip mono"
                  aria-haspopup="menu"
                  aria-expanded={open}
                  onClick={() => setOpen((v) => !v)}
                >
                  {shortAddr(wallet.address)}
                  <ChevronDown size={14} />
                </button>
                {open ? (
                  <div className="dropdown" role="menu">
                    <div className="dropdown-row" style={{ borderBottom: '1px solid var(--rule)' }}>
                      <span className="label">Account</span>
                      <button className="icon-btn" aria-label="Copy address" onClick={doCopy}>
                        {copied ? <Check size={16} /> : <Copy size={16} />}
                      </button>
                    </div>
                    <div className="dropdown-row mono" style={{ fontSize: 12, wordBreak: 'break-all' }}>
                      {wallet.address}
                    </div>
                    <hr className="rule" />
                    <div className="dropdown-row">
                      <span className="label">Balance</span>
                      <span className="mono" style={{ fontSize: 13 }}>
                        {wallet.balance != null ? `${wallet.balance} GEN` : '-'}
                      </span>
                    </div>
                    <hr className="rule" />
                    <div className="dropdown-row">
                      <a
                        className="foot-link"
                        style={{ fontSize: 13 }}
                        href={`${EXPLORER}/address/${wallet.address}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Explorer <ExternalLink size={13} />
                      </a>
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => {
                          wallet.disconnect();
                          setOpen(false);
                        }}
                      >
                        Disconnect
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : (
              <button
                className="chip"
                onClick={() => wallet.connect()}
                disabled={wallet.connecting}
              >
                <Wallet size={15} />
                {wallet.connecting ? 'Connecting' : 'Connect wallet'}
              </button>
            )}
          </div>
        </div>
        {wallet.error ? (
          <p className="err" style={{ textAlign: 'center', marginTop: 10 }}>
            {wallet.error}
          </p>
        ) : null}
      </div>
    </header>
  );
}
