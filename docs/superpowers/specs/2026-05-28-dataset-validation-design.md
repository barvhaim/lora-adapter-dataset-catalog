# Dataset Validation Tool — Design

**Date:** 2026-05-28
**Status:** Draft

## Goal

Validate every dataset entry in `data.js` against authoritative sources, in a single fully-automated run. Three things get checked: (1) link liveness, (2) presence on Hugging Face Hub, (3) metadata accuracy. No datasets are downloaded. The catalog is enriched in place; existing fields are preserved.

The PDFs and `research.md` that originally seeded the catalog are removed — `data.js` becomes the sole source of truth, with Hugging Face / official project pages serving as the verification source.

## Non-Goals

- Downloading dataset contents.
- Auto-correcting catalog metadata (diffs are reported, not applied).
- Detecting parked-domain redirects, dataset-content correctness, or licensing legitimacy.
- A human-in-the-loop approval step. The tool runs end-to-end without prompts.

## Architecture

A single Python tool, `validate.py`, run as `uv run validate.py`. One command, one pass:

```
data.js  ──►  parse
         ──►  for each entry:
                  ├── search HF Hub, score candidates, pick best (or null)
                  ├── if matched: fetch HF metadata via API
                  ├── HEAD-check every link
                  └── diff HF metadata against catalog fields
         ──►  write enriched data.js (atomic, with .bak)
         ──►  write validation_report.json
         ──►  print summary
```

Entries that don't clear the HF match confidence threshold get `hf_id: null` plus a `hf_candidates` list for the report. The HTML never renders uncertain HF links.

## Components

Five modules inside `validate.py` (single file initially; split if it grows):

### `catalog_io`
Parse `data.js` and write it back. `data.js` is JS, not JSON — starts with comments and `window.CATALOG = { ... };`. Strip the wrapper, parse the object, on write re-emit with the wrapper + regenerated header comment. Preserves entry order. Implementation note: use a tolerant JS-object parser (e.g. `json5` or hand-rolled regex-stripper for the wrapper, then `json5` for the object body). Round-trip self-test runs before every mutation.

### `hf_matcher`
For one entry, returns `{hf_id, score, candidates}`. Process:
1. `HfApi().list_datasets(search=name, limit=10)`.
2. Score each candidate: name similarity (`rapidfuzz.fuzz.token_set_ratio`, normalized 0–1) + corroborating signals (arxiv ID from entry's `paper.url` appearing in candidate `cardData`, GitHub URL from entry's `links` appearing in candidate `cardData`).
3. Combined score = `0.6 * name_sim + 0.4 * signal_score`.
4. If the top candidate has either (a) combined score ≥ **0.85**, OR (b) a corroborating signal of 1.0 (arxiv ID or GitHub URL hit) — return `hf_id`. Otherwise return `null` with top 3 candidates retained for the report. Rationale: an arxiv ID present in the dataset card is essentially never a coincidence — it directly identifies the source paper — so a strong signal alone is a sufficient match even when the name overlap is moderate (e.g. "BIRD-SQL" → `bird-bench/BIRD`, name-sim ≈ 0.67).
5. Tiebreaker between equally-scored candidates: more downloads wins.
6. Names containing `/` or `·` are split and each part tried; best match across attempts wins.

### `hf_metadata`
Given an `hf_id`, fetch via `HfApi().dataset_info(id)`:
- `downloads` (last 30 days), `likes`, `last_modified`
- `license` from `cardData.license`
- size: sum of `sibling.size` from `dataset_info(..., files_metadata=True)`
- `tags`
- `gated` flag (set if `dataset_info` returns 401 — caught and recorded, not raised)

Missing fields stay `null`. No invented values.

### `link_checker`
Async HEAD requests via `httpx.AsyncClient`. For every URL in entry `links[]` and `paper.url`:
- 5s timeout, follow up to 5 redirects, record `final_url` if differs.
- HEAD-rejecting hosts → fall back to `GET` with `Range: bytes=0-0`.
- Return `{url, status, final_url}` where `status` is HTTP code or `"timeout"` / `"tls_error"` / `"dns_error"`.
- Concurrency capped at 10 globally.
- One retry on transient errors (timeout, 5xx).

### `reporter`
Produces:
- `validation_report.json` — sorted deterministically by domain → group → entry name.
- Printed summary to stdout: counts of matched / unmatched / errored entries, dead links, metadata diffs.

## Schema Changes to `data.js`

Each entry gains a `validation` block. Existing fields are never overwritten.

```js
{
  name: "Spider 1.0",
  // ... all existing fields kept ...
  validation: {
    verified_at: "2026-05-28",
    hf_id: "xlangai/spider",                 // or null
    hf_url: "https://huggingface.co/datasets/xlangai/spider",
    hf_metadata: {                            // null if hf_id is null
      downloads_30d: 12453,
      likes: 287,
      license: "cc-by-sa-4.0",
      last_modified: "2024-08-12",
      size_bytes: 95000000,
      tags: ["text-to-sql", "task_categories:table-question-answering"],
      gated: false
    },
    links_status: [
      { url: "...", status: 200, final_url: "..." }
    ],
    metadata_diffs: [
      { field: "license", catalog: "CC BY-SA 4.0 (data) · Apache-2.0 (code)", hf: "cc-by-sa-4.0" }
    ]
  }
}
```

Unmatched entries:
```js
validation: {
  verified_at: "2026-05-28",
  hf_id: null,
  hf_candidates: [
    { id: "some-user/spider2", score: 0.62, reason: "name similar, no arxiv match" }
  ],
  links_status: [...]
}
```

Errored entries (e.g. HF API failure after retries):
```js
validation: {
  verified_at: "2026-05-28",
  hf_id: "ERROR",
  error: "rate_limited",
  links_status: [...]
}
```

### Top-level `meta` changes
- Drop `meta.sources` (the r1/r2 PDFs are gone).
- Add `meta.last_validated: "2026-05-28"`.

### Per-entry `sources` field
Removed from every entry — that field referenced the deleted PDFs.

### Files deleted
- `LoRA_Adapter_Dataset_Catalog.pdf`
- `more_adapters_catalog.pdf`
- `research.md`
- `build_pdf.py` (generates the deleted PDF from the deleted `research.md` — no other purpose)

`README.md` is kept.

## HTML Rendering Changes (`index.html`)

- Add a "🤗 HF" link button to an entry's `links` row when `validation.hf_id` is set and not `"ERROR"`.
- Add a small "✓ verified YYYY-MM-DD" badge per entry from `validation.verified_at`.
- Render dead links (status ≥ 400 or non-numeric error) with strikethrough + warning icon, so users see breakage.
- `validation.hf_candidates` and `validation.metadata_diffs` are not rendered — they exist for the report only.

## Error Handling

| Failure | Behavior |
|---|---|
| HF 429 rate limit | Exponential backoff, 3 retries. On final failure: `hf_id: "ERROR"`, `error: "rate_limited"`. |
| HF network error | Same retry; on final failure, recorded as error (not silent "no match"). |
| HF cardData missing fields | Record what's there, leave missing fields `null`. Never invent. |
| Link HEAD rejected | Fallback to `GET` with `Range: bytes=0-0`. |
| Link timeout | `status: "timeout"`. Not a hard fail. |
| Link TLS error | `status: "tls_error"`. |
| Link redirect chain | Follow up to 5; record `final_url` if differs. |
| Multi-name entry ("X / Y") | Matcher tries each split; best match wins. |
| Family of datasets (no single HF entry) | Matcher returns `null`; report flags it. |

## Catalog Write Safety

1. Self-test: parse `data.js` → re-emit → re-parse. Abort if the re-parsed dict is not logically equal to the first parse (parser bug). Output is not byte-identical to the original — the emitter intentionally normalizes whitespace and rewrites the header — so the check is logical equality, not byte equality.
2. Write `data.js.bak` (overwrites previous backup) before any mutation.
3. Write enriched output to `data.js.tmp`, then atomic rename to `data.js`.

## Idempotency

Re-running on an already-enriched `data.js` re-validates everything and replaces each `validation` block. Never duplicates or nests. `verified_at` always updates to current run date.

## Testing

### Unit tests (no network)
- `catalog_io`: round-trip fixture → parse → re-emit → re-parse equal (logical, not byte); idempotent re-run on enriched input; entry-order preservation; top-level `gaps` key (which the orchestrator does not iterate but must preserve) round-trips intact.
- `hf_matcher`: canned `list_datasets` responses → assert correct winner for Spider 1.0, BIRD-SQL, ambiguous case (should return `null`).
- `reporter`: snapshot test on synthetic enrichment result.

### Integration tests (network, opt-in)
- Marked `@pytest.mark.network`, skipped by default.
- Full pipeline on a 3-entry fixture: clear match, no match, ambiguous.
- Asserts output shape only — `downloads_30d` is volatile.

### Self-test (built into the tool, not pytest)
Round-trip parse/re-emit check runs before every real mutation. Abort on diff.

### Fixtures
- `tests/fixtures/data.sample.js` — 3 entries.
- `tests/fixtures/hf_responses/` — captured JSON.

### Not tested
- HF API itself (trust `huggingface_hub`).
- Real link liveness in unit tests (non-deterministic).
- HTML rendering — manual visual check.

## Dependencies Added

- `huggingface_hub`
- `httpx`
- `rapidfuzz`
- `json5` (for tolerant JS-object parsing)
- `pytest` (dev only)

## Open Questions / Risks

- **Match rule tuning** (combined score ≥ 0.85 OR corroborating signal = 1.0): may be too strict and produce many `null`s, or too loose and produce false matches. First real run on the full catalog is the only honest validation; rule may need adjusting after looking at the report.
- **HF rate limits**: ~80 entries × ~2 API calls = ~160 requests. Within unauthenticated limits, but if an `HF_TOKEN` env var is present, use it.
- **Parser fragility**: `data.js` is hand-edited. If someone adds a JS expression (template literal, function call) that `json5` can't parse, the self-test catches it before damage but the run aborts. Acceptable.
