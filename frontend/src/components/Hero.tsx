'use client';

import { motion } from 'framer-motion';
import { HeroSealCanvas } from './HeroSealCanvas';
import { Stamp, ArrowRight } from './icons';
import { Stats } from '@/lib/contract';

export interface HeroProps {
  stats: Stats | null;
  onSubmit: () => void;
}

const fade = {
  hidden: { opacity: 0, y: 18 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.08 * i, duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  }),
};

export function Hero({ stats, onSubmit }: HeroProps) {
  return (
    <section className="wrap" id="top">
      <div className="hero-grid">
        <div>
          <motion.p custom={0} variants={fade} initial="hidden" animate="show" className="label">
            The examination desk
          </motion.p>
          <motion.h2 custom={1} variants={fade} initial="hidden" animate="show" className="serif hero-headline">
            Every artifact deserves an impartial verdict.
          </motion.h2>
          <motion.p custom={2} variants={fade} initial="hidden" animate="show" className="serif lede">
            Submit an object, its claimed origin, and the chain of provenance behind it. An on-chain
            AI examiner weighs the evidence and certifies the piece as authentic, questionable, or
            forgery, with the finding sealed under validator consensus rather than a single opinion.
          </motion.p>
          <motion.div custom={3} variants={fade} initial="hidden" animate="show" className="hero-actions">
            <button className="btn" onClick={onSubmit}>
              <Stamp size={16} />
              Submit an artifact
            </button>
            <a className="btn btn-outline" href="#desk">
              Read the desk <ArrowRight size={16} />
            </a>
          </motion.div>
        </div>

        <motion.div
          custom={2}
          variants={fade}
          initial="hidden"
          animate="show"
          className="cert-card engrave"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span className="label">Specimen under examination</span>
            <span className="label">No. 0001</span>
          </div>
          <div className="seal-canvas-host">
            <HeroSealCanvas />
          </div>
          <hr className="rule" />
          <p className="serif" style={{ fontStyle: 'italic', color: 'var(--ink-muted)', textAlign: 'center', margin: '14px 0 0', fontSize: 15 }}>
            The wax is warm, the examiner is reading the provenance.
          </p>
        </motion.div>
      </div>

      <div className="stats-band" aria-label="Desk statistics">
        <Stat n={stats ? stats.specimens : null} label="Specimens" />
        <Stat n={stats ? stats.authentic : null} label="Authentic" color="var(--emerald)" />
        <Stat n={stats ? stats.questionable : null} label="Questionable" color="var(--ochre)" />
        <Stat n={stats ? stats.forgery : null} label="Forgery" color="var(--danger)" />
      </div>
    </section>
  );
}

function Stat({ n, label, color }: { n: number | null; label: string; color?: string }) {
  return (
    <div className="stat-cell">
      <div className="serif stat-num" style={{ color: color ?? 'var(--ink)' }}>
        {n == null ? '-' : n}
      </div>
      <div className="label" style={{ marginTop: 6 }}>
        {label}
      </div>
    </div>
  );
}
