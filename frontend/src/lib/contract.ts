import { createClient } from 'genlayer-js';
import { testnetBradbury } from 'genlayer-js/chains';

// orchestrator replaces at deploy time
export const CONTRACT_ADDRESS =
  '0x7d12af8f5576C2e1fFfC465F11d61Fe48EBE6C80' as `0x${string}`;
// assayer contract deployed on GenLayer Bradbury Testnet (account RockDockMusic)
export const DEPLOY_TX = '0xbcf948f2ec7c39ac0b923ae29065de0e838628b2f6936dc08ff4635b22019213';

export const EXPLORER = 'https://explorer-bradbury.genlayer.com';
export const FAUCET = 'https://testnet-faucet.genlayer.foundation/';

export const readClient = createClient({ chain: testnetBradbury });

export const makeWalletClient = (account: `0x${string}`) =>
  createClient({ chain: testnetBradbury, account });

export type WalletClient = ReturnType<typeof makeWalletClient>;

// ---- shapes returned by the contract views -----------------------------

export type Verdict = 'AUTHENTIC' | 'QUESTIONABLE' | 'FORGERY';

export interface Specimen {
  id: string;
  title: string;
  category: string;
  description: string;
  provenance: string;
  claimed_origin: string;
  submitter: string;
  verdict: Verdict | string;
  confidence: number;
  flags: string[];
  rationale: string;
  status: string;
}

export interface LedgerEvent {
  specimen: string;
  title: string;
  category: string;
  verdict: Verdict | string;
  confidence: number;
  flags: string[];
  submitter: string;
}

export interface Stats {
  specimens: number;
  authentic: number;
  questionable: number;
  forgery: number;
}

// ---- resilient reads ----------------------------------------------------

export async function withRpcRetry<T>(fn: () => Promise<T>, tries = 4): Promise<T> {
  let last: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      if (!/rate limit|429|timeout|network|fetch|too many/i.test(String(e))) throw e;
      await new Promise((r) => setTimeout(r, 2500 * 2 ** i));
    }
  }
  throw last;
}

function toRecord<T>(value: unknown): T {
  // genlayer-js may return Map instances for dicts.
  if (value instanceof Map) {
    const obj: Record<string, unknown> = {};
    for (const [k, v] of value.entries()) obj[String(k)] = normalize(v);
    return obj as T;
  }
  return value as T;
}

function normalize(value: unknown): unknown {
  if (value instanceof Map) return toRecord(value);
  if (Array.isArray(value)) return value.map(normalize);
  if (typeof value === 'bigint') return value.toString();
  return value;
}

function toStringArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((v) => String(v));
  return [];
}

function toNumber(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'bigint') return Number(value);
  const n = Number(String(value ?? '0'));
  return Number.isFinite(n) ? n : 0;
}

function asSpecimen(raw: unknown): Specimen {
  const r = toRecord<Record<string, unknown>>(raw);
  return {
    id: String(r.id ?? ''),
    title: String(r.title ?? ''),
    category: String(r.category ?? ''),
    description: String(r.description ?? ''),
    provenance: String(r.provenance ?? ''),
    claimed_origin: String(r.claimed_origin ?? ''),
    submitter: String(r.submitter ?? ''),
    verdict: String(r.verdict ?? ''),
    confidence: toNumber(r.confidence),
    flags: toStringArray(r.flags),
    rationale: String(r.rationale ?? ''),
    status: String(r.status ?? ''),
  };
}

function asLedgerEvent(raw: unknown): LedgerEvent {
  const r = toRecord<Record<string, unknown>>(raw);
  return {
    specimen: String(r.specimen ?? ''),
    title: String(r.title ?? ''),
    category: String(r.category ?? ''),
    verdict: String(r.verdict ?? ''),
    confidence: toNumber(r.confidence),
    flags: toStringArray(r.flags),
    submitter: String(r.submitter ?? ''),
  };
}

export async function fetchSpecimens(start = 0): Promise<Specimen[]> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({
      address: CONTRACT_ADDRESS,
      functionName: 'get_specimens',
      args: [start],
    }),
  );
  const arr = (normalize(raw) as unknown[]) ?? [];
  return arr.map(asSpecimen);
}

export async function fetchSpecimen(id: string): Promise<Specimen> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({
      address: CONTRACT_ADDRESS,
      functionName: 'get_specimen',
      args: [id],
    }),
  );
  return asSpecimen(normalize(raw));
}

export async function fetchLedger(start = 0): Promise<LedgerEvent[]> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({
      address: CONTRACT_ADDRESS,
      functionName: 'get_ledger',
      args: [start],
    }),
  );
  const arr = (normalize(raw) as unknown[]) ?? [];
  return arr.map(asLedgerEvent);
}

export async function fetchStats(): Promise<Stats> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({
      address: CONTRACT_ADDRESS,
      functionName: 'get_stats',
      args: [],
    }),
  );
  const r = toRecord<Record<string, unknown>>(normalize(raw));
  return {
    specimens: toNumber(r.specimens),
    authentic: toNumber(r.authentic),
    questionable: toNumber(r.questionable),
    forgery: toNumber(r.forgery),
  };
}

// ---- writes -------------------------------------------------------------

export function assay(
  client: WalletClient,
  title: string,
  category: string,
  description: string,
  provenance: string,
  claimedOrigin: string,
) {
  return client.writeContract({
    address: CONTRACT_ADDRESS,
    functionName: 'assay',
    args: [title, category, description, provenance, claimedOrigin],
    value: 0n,
  });
}

// ---- transaction polling ------------------------------------------------

const STATUS_NAME: Record<string, string> = {
  '1': 'PENDING',
  '2': 'PROPOSING',
  '3': 'COMMITTING',
  '4': 'REVEALING',
  '5': 'ACCEPTED',
  '6': 'UNDETERMINED',
  '7': 'FINALIZED',
  '8': 'CANCELED',
  '12': 'VALIDATORS_TIMEOUT',
  '13': 'LEADER_TIMEOUT',
};

export const statusName = (s: unknown): string =>
  STATUS_NAME[String(s)] ?? String(s ?? 'PENDING').toUpperCase();

// LEADER_TIMEOUT / VALIDATORS_TIMEOUT are intentionally absent: the network
// rotates the leader and retries, so keep polling through them.
const TERMINAL = new Set(['ACCEPTED', 'FINALIZED', 'UNDETERMINED', 'CANCELED']);

export interface LeaderDraft {
  verdict: string;
  confidence?: number;
  flags?: string[];
  rationale?: string;
}

function pick(obj: unknown, key: string): unknown {
  if (obj instanceof Map) return obj.get(key);
  if (obj && typeof obj === 'object') return (obj as Record<string, unknown>)[key];
  return undefined;
}

export function extractLeaderDraft(tx: unknown): LeaderDraft | null {
  try {
    const receipts = pick(pick(tx, 'consensus_data'), 'leader_receipt');
    const first = Array.isArray(receipts) ? receipts[0] : receipts;
    const b64 = pick(pick(first, 'eq_outputs'), '0');
    if (typeof b64 !== 'string' || b64.length === 0) return null;
    const text = atob(b64);
    for (let i = text.length - 1; i >= 0; i--) {
      if (text[i] !== '{') continue;
      try {
        const obj = JSON.parse(text.slice(i));
        if (obj && typeof obj === 'object' && 'verdict' in obj) {
          const o = obj as Record<string, unknown>;
          return {
            verdict: String(o.verdict ?? ''),
            confidence: o.confidence != null ? toNumber(o.confidence) : undefined,
            flags: Array.isArray(o.flags) ? o.flags.map((f) => String(f)) : undefined,
            rationale: o.rationale != null ? String(o.rationale) : undefined,
          };
        }
      } catch {
        /* keep scanning */
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function pollUntilDecided(
  client: WalletClient,
  hash: `0x${string}`,
  onUpdate?: (status: string, draft: LeaderDraft | null) => void,
): Promise<{ status: string; draft: LeaderDraft | null }> {
  let draft: LeaderDraft | null = null;
  for (let i = 0; i < 150; i++) {
    const tx = await client
      .getTransaction({ hash } as Parameters<typeof client.getTransaction>[0])
      .catch(() => null);
    const status = statusName(tx ? (tx as { status?: unknown }).status : 'PENDING');
    draft = extractLeaderDraft(tx) ?? draft;
    onUpdate?.(status, draft);
    if (TERMINAL.has(status)) return { status, draft };
    await new Promise((r) => setTimeout(r, 8000));
  }
  return { status: 'TIMEOUT', draft };
}
