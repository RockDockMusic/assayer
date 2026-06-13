export const shortAddr = (a: string): string =>
  a && a.length > 12 ? `${a.slice(0, 6)}\u2026${a.slice(-4)}` : a;

export function verdictLabel(v: string): string {
  switch ((v || '').toUpperCase()) {
    case 'AUTHENTIC':
      return 'Authentic';
    case 'QUESTIONABLE':
      return 'Questionable';
    case 'FORGERY':
      return 'Forgery';
    default:
      return v || 'Pending';
  }
}

export interface VerdictTheme {
  key: string;
  label: string;
  color: string;
  surface: string;
}

export function verdictTheme(v: string): VerdictTheme {
  switch ((v || '').toUpperCase()) {
    case 'AUTHENTIC':
      return {
        key: 'AUTHENTIC',
        label: 'Authentic',
        color: 'var(--emerald)',
        surface: 'rgba(47, 109, 84, 0.10)',
      };
    case 'FORGERY':
      return {
        key: 'FORGERY',
        label: 'Forgery',
        color: 'var(--danger)',
        surface: 'rgba(155, 34, 38, 0.10)',
      };
    case 'QUESTIONABLE':
      return {
        key: 'QUESTIONABLE',
        label: 'Questionable',
        color: 'var(--ochre)',
        surface: 'rgba(154, 107, 30, 0.10)',
      };
    default:
      return {
        key: 'PENDING',
        label: v || 'Pending',
        color: 'var(--ink-muted)',
        surface: 'rgba(92, 83, 69, 0.08)',
      };
  }
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function clampPct(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, Math.round(n)));
}
