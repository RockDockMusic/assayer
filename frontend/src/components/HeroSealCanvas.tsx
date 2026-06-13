'use client';

import { useEffect, useRef } from 'react';

// An engraved guilloche / wax-seal motif animated on a canvas.
// dPR-aware, pauses when the tab is hidden, respects prefers-reduced-motion.
export function HeroSealCanvas() {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let raf = 0;
    let running = true;
    let t = 0;

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const css = canvas.clientWidth || 220;
      canvas.width = Math.round(css * dpr);
      canvas.height = Math.round(css * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();

    const ink = '#1c1812';
    const accent = '#7c2233';

    const draw = () => {
      const w = canvas.clientWidth || 220;
      const h = canvas.clientHeight || 220;
      const cx = w / 2;
      const cy = h / 2;
      ctx.clearRect(0, 0, w, h);

      // Guilloche rosette: layered rose curves slowly rotating.
      const layers = 5;
      for (let l = 0; l < layers; l++) {
        const petals = 5 + l;
        const base = Math.min(w, h) * (0.18 + l * 0.05);
        ctx.beginPath();
        ctx.lineWidth = 0.7;
        ctx.strokeStyle = l % 2 === 0 ? 'rgba(28,24,18,0.42)' : 'rgba(124,34,51,0.32)';
        const steps = 240;
        for (let i = 0; i <= steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const r = base + Math.cos(petals * a + t * (0.2 + l * 0.05)) * (8 + l * 2.5);
          const x = cx + Math.cos(a + t * 0.05) * r;
          const y = cy + Math.sin(a + t * 0.05) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Concentric seal rings.
      const ringR = Math.min(w, h) * 0.42;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
      ctx.lineWidth = 2;
      ctx.strokeStyle = ink;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, ringR - 6, 0, Math.PI * 2);
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(28,24,18,0.5)';
      ctx.stroke();

      // Ticked inner ring, rotating.
      const ticks = 60;
      ctx.strokeStyle = 'rgba(28,24,18,0.55)';
      ctx.lineWidth = 1;
      for (let i = 0; i < ticks; i++) {
        const a = (i / ticks) * Math.PI * 2 + t * 0.08;
        const r1 = ringR - 12;
        const r2 = ringR - (i % 5 === 0 ? 20 : 16);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
        ctx.stroke();
      }

      // Center monogram dot.
      ctx.beginPath();
      ctx.arc(cx, cy, 3.4, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();

      if (running && !reduce) {
        t += 0.012;
        raf = requestAnimationFrame(draw);
      }
    };

    const onVisibility = () => {
      running = !document.hidden;
      if (running && !reduce) {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(draw);
      }
    };

    const onResize = () => {
      size();
      if (reduce) draw();
    };

    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibility);

    if (reduce) draw();
    else raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  );
}
