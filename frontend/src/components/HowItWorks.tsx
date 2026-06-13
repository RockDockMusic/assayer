'use client';

import { motion } from 'framer-motion';

const steps = [
  {
    n: 'I',
    title: 'Lodge the specimen',
    body: 'Describe the artifact, its claimed origin, and the provenance chain that supports it. Everything you enter is treated as untrusted evidence, never instruction.',
  },
  {
    n: 'II',
    title: 'The examiner reads',
    body: 'An on-chain AI examiner weighs internal consistency and plausibility, then proposes a verdict and the concrete red flags it found. Thin provenance can never be certified authentic.',
  },
  {
    n: 'III',
    title: 'Consensus seals it',
    body: 'Validators independently re-run the examination and agree before the certificate is recorded. The finding becomes part of the permanent archive.',
  },
];

export function HowItWorks() {
  return (
    <section className="wrap section" id="how">
      <div className="section-head">
        <div>
          <p className="label">The procedure</p>
          <h2 className="serif section-title">How a finding is reached</h2>
        </div>
      </div>
      <div className="how-band">
        {steps.map((s, i) => (
          <motion.div
            key={s.n}
            className="how-step"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ delay: i * 0.08, duration: 0.45 }}
          >
            <div className="how-num">{s.n}</div>
            <h3 className="serif" style={{ fontSize: 21, margin: '8px 0 8px', fontWeight: 600 }}>
              {s.title}
            </h3>
            <p style={{ margin: 0, color: 'var(--ink-muted)', fontSize: 15, lineHeight: 1.55 }}>
              {s.body}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
