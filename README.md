# Assayer

**An on-chain AI authenticity desk on GenLayer.**

Assayer certifies artifacts. A submitter presents an item with its description, claimed origin, and provenance chain, and an injection-resistant language-model examiner judges the internal consistency and plausibility of that provenance, issuing an immutable certificate of AUTHENTIC, QUESTIONABLE, or FORGERY with a confidence and a list of extracted red flags, all under validator consensus.

- Live dApp: https://rockdockmusic.github.io/assayer/
- Contract (Bradbury Testnet): [`0x7d12af8f5576C2e1fFfC465F11d61Fe48EBE6C80`](https://explorer-bradbury.genlayer.com/address/0x7d12af8f5576C2e1fFfC465F11d61Fe48EBE6C80)

## Why GenLayer

Authenticity is a judgment, not a lookup: it weighs whether a provenance chain is specific, consistent, and plausible. Assayer puts that judgment under consensus. The leader runs the examiner prompt and proposes a verdict, confidence, and red flags; every validator independently re-runs the examination and the transaction only lands when they agree on the verdict exactly and the confidence within tolerance. The equivalence principle is a custom validator via `gl.vm.run_nondet_unsafe`, never `strict_eq`. A deterministic backstop forces QUESTIONABLE when the provenance is too thin to authenticate, an invariant the model cannot override.

```
                  GenLayer Bradbury Testnet
+-------------------------------------------------------------+
|  Assayer (Intelligent Contract = the backend)               |
|   storage: specimens (TreeMap), specimen_ids, ledger,       |
|            verdict counters                                 |
|   assay()  -> AI consensus verdict + red flags ->           |
|               deterministic backstop -> certificate         |
|   _examine(): leader_fn (exec_prompt) + validator_fn        |
|               (verdict exact, confidence tolerance)         |
|   views: get_specimens / get_specimen / get_ledger /        |
|          get_stats                                          |
+-------------------------------------------------------------+
                         ^ reads (paged, 95s poll)
                         | writes (genlayer-js)
+-------------------------------------------------------------+
|  Static SPA (Next.js, GitHub Pages): editorial dossier      |
+-------------------------------------------------------------+
```

## Contract methods

| Method | Kind | Signature |
| --- | --- | --- |
| `assay` | write (AI) | `(title, category, description, provenance, claimed_origin) -> specimen_id` |
| `get_specimens` | view | `(start) -> list` (newest first, page of 20) |
| `get_specimen` | view | `(specimen_id) -> dict` |
| `get_ledger` | view | `(start) -> list` |
| `get_stats` | view | `() -> { specimens, authentic, questionable, forgery }` |

The verdict is AUTHENTIC, QUESTIONABLE, or FORGERY. Validators compare the verdict exactly and the confidence within tolerance; a thin or missing provenance is forced to QUESTIONABLE in deterministic code after consensus.

## Frontend

Next.js 14 (App Router, static export), TypeScript, Framer Motion, genlayer-js, lucide-react. Art direction: Editorial dossier (warm cream archive paper, oxblood accent, Newsreader / Spline Sans / Spline Sans Mono, ruled hairlines, wax-seal and guilloche motifs). A centered serif masthead, a two-column hero with a live specimen certificate, and a master-detail specimen archive. The examination lifecycle is staged as theater while validators deliberate, previewing the leader's draft finding before the certificate is sealed.

## Quick start

```bash
pip install genvm-linter
genvm-lint lint contracts/contract.py
cd frontend && npm install && npm run dev
```

No deposits, no custody. Users only pay network fees. Claim test GEN at https://testnet-faucet.genlayer.foundation/.

## License

MIT.
