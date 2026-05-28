# Dataset Validation Tool Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a single-pass automated validation tool (`validate.py`) that enriches every entry in `data.js` with HF Hub matches, link liveness, and metadata diffs — without downloading any datasets — and update the HTML to render the new fields.

**Architecture:** Python tool reads `data.js` (JS file), parses out `window.CATALOG`, runs three checks per entry (HF Hub search+match, HF metadata fetch, link HEAD probes), writes back enriched `data.js` atomically with a `.bak` backup, and emits `validation_report.json`. Five internal modules (`catalog_io`, `hf_matcher`, `hf_metadata`, `link_checker`, `reporter`) inside one file. HTML adds a HF link button, a verified-date badge, and dead-link styling.

**Tech Stack:** Python 3.11+, `huggingface_hub`, `httpx` (async), `rapidfuzz`, `json5`, `pytest` (dev). Project uses `uv`.

**Spec:** `docs/superpowers/specs/2026-05-28-dataset-validation-design.md`

---

## File Structure

**Created:**
- `validate.py` — single-file tool, five internal modules, CLI entry point.
- `tests/__init__.py` — empty marker.
- `tests/test_catalog_io.py` — round-trip + idempotency tests.
- `tests/test_hf_matcher.py` — scoring + threshold tests with canned fixtures.
- `tests/test_reporter.py` — snapshot test on synthetic enrichment.
- `tests/test_integration.py` — opt-in network test.
- `tests/fixtures/data.sample.js` — 3-entry fixture (clear match, no match, ambiguous).
- `tests/fixtures/hf_responses/spider.json` — captured `dataset_info` response.
- `tests/fixtures/hf_responses/bird.json` — captured `dataset_info` response.
- `tests/fixtures/hf_responses/list_datasets_spider.json` — captured `list_datasets` response.
- `tests/fixtures/hf_responses/list_datasets_bird.json` — captured `list_datasets` response.
- `tests/fixtures/hf_responses/list_datasets_unknown.json` — captured for ambiguous-name case.

**Modified:**
- `pyproject.toml` — drop `reportlab`/`pypdf`, add new deps.
- `data.js` — entries gain `validation` block; `meta.sources` removed; per-entry `sources` removed; `meta.last_validated` added. Done by the tool, not by hand.
- `index.html` — `renderEntry` updated for HF link, verified badge, dead-link styling.

**Deleted:**
- `LoRA_Adapter_Dataset_Catalog.pdf`
- `more_adapters_catalog.pdf`
- `research.md`
- `build_pdf.py`

---

## Task 1: Repo cleanup — delete PDF/research artifacts

**Files:**
- Delete: `LoRA_Adapter_Dataset_Catalog.pdf`
- Delete: `more_adapters_catalog.pdf`
- Delete: `research.md`
- Delete: `build_pdf.py`

- [ ] **Step 1: Confirm no other code references these files**

Run: `grep -rn -E "research\.md|build_pdf|LoRA_Adapter_Dataset_Catalog|more_adapters_catalog" --include='*.py' --include='*.html' --include='*.js' --include='*.toml' --include='*.md' .`

Expected: matches only inside the spec/plan docs (`docs/superpowers/...`) and the files being deleted themselves. If any production file references them, stop and report.

- [ ] **Step 2: Delete the four files**

```bash
git rm LoRA_Adapter_Dataset_Catalog.pdf more_adapters_catalog.pdf research.md build_pdf.py
```

- [ ] **Step 3: Verify**

Run: `ls *.pdf *.md build_pdf.py 2>&1`
Expected: `README.md` exists; the four deleted files report `No such file or directory`.

- [ ] **Step 4: Commit**

```bash
git commit -m "chore: remove PDF source materials, data.js is now the source of truth"
```

---

## Task 2: Update pyproject.toml dependencies

**Files:**
- Modify: `pyproject.toml`

- [ ] **Step 1: Read current pyproject.toml**

Run: `cat pyproject.toml`

Note current `[project].dependencies` and `[dependency-groups].dev`.

- [ ] **Step 2: Replace dependencies**

Edit `pyproject.toml` so the relevant sections look exactly like:

```toml
[project]
name = "adapters-explore"
version = "0.1.0"
description = "Add your description here"
readme = "README.md"
requires-python = ">=3.11"
dependencies = [
    "huggingface_hub>=0.24",
    "httpx>=0.27",
    "rapidfuzz>=3.9",
    "json5>=0.9.25",
]

[dependency-groups]
dev = [
    "pytest>=8.0",
]
```

- [ ] **Step 3: Sync the lockfile**

Run: `uv sync`
Expected: resolves and installs new deps; no errors.

- [ ] **Step 4: Verify imports work**

Run: `uv run python -c "import huggingface_hub, httpx, rapidfuzz, json5; print('ok')"`
Expected: prints `ok`.

- [ ] **Step 5: Commit**

```bash
git add pyproject.toml uv.lock
git commit -m "chore: replace PDF-builder deps with validation deps"
```

---

## Task 3: Create the 3-entry fixture catalog

**Files:**
- Create: `tests/fixtures/data.sample.js`
- Create: `tests/__init__.py`

- [ ] **Step 1: Create the package marker**

Create empty file `tests/__init__.py`.

- [ ] **Step 2: Create the fixture**

Create `tests/fixtures/data.sample.js` with exact content:

```javascript
// Test fixture — 3 entries covering match / no-match / ambiguous cases.

window.CATALOG = {
  meta: {
    title: "Test Catalog",
    subtitle: "Fixture",
    updated: "2026-05-28"
  },

  domains: [
    {
      id: "test",
      title: "Test Domain",
      blurb: "Fixture entries.",
      groups: [
        {
          id: "test-group",
          title: "Test Group",
          entries: [
            {
              name: "Spider 1.0",
              target: "Relational DB · text-to-SQL",
              links: [
                { label: "GitHub", url: "https://github.com/taoyds/spider" }
              ],
              paper: { label: "arXiv:1809.08887", url: "https://arxiv.org/abs/1809.08887" },
              split: "Train/Dev/Test",
              headline: "Canonical text-to-SQL benchmark.",
              size: "10,181 questions",
              license: "CC BY-SA 4.0",
              usage: "training",
              usage_label: "LoRA & FFT",
              notes: "Clear match — should resolve to xlangai/spider on HF."
            },
            {
              name: "Definitely Nonexistent Dataset XYZQ",
              target: "Test · no match",
              links: [
                { label: "Project", url: "https://example.invalid/no-such-dataset" }
              ],
              paper: { label: "arXiv:0000.00000", url: "https://arxiv.org/abs/0000.00000" },
              split: "—",
              headline: "Should not match anything on HF.",
              size: "—",
              license: "—",
              usage: "training",
              usage_label: "LoRA",
              notes: "No-match case for testing null hf_id path."
            },
            {
              name: "MIMIC family",
              target: "Test · ambiguous",
              links: [
                { label: "Project", url: "https://physionet.org/content/mimiciv/" }
              ],
              paper: { label: "arXiv:2202.04347", url: "https://arxiv.org/abs/2202.04347" },
              split: "varies",
              headline: "Family of related datasets, no single HF entry.",
              size: "—",
              license: "PhysioNet Credentialed Health Data License",
              usage: "training",
              usage_label: "LoRA",
              notes: "Ambiguous — should produce hf_candidates but hf_id null."
            }
          ]
        }
      ]
    }
  ]
};
```

- [ ] **Step 3: Commit**

```bash
git add tests/__init__.py tests/fixtures/data.sample.js
git commit -m "test: add 3-entry catalog fixture"
```

---

## Task 4: catalog_io — failing test for parse round-trip

**Files:**
- Create: `tests/test_catalog_io.py`

- [ ] **Step 1: Write the failing test**

Create `tests/test_catalog_io.py`:

```python
"""Tests for catalog_io: parsing and writing data.js."""
from pathlib import Path

from validate import catalog_io

FIXTURE = Path(__file__).parent / "fixtures" / "data.sample.js"


def test_parse_returns_dict_with_meta_and_domains():
    catalog = catalog_io.parse(FIXTURE.read_text())
    assert catalog["meta"]["title"] == "Test Catalog"
    assert len(catalog["domains"]) == 1
    assert len(catalog["domains"][0]["groups"][0]["entries"]) == 3


def test_parse_then_emit_round_trips_logically():
    """Parsing then re-emitting then re-parsing yields the same object."""
    original_text = FIXTURE.read_text()
    catalog = catalog_io.parse(original_text)
    emitted = catalog_io.emit(catalog)
    re_parsed = catalog_io.parse(emitted)
    assert re_parsed == catalog


def test_emit_starts_with_window_catalog_assignment():
    catalog = catalog_io.parse(FIXTURE.read_text())
    emitted = catalog_io.emit(catalog)
    assert "window.CATALOG = {" in emitted
    assert emitted.rstrip().endswith("};")
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `uv run pytest tests/test_catalog_io.py -v`
Expected: FAIL with `ModuleNotFoundError: No module named 'validate'`.

- [ ] **Step 3: Commit**

```bash
git add tests/test_catalog_io.py
git commit -m "test: failing tests for catalog_io parse/emit"
```

---

## Task 5: catalog_io — minimal implementation

**Files:**
- Create: `validate.py`

- [ ] **Step 1: Write minimal implementation**

Create `validate.py`:

```python
"""validate.py — single-pass dataset validation tool for data.js.

See docs/superpowers/specs/2026-05-28-dataset-validation-design.md.
"""
from __future__ import annotations

import json
import re

import json5


# ---------- catalog_io ---------------------------------------------------

class catalog_io:
    """Parse and emit data.js.

    data.js is a JS file beginning with comments and `window.CATALOG = { ... };`.
    We strip the wrapper, parse the object body with json5 (which tolerates
    unquoted keys, trailing commas, and comments), and on emit re-wrap with a
    fresh header.
    """

    _ASSIGN_RE = re.compile(r"window\.CATALOG\s*=\s*", re.MULTILINE)

    @staticmethod
    def parse(text: str) -> dict:
        match = catalog_io._ASSIGN_RE.search(text)
        if not match:
            raise ValueError("Could not find `window.CATALOG = ` assignment in input")
        body = text[match.end():].strip()
        # Strip trailing semicolon if present.
        if body.endswith(";"):
            body = body[:-1].rstrip()
        return json5.loads(body)

    @staticmethod
    def emit(catalog: dict) -> str:
        header = (
            "// Auto-generated by validate.py. Single source of truth for the catalog.\n"
            "// Edit entries here directly; re-run validate.py to refresh validation blocks.\n\n"
        )
        body = json.dumps(catalog, indent=2, ensure_ascii=False)
        return f"{header}window.CATALOG = {body};\n"
```

- [ ] **Step 2: Run tests to verify they pass**

Run: `uv run pytest tests/test_catalog_io.py -v`
Expected: 3 passed.

- [ ] **Step 3: Commit**

```bash
git add validate.py
git commit -m "feat(validate): catalog_io parse and emit"
```

---

## Task 6: catalog_io — idempotency test

**Files:**
- Modify: `tests/test_catalog_io.py`

- [ ] **Step 1: Append failing test**

Add to `tests/test_catalog_io.py`:

```python
def test_idempotent_re_emit_on_already_enriched_catalog():
    """An entry already containing a `validation` block must not be duplicated or nested."""
    catalog = catalog_io.parse(FIXTURE.read_text())
    entry = catalog["domains"][0]["groups"][0]["entries"][0]
    entry["validation"] = {
        "verified_at": "2026-05-28",
        "hf_id": "xlangai/spider",
        "links_status": [],
    }
    emitted = catalog_io.emit(catalog)
    re_parsed = catalog_io.parse(emitted)
    re_entry = re_parsed["domains"][0]["groups"][0]["entries"][0]
    assert re_entry["validation"]["hf_id"] == "xlangai/spider"
    assert "validation" not in re_entry["validation"]  # not nested
```

- [ ] **Step 2: Run tests**

Run: `uv run pytest tests/test_catalog_io.py -v`
Expected: 4 passed (the new one passes because emit/parse already round-trips dicts).

- [ ] **Step 3: Commit**

```bash
git add tests/test_catalog_io.py
git commit -m "test: idempotency check for catalog_io"
```

---

## Task 7: hf_matcher — failing test for clear match

**Files:**
- Create: `tests/test_hf_matcher.py`
- Create: `tests/fixtures/hf_responses/list_datasets_spider.json`

- [ ] **Step 1: Create the canned HF response fixture**

Create `tests/fixtures/hf_responses/list_datasets_spider.json` with exact content:

```json
[
  {
    "id": "xlangai/spider",
    "downloads": 12453,
    "likes": 287,
    "tags": ["task_categories:text-generation", "language:en"],
    "cardData": {
      "license": "cc-by-sa-4.0",
      "paper": "https://arxiv.org/abs/1809.08887",
      "homepage": "https://yale-lily.github.io/spider"
    }
  },
  {
    "id": "random-fork/spider-fork",
    "downloads": 12,
    "likes": 0,
    "tags": [],
    "cardData": {}
  }
]
```

- [ ] **Step 2: Write the failing test**

Create `tests/test_hf_matcher.py`:

```python
"""Tests for hf_matcher: scoring and threshold logic."""
import json
from pathlib import Path

from validate import hf_matcher

FIXTURES = Path(__file__).parent / "fixtures" / "hf_responses"


def _load(name):
    return json.loads((FIXTURES / name).read_text())


def test_spider_resolves_to_xlangai_spider():
    entry = {
        "name": "Spider 1.0",
        "links": [{"label": "GitHub", "url": "https://github.com/taoyds/spider"}],
        "paper": {"label": "arXiv:1809.08887", "url": "https://arxiv.org/abs/1809.08887"},
    }
    candidates = _load("list_datasets_spider.json")
    result = hf_matcher.match(entry, candidates)
    assert result["hf_id"] == "xlangai/spider"
    assert result["score"] >= 0.85
```

- [ ] **Step 3: Run to verify failure**

Run: `uv run pytest tests/test_hf_matcher.py -v`
Expected: FAIL with `AttributeError: module 'validate' has no attribute 'hf_matcher'` or `ImportError`.

- [ ] **Step 4: Commit**

```bash
git add tests/test_hf_matcher.py tests/fixtures/hf_responses/list_datasets_spider.json
git commit -m "test: failing test for hf_matcher clear-match path"
```

---

## Task 8: hf_matcher — implementation

**Files:**
- Modify: `validate.py`

- [ ] **Step 1: Append matcher to validate.py**

Append to `validate.py`:

```python
# ---------- hf_matcher ---------------------------------------------------

import re as _re

from rapidfuzz import fuzz


_ARXIV_RE = _re.compile(r"arxiv\.org/abs/([\d.]+)", _re.IGNORECASE)
_GH_RE = _re.compile(r"github\.com/([\w.-]+/[\w.-]+)", _re.IGNORECASE)
_MATCH_THRESHOLD = 0.85


class hf_matcher:
    """Match a catalog entry to a Hugging Face dataset id."""

    @staticmethod
    def _arxiv_id(url: str | None) -> str | None:
        if not url:
            return None
        m = _ARXIV_RE.search(url)
        return m.group(1) if m else None

    @staticmethod
    def _github_repos(links: list[dict]) -> set[str]:
        repos = set()
        for link in links or []:
            m = _GH_RE.search(link.get("url", ""))
            if m:
                repos.add(m.group(1).lower().rstrip(".git"))
        return repos

    @staticmethod
    def _name_variants(name: str) -> list[str]:
        # Split on '/' and '·' to handle multi-name entries.
        parts = _re.split(r"\s*[/·]\s*", name)
        return [p.strip() for p in parts if p.strip()]

    @staticmethod
    def _signal_score(entry: dict, candidate: dict) -> tuple[float, str]:
        card = (candidate.get("cardData") or {})
        card_text = json.dumps(card).lower()

        arxiv_id = hf_matcher._arxiv_id(entry.get("paper", {}).get("url"))
        if arxiv_id and arxiv_id in card_text:
            return 1.0, f"arxiv {arxiv_id} in cardData"

        for repo in hf_matcher._github_repos(entry.get("links", [])):
            if repo in card_text:
                return 1.0, f"github {repo} in cardData"

        return 0.0, "no corroborating signal"

    @staticmethod
    def _name_similarity(entry_name: str, candidate_id: str) -> float:
        # Compare against the dataset slug (after the '/').
        slug = candidate_id.split("/")[-1]
        best = 0.0
        for variant in hf_matcher._name_variants(entry_name):
            score = fuzz.token_set_ratio(variant.lower(), slug.lower()) / 100.0
            best = max(best, score)
        return best

    @staticmethod
    def match(entry: dict, candidates: list[dict]) -> dict:
        """Return {hf_id, score, candidates} for one entry.

        candidates is a list of dicts as returned by HfApi().list_datasets(...)
        (already converted to plain dicts by the caller).
        """
        scored = []
        for c in candidates:
            name_sim = hf_matcher._name_similarity(entry["name"], c["id"])
            signal, reason = hf_matcher._signal_score(entry, c)
            combined = 0.6 * name_sim + 0.4 * signal
            scored.append({
                "id": c["id"],
                "score": round(combined, 3),
                "name_sim": round(name_sim, 3),
                "signal": signal,
                "reason": reason,
                "downloads": c.get("downloads", 0),
            })
        # Sort by combined score desc, downloads desc as tiebreaker.
        scored.sort(key=lambda s: (-s["score"], -s["downloads"]))
        top3 = scored[:3]

        if scored and scored[0]["score"] >= _MATCH_THRESHOLD and scored[0]["signal"] >= 1.0:
            return {"hf_id": scored[0]["id"], "score": scored[0]["score"], "candidates": top3}
        return {"hf_id": None, "score": scored[0]["score"] if scored else 0.0, "candidates": top3}
```

- [ ] **Step 2: Run tests**

Run: `uv run pytest tests/test_hf_matcher.py -v`
Expected: 1 passed.

- [ ] **Step 3: Commit**

```bash
git add validate.py
git commit -m "feat(validate): hf_matcher with name-sim + corroborating signal"
```

---

## Task 9: hf_matcher — no-match and ambiguous tests

**Files:**
- Modify: `tests/test_hf_matcher.py`
- Create: `tests/fixtures/hf_responses/list_datasets_unknown.json`
- Create: `tests/fixtures/hf_responses/list_datasets_bird.json`

- [ ] **Step 1: Create no-match fixture**

Create `tests/fixtures/hf_responses/list_datasets_unknown.json`:

```json
[
  {"id": "user-a/something-else", "downloads": 5, "likes": 0, "cardData": {}},
  {"id": "user-b/yet-another", "downloads": 1, "likes": 0, "cardData": {}}
]
```

- [ ] **Step 2: Create BIRD fixture**

Create `tests/fixtures/hf_responses/list_datasets_bird.json`:

```json
[
  {
    "id": "bird-bench/BIRD",
    "downloads": 8000,
    "likes": 150,
    "tags": [],
    "cardData": {
      "license": "cc-by-sa-4.0",
      "paper": "https://arxiv.org/abs/2305.03111"
    }
  },
  {
    "id": "fork/bird-clone",
    "downloads": 3,
    "likes": 0,
    "tags": [],
    "cardData": {}
  }
]
```

- [ ] **Step 3: Append two failing tests**

Append to `tests/test_hf_matcher.py`:

```python
def test_unknown_name_returns_null_hf_id():
    entry = {
        "name": "Definitely Nonexistent Dataset XYZQ",
        "links": [{"label": "Project", "url": "https://example.invalid/x"}],
        "paper": {"label": "arXiv:0000.00000", "url": "https://arxiv.org/abs/0000.00000"},
    }
    candidates = _load("list_datasets_unknown.json")
    result = hf_matcher.match(entry, candidates)
    assert result["hf_id"] is None
    assert len(result["candidates"]) == 2


def test_bird_resolves_via_arxiv_signal():
    entry = {
        "name": "BIRD-SQL",
        "links": [],
        "paper": {"label": "arXiv:2305.03111", "url": "https://arxiv.org/abs/2305.03111"},
    }
    candidates = _load("list_datasets_bird.json")
    result = hf_matcher.match(entry, candidates)
    assert result["hf_id"] == "bird-bench/BIRD"


def test_match_with_empty_candidates_returns_null():
    entry = {"name": "Anything", "links": [], "paper": {"label": "", "url": ""}}
    result = hf_matcher.match(entry, [])
    assert result["hf_id"] is None
    assert result["candidates"] == []
```

- [ ] **Step 4: Run tests**

Run: `uv run pytest tests/test_hf_matcher.py -v`
Expected: 4 passed.

- [ ] **Step 5: Commit**

```bash
git add tests/test_hf_matcher.py tests/fixtures/hf_responses/
git commit -m "test: hf_matcher no-match, arxiv-signal, empty-candidates"
```

---

## Task 10: hf_metadata — implementation (tested via integration test later)

**Files:**
- Modify: `validate.py`

This module is a thin wrapper around the HF API; it has no business logic worth unit-testing in isolation. It is exercised by the integration test in Task 16.

- [ ] **Step 1: Append hf_metadata to validate.py**

Append to `validate.py`:

```python
# ---------- hf_metadata --------------------------------------------------

from huggingface_hub import HfApi
from huggingface_hub.utils import HfHubHTTPError, RepositoryNotFoundError, GatedRepoError


class hf_metadata:
    """Fetch authoritative metadata for one HF dataset id."""

    @staticmethod
    def fetch(hf_id: str, api: HfApi | None = None) -> dict:
        """Return a dict matching the spec's hf_metadata shape, or raise on hard failure.

        Returns shape:
            {
              "downloads_30d": int|None,
              "likes": int|None,
              "license": str|None,
              "last_modified": str|None,   # ISO date
              "size_bytes": int|None,
              "tags": list[str],
              "gated": bool,
            }
        """
        api = api or HfApi()
        try:
            info = api.dataset_info(hf_id, files_metadata=True)
            gated = False
        except GatedRepoError:
            # Gated: try without files_metadata; if that also fails, return minimal record.
            try:
                info = api.dataset_info(hf_id)
                gated = True
            except HfHubHTTPError:
                return {
                    "downloads_30d": None, "likes": None, "license": None,
                    "last_modified": None, "size_bytes": None, "tags": [], "gated": True,
                }

        card = info.card_data.to_dict() if info.card_data else {}
        size_bytes = sum((s.size or 0) for s in (info.siblings or []) if hasattr(s, "size"))

        return {
            "downloads_30d": getattr(info, "downloads", None),
            "likes": getattr(info, "likes", None),
            "license": card.get("license"),
            "last_modified": info.last_modified.date().isoformat() if info.last_modified else None,
            "size_bytes": size_bytes or None,
            "tags": list(getattr(info, "tags", []) or []),
            "gated": gated,
        }
```

- [ ] **Step 2: Smoke-check it imports**

Run: `uv run python -c "from validate import hf_metadata; print(hf_metadata)"`
Expected: prints a class repr.

- [ ] **Step 3: Commit**

```bash
git add validate.py
git commit -m "feat(validate): hf_metadata fetcher (no file downloads)"
```

---

## Task 11: link_checker — failing test against a local server

**Files:**
- Create: `tests/test_link_checker.py`

We test against a `pytest-httpserver`-style fixture using a local `httpx.MockTransport` so no real network is hit.

- [ ] **Step 1: Write the failing test**

Create `tests/test_link_checker.py`:

```python
"""Tests for link_checker using httpx MockTransport (no real network)."""
import asyncio

import httpx
import pytest

from validate import link_checker


def _mock_transport(responses: dict[str, httpx.Response]):
    def handler(request: httpx.Request) -> httpx.Response:
        key = f"{request.method} {request.url}"
        if key in responses:
            return responses[key]
        # Default: 404
        return httpx.Response(404)
    return httpx.MockTransport(handler)


def test_check_urls_returns_status_per_url():
    transport = _mock_transport({
        "HEAD https://ok.example/": httpx.Response(200),
        "HEAD https://gone.example/": httpx.Response(404),
    })
    urls = ["https://ok.example/", "https://gone.example/"]
    results = asyncio.run(link_checker.check_urls(urls, transport=transport))
    by_url = {r["url"]: r for r in results}
    assert by_url["https://ok.example/"]["status"] == 200
    assert by_url["https://gone.example/"]["status"] == 404


def test_head_rejected_falls_back_to_range_get():
    transport = _mock_transport({
        "HEAD https://no-head.example/": httpx.Response(405),
        "GET https://no-head.example/": httpx.Response(200),
    })
    results = asyncio.run(link_checker.check_urls(["https://no-head.example/"], transport=transport))
    assert results[0]["status"] == 200
```

- [ ] **Step 2: Run to verify failure**

Run: `uv run pytest tests/test_link_checker.py -v`
Expected: FAIL with `ImportError`.

- [ ] **Step 3: Commit**

```bash
git add tests/test_link_checker.py
git commit -m "test: failing tests for link_checker"
```

---

## Task 12: link_checker — implementation

**Files:**
- Modify: `validate.py`

- [ ] **Step 1: Append link_checker to validate.py**

Append to `validate.py`:

```python
# ---------- link_checker -------------------------------------------------

import asyncio as _asyncio

import httpx


_TIMEOUT_S = 5.0
_CONCURRENCY = 10
_MAX_REDIRECTS = 5


class link_checker:
    """Async HEAD probes for catalog URLs. No body downloads."""

    @staticmethod
    async def _check_one(client: httpx.AsyncClient, url: str) -> dict:
        try:
            resp = await client.head(url, follow_redirects=True, timeout=_TIMEOUT_S)
            if resp.status_code in (405, 403, 501):
                # HEAD rejected; try a tiny GET.
                resp = await client.get(
                    url,
                    headers={"Range": "bytes=0-0"},
                    follow_redirects=True,
                    timeout=_TIMEOUT_S,
                )
            return {
                "url": url,
                "status": resp.status_code,
                "final_url": str(resp.url) if str(resp.url) != url else url,
            }
        except httpx.TimeoutException:
            return {"url": url, "status": "timeout", "final_url": url}
        except httpx.ConnectError as e:
            kind = "tls_error" if "SSL" in str(e) or "TLS" in str(e) else "dns_error"
            return {"url": url, "status": kind, "final_url": url}
        except httpx.HTTPError:
            return {"url": url, "status": "error", "final_url": url}

    @staticmethod
    async def check_urls(urls: list[str], transport: httpx.BaseTransport | None = None) -> list[dict]:
        sem = _asyncio.Semaphore(_CONCURRENCY)
        client_kwargs = {"max_redirects": _MAX_REDIRECTS}
        if transport is not None:
            client_kwargs["transport"] = transport

        async def _bounded(client, url):
            async with sem:
                return await link_checker._check_one(client, url)

        async with httpx.AsyncClient(**client_kwargs) as client:
            return await _asyncio.gather(*[_bounded(client, u) for u in urls])
```

- [ ] **Step 2: Run tests**

Run: `uv run pytest tests/test_link_checker.py -v`
Expected: 2 passed.

- [ ] **Step 3: Commit**

```bash
git add validate.py
git commit -m "feat(validate): async link_checker with HEAD/range-GET fallback"
```

---

## Task 13: reporter — failing snapshot test

**Files:**
- Create: `tests/test_reporter.py`

- [ ] **Step 1: Write the failing test**

Create `tests/test_reporter.py`:

```python
"""Tests for reporter: validation_report.json shape."""
import json

from validate import reporter


def test_build_report_groups_by_status():
    enriched = [
        {
            "domain": "test", "group": "test-group", "name": "Spider 1.0",
            "validation": {
                "verified_at": "2026-05-28",
                "hf_id": "xlangai/spider",
                "links_status": [{"url": "https://ok", "status": 200, "final_url": "https://ok"}],
                "metadata_diffs": [],
            },
        },
        {
            "domain": "test", "group": "test-group", "name": "Unknown",
            "validation": {
                "verified_at": "2026-05-28",
                "hf_id": None,
                "hf_candidates": [{"id": "x/y", "score": 0.4, "reason": "weak"}],
                "links_status": [{"url": "https://gone", "status": 404, "final_url": "https://gone"}],
            },
        },
    ]
    report = reporter.build_report(enriched, run_date="2026-05-28")
    assert report["summary"]["matched"] == 1
    assert report["summary"]["unmatched"] == 1
    assert report["summary"]["dead_links"] == 1
    # Deterministic ordering
    assert [e["name"] for e in report["entries"]] == ["Spider 1.0", "Unknown"]
    # Round-trip JSON-serializable
    json.dumps(report)
```

- [ ] **Step 2: Run to verify failure**

Run: `uv run pytest tests/test_reporter.py -v`
Expected: FAIL with `ImportError`.

- [ ] **Step 3: Commit**

```bash
git add tests/test_reporter.py
git commit -m "test: failing test for reporter.build_report"
```

---

## Task 14: reporter — implementation

**Files:**
- Modify: `validate.py`

- [ ] **Step 1: Append reporter to validate.py**

Append to `validate.py`:

```python
# ---------- reporter -----------------------------------------------------

class reporter:
    """Build the validation_report.json structure."""

    @staticmethod
    def _is_dead(status) -> bool:
        if isinstance(status, int):
            return status >= 400
        return status in {"timeout", "tls_error", "dns_error", "error"}

    @staticmethod
    def build_report(enriched: list[dict], run_date: str) -> dict:
        # Sort deterministically.
        enriched_sorted = sorted(
            enriched,
            key=lambda e: (e.get("domain", ""), e.get("group", ""), e.get("name", "")),
        )
        matched = unmatched = errored = dead_links = diffs = 0
        for e in enriched_sorted:
            v = e.get("validation", {})
            hf = v.get("hf_id")
            if hf == "ERROR":
                errored += 1
            elif hf:
                matched += 1
            else:
                unmatched += 1
            for ls in v.get("links_status", []):
                if reporter._is_dead(ls.get("status")):
                    dead_links += 1
            diffs += len(v.get("metadata_diffs", []))

        return {
            "run_date": run_date,
            "summary": {
                "total": len(enriched_sorted),
                "matched": matched,
                "unmatched": unmatched,
                "errored": errored,
                "dead_links": dead_links,
                "metadata_diffs": diffs,
            },
            "entries": enriched_sorted,
        }
```

- [ ] **Step 2: Run tests**

Run: `uv run pytest tests/test_reporter.py -v`
Expected: 1 passed.

- [ ] **Step 3: Commit**

```bash
git add validate.py
git commit -m "feat(validate): reporter.build_report"
```

---

## Task 15: Pipeline — orchestrator + CLI entry point

**Files:**
- Modify: `validate.py`
- Create: `tests/test_pipeline.py`

- [ ] **Step 1: Write a failing pipeline test using injected matcher and link checker**

Create `tests/test_pipeline.py`:

```python
"""Tests for the top-level run() orchestration with injected fakes."""
import asyncio
import json
from pathlib import Path

from validate import run, catalog_io

FIXTURE = Path(__file__).parent / "fixtures" / "data.sample.js"


class _FakeApi:
    def list_datasets(self, search, limit):
        # Return a minimal candidate that matches Spider only.
        if "Spider" in (search or ""):
            class _C:
                id = "xlangai/spider"
                downloads = 100
                likes = 10
                tags = []
                cardData = {"license": "cc-by-sa-4.0", "paper": "https://arxiv.org/abs/1809.08887"}
                def __iter__(self_inner): return iter([])
            # list_datasets returns an iterable of objects with attributes; tests expect dicts.
            # To stay simple, we adapt: caller is expected to convert.
            return [_C()]
        return []

    def dataset_info(self, hf_id, files_metadata=False):
        class _Info:
            downloads = 12453
            likes = 287
            last_modified = None
            siblings = []
            tags = ["text-to-sql"]
            class _Card:
                @staticmethod
                def to_dict(): return {"license": "cc-by-sa-4.0"}
            card_data = _Card()
        return _Info()


async def _fake_check_urls(urls, transport=None):
    return [{"url": u, "status": 200, "final_url": u} for u in urls]


def test_run_enriches_catalog_and_writes_report(tmp_path, monkeypatch):
    data_js = tmp_path / "data.js"
    data_js.write_text(FIXTURE.read_text())

    # Patch HF API and link checker.
    import validate
    monkeypatch.setattr(validate, "HfApi", lambda: _FakeApi())
    monkeypatch.setattr(validate.link_checker, "check_urls", staticmethod(_fake_check_urls))

    report_path = tmp_path / "validation_report.json"
    run(data_js_path=data_js, report_path=report_path, run_date="2026-05-28")

    # data.js was rewritten with validation blocks
    enriched_text = data_js.read_text()
    enriched = catalog_io.parse(enriched_text)
    entries = enriched["domains"][0]["groups"][0]["entries"]
    assert all("validation" in e for e in entries)
    assert entries[0]["validation"]["verified_at"] == "2026-05-28"
    assert entries[0]["validation"]["hf_id"] == "xlangai/spider"
    assert entries[1]["validation"]["hf_id"] is None  # no-match case

    # backup file exists
    assert (tmp_path / "data.js.bak").exists()

    # report file exists and has the expected summary
    report = json.loads(report_path.read_text())
    assert report["summary"]["total"] == 3
    assert report["summary"]["matched"] >= 1

    # meta.last_validated set, meta.sources removed, per-entry sources removed
    assert enriched["meta"]["last_validated"] == "2026-05-28"
    assert "sources" not in enriched["meta"]
    for e in entries:
        assert "sources" not in e
```

- [ ] **Step 2: Run to verify failure**

Run: `uv run pytest tests/test_pipeline.py -v`
Expected: FAIL with `ImportError: cannot import name 'run' from 'validate'`.

- [ ] **Step 3: Append the orchestrator + CLI to validate.py**

Append to `validate.py`:

```python
# ---------- orchestrator + CLI ------------------------------------------

import argparse
import dataclasses
import sys
from datetime import date
from pathlib import Path


def _candidate_to_dict(c) -> dict:
    """HfApi().list_datasets(...) yields DatasetInfo objects; convert to plain dicts."""
    if isinstance(c, dict):
        return c
    card = getattr(c, "cardData", None) or {}
    if hasattr(card, "to_dict"):
        card = card.to_dict()
    return {
        "id": getattr(c, "id", ""),
        "downloads": getattr(c, "downloads", 0) or 0,
        "likes": getattr(c, "likes", 0) or 0,
        "tags": list(getattr(c, "tags", []) or []),
        "cardData": card,
    }


def _diff_metadata(entry: dict, hf_meta: dict) -> list[dict]:
    diffs = []
    catalog_license = (entry.get("license") or "").lower()
    hf_license = (hf_meta.get("license") or "").lower()
    if hf_license and hf_license not in catalog_license:
        diffs.append({"field": "license", "catalog": entry.get("license"), "hf": hf_meta.get("license")})
    return diffs


def _self_test_round_trip(text: str) -> None:
    """Abort if parser cannot round-trip the catalog."""
    parsed = catalog_io.parse(text)
    re_emitted = catalog_io.emit(parsed)
    re_parsed = catalog_io.parse(re_emitted)
    if parsed != re_parsed:
        raise SystemExit("validate.py: catalog round-trip self-test failed; aborting before mutation.")


def _process_entry(entry: dict, api, run_date: str) -> dict:
    name = entry.get("name", "")

    # 1. HF search + match
    try:
        raw = list(api.list_datasets(search=name, limit=10))
        candidates = [_candidate_to_dict(c) for c in raw]
        match = hf_matcher.match(entry, candidates)
    except Exception as e:  # rate limit, network, etc.
        entry["validation"] = {
            "verified_at": run_date, "hf_id": "ERROR", "error": type(e).__name__,
            "links_status": [],
        }
        return entry

    validation = {"verified_at": run_date}

    if match["hf_id"]:
        validation["hf_id"] = match["hf_id"]
        validation["hf_url"] = f"https://huggingface.co/datasets/{match['hf_id']}"
        try:
            hf_meta = hf_metadata.fetch(match["hf_id"], api=api)
        except Exception as e:
            validation["hf_id"] = "ERROR"
            validation["error"] = f"metadata: {type(e).__name__}"
            validation["links_status"] = []
            entry["validation"] = validation
            return entry
        validation["hf_metadata"] = hf_meta
        validation["metadata_diffs"] = _diff_metadata(entry, hf_meta)
    else:
        validation["hf_id"] = None
        validation["hf_candidates"] = match["candidates"]

    # 2. Link checks (sync wrapper around async)
    urls = [l["url"] for l in entry.get("links", []) if l.get("url")]
    if entry.get("paper", {}).get("url"):
        urls.append(entry["paper"]["url"])
    validation["links_status"] = _asyncio.run(link_checker.check_urls(urls)) if urls else []

    entry["validation"] = validation
    return entry


def run(data_js_path: Path, report_path: Path | None = None, run_date: str | None = None) -> None:
    run_date = run_date or date.today().isoformat()
    data_js_path = Path(data_js_path)
    report_path = Path(report_path) if report_path else data_js_path.parent / "validation_report.json"

    original_text = data_js_path.read_text()
    _self_test_round_trip(original_text)

    catalog = catalog_io.parse(original_text)
    api = HfApi()

    enriched_flat = []
    catalog["meta"].pop("sources", None)
    catalog["meta"]["last_validated"] = run_date

    for domain in catalog["domains"]:
        for group in domain["groups"]:
            for entry in group["entries"]:
                entry.pop("sources", None)
                _process_entry(entry, api, run_date)
                enriched_flat.append({
                    "domain": domain["id"], "group": group["id"],
                    "name": entry["name"], "validation": entry["validation"],
                })

    # Backup, then atomic write.
    backup = data_js_path.with_suffix(data_js_path.suffix + ".bak")
    backup.write_text(original_text)
    tmp = data_js_path.with_suffix(data_js_path.suffix + ".tmp")
    tmp.write_text(catalog_io.emit(catalog))
    tmp.replace(data_js_path)

    report = reporter.build_report(enriched_flat, run_date=run_date)
    report_path.write_text(json.dumps(report, indent=2, ensure_ascii=False))

    s = report["summary"]
    print(
        f"validate.py: {s['total']} entries · matched={s['matched']} "
        f"unmatched={s['unmatched']} errored={s['errored']} "
        f"dead_links={s['dead_links']} diffs={s['metadata_diffs']}"
    )


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Validate data.js against HF Hub and link liveness.")
    parser.add_argument("--data-js", default="data.js", help="Path to data.js")
    parser.add_argument("--report", default="validation_report.json", help="Output report path")
    args = parser.parse_args(argv)
    run(Path(args.data_js), Path(args.report))
    return 0


if __name__ == "__main__":
    sys.exit(main())
```

- [ ] **Step 4: Run pipeline test**

Run: `uv run pytest tests/test_pipeline.py -v`
Expected: 1 passed.

- [ ] **Step 5: Run the full test suite**

Run: `uv run pytest -v`
Expected: 12 passed (3 catalog_io + 1 idempotency + 4 hf_matcher + 2 link_checker + 1 reporter + 1 pipeline).

- [ ] **Step 6: Commit**

```bash
git add validate.py tests/test_pipeline.py
git commit -m "feat(validate): orchestrator, CLI, atomic write with .bak"
```

---

## Task 16: Optional integration test (network, opt-in)

**Files:**
- Create: `tests/test_integration.py`

- [ ] **Step 1: Write the test**

Create `tests/test_integration.py`:

```python
"""Network integration test. Skipped by default. Run with:

    uv run pytest -m network -v
"""
from pathlib import Path

import pytest

from validate import run, catalog_io

FIXTURE = Path(__file__).parent / "fixtures" / "data.sample.js"


@pytest.mark.network
def test_full_pipeline_against_real_hf(tmp_path):
    data_js = tmp_path / "data.js"
    data_js.write_text(FIXTURE.read_text())
    run(data_js, tmp_path / "validation_report.json", run_date="2026-05-28")
    enriched = catalog_io.parse(data_js.read_text())
    entries = enriched["domains"][0]["groups"][0]["entries"]
    spider = next(e for e in entries if e["name"] == "Spider 1.0")
    assert "verified_at" in spider["validation"]
    # hf_id may be a str (matched), None (no match), or "ERROR" (API failure) — all acceptable shapes.
```

- [ ] **Step 2: Register the marker**

Add to `pyproject.toml` (append, do not duplicate):

```toml
[tool.pytest.ini_options]
markers = [
    "network: tests that hit the real Hugging Face API (opt-in)",
]
```

- [ ] **Step 3: Confirm default run still skips it**

Run: `uv run pytest -v`
Expected: 12 passed, no network test executed.

- [ ] **Step 4: Commit**

```bash
git add tests/test_integration.py pyproject.toml
git commit -m "test: opt-in network integration test for full pipeline"
```

---

## Task 17: Run validate.py against the real data.js

**Files:**
- Modify: `data.js` (auto, by the tool)
- Create: `validation_report.json` (auto)
- Create: `data.js.bak` (auto)

- [ ] **Step 1: Run the tool**

Run: `uv run python validate.py`
Expected: prints `validate.py: 74 entries · matched=N unmatched=M errored=K dead_links=D diffs=X`. No traceback.

- [ ] **Step 2: Sanity-check the enriched catalog**

Run: `uv run python -c "from validate import catalog_io; c=catalog_io.parse(open('data.js').read()); e=c['domains'][0]['groups'][0]['entries'][0]; print(e['name'], '->', e['validation'].get('hf_id'))"`
Expected: prints the first entry's name and either an `hf_id` string or `None` (not a traceback).

- [ ] **Step 3: Inspect the report summary**

Run: `uv run python -c "import json; r=json.load(open('validation_report.json')); print(r['summary'])"`
Expected: shows total=74, plus the four counters.

- [ ] **Step 4: Verify backup exists**

Run: `ls -la data.js.bak`
Expected: file exists, size comparable to the pre-run `data.js`.

- [ ] **Step 5: Add the report to .gitignore but commit data.js**

Append to `.gitignore` (create if missing):

```
data.js.bak
data.js.tmp
validation_report.json
```

- [ ] **Step 6: Commit**

```bash
git add data.js .gitignore
git commit -m "chore: run validate.py against full catalog (74 entries enriched)"
```

---

## Task 18: HTML rendering — add HF link, verified badge, dead-link styling

**Files:**
- Modify: `index.html` (renderEntry function around line 414, and CSS)

- [ ] **Step 1: Update CSS**

In `index.html`, find the existing CSS block (search for `.links-row { display: inline-flex`). Immediately after that rule, add:

```css
.link-chip.dead { text-decoration: line-through; opacity: 0.55; }
.link-chip.dead::after { content: " ⚠"; }
.link-chip.hf { background: #fff7d6; }
.badge.verified { background: #e6f4ea; color: #1b6b2c; font-size: 0.78em; }
```

- [ ] **Step 2: Update renderEntry**

In `index.html`, replace the existing `renderEntry` function (currently at ~line 414) with this version. Open the file, locate the function starting `function renderEntry(entry) {` and ending at its closing `}`, and replace it entirely with:

```javascript
    function renderEntry(entry) {
      const usageClass = entry.usage === 'training' ? 'usage-training' : 'usage-eval';
      const v = entry.validation || {};
      const linkStatus = {};
      (v.links_status || []).forEach(ls => { linkStatus[ls.url] = ls.status; });
      const isDead = (status) => (typeof status === 'number' && status >= 400) ||
                                 (typeof status === 'string' && status !== 200);

      const links = (entry.links || []).map(l => {
        const dead = isDead(linkStatus[l.url]);
        return `<a class="link-chip${dead ? ' dead' : ''}" href="${l.url}" target="_blank" rel="noopener">${l.label} ↗</a>`;
      }).join('');

      const paper = entry.paper
        ? (() => {
            const dead = isDead(linkStatus[entry.paper.url]);
            return `<a class="link-chip${dead ? ' dead' : ''}" href="${entry.paper.url}" target="_blank" rel="noopener">📄 ${entry.paper.label} ↗</a>`;
          })()
        : '';

      const hfLink = (v.hf_id && v.hf_id !== 'ERROR' && v.hf_url)
        ? `<a class="link-chip hf" href="${v.hf_url}" target="_blank" rel="noopener">🤗 HF ↗</a>`
        : '';

      const verifiedBadge = v.verified_at
        ? `<span class="badge verified" title="Validated ${v.verified_at}">✓ ${v.verified_at}</span>`
        : '';

      const haystack = [
        entry.name, entry.target, entry.headline, entry.size,
        entry.license, entry.usage_label, entry.notes,
        ...(entry.links || []).map(l => l.label + ' ' + l.url)
      ].join('  ').toLowerCase();

      return `
        <article class="entry"
                 data-name="${escapeAttr(entry.name)}"
                 data-usage="${entry.usage}"
                 data-haystack="${escapeAttr(haystack)}">
          <div class="entry-head">
            <span class="entry-name">${escapeHtml(entry.name)}</span>
            <span class="entry-target">${escapeHtml(entry.target)}</span>
            <span class="badges">
              <span class="badge ${usageClass}">${escapeHtml(entry.usage_label)}</span>
              ${verifiedBadge}
            </span>
          </div>
          <dl class="entry-grid">
            <dt>Links</dt><dd class="links-row">${links} ${hfLink} ${paper}</dd>
            <dt>Split</dt><dd>${escapeHtml(entry.split || '—')}</dd>
            <dt>Headline</dt><dd>${escapeHtml(entry.headline || '—')}</dd>
            <dt>Size</dt><dd><span class="dim">${escapeHtml(entry.size || '—')}</span></dd>
            <dt>License</dt><dd><span class="dim">${escapeHtml(entry.license || '—')}</span></dd>
          </dl>
          ${entry.notes ? `<div class="notes">${escapeHtml(entry.notes)}</div>` : ''}
        </article>`;
    }
```

- [ ] **Step 3: Remove the now-orphan source-pill rendering**

Search `index.html` for the line `<span class="pill"><strong>Primary</strong> · verified links and headlines</span>` and any other `meta.sources`-dependent rendering (e.g. the legend block referencing sources). Delete those lines if present — `meta.sources` no longer exists. If the file references `C.meta.sources` anywhere outside the function we just rewrote, remove or guard those usages too.

Run: `grep -n "meta\.sources\|C\.meta\.sources" index.html`
Expected: no matches after this step.

- [ ] **Step 4: Open the page in a browser to verify**

Run: `open index.html` (macOS).
Visually confirm:
- Entries render without errors (open browser devtools, check Console: zero errors).
- Spider 1.0 (or whichever first match has `hf_id`) shows a yellow 🤗 HF chip.
- A green `✓ 2026-05-28` badge appears next to the usage badge on each entry.
- If any link came back dead, it renders with strikethrough and a ⚠ marker.
- The old r1/r2 source pills are gone.

- [ ] **Step 5: Commit**

```bash
git add index.html
git commit -m "feat(html): render HF link, verified badge, dead-link styling"
```

---

## Task 19: README touch-up

**Files:**
- Modify: `README.md`

- [ ] **Step 1: Read current README**

Run: `cat README.md`

- [ ] **Step 2: Replace any references to the deleted PDFs/research.md, and document `validate.py`**

Edit `README.md` so it includes a section like:

```markdown
## Validating the catalog

The catalog (`data.js`) is enriched and verified by `validate.py`, which:

- searches Hugging Face Hub for each entry and stores a verified `hf_id` when confidence is high;
- HEAD-checks every link;
- diffs the catalog's stated metadata against the HF dataset card.

It does not download dataset contents.

```bash
uv run python validate.py
```

Outputs:
- `data.js` — enriched in place (each entry gets a `validation` block).
- `data.js.bak` — backup of the previous version.
- `validation_report.json` — summary + per-entry details.
```

Remove any other content mentioning `research.md`, `more_adapters_catalog.pdf`, `LoRA_Adapter_Dataset_Catalog.pdf`, or `build_pdf.py`.

- [ ] **Step 3: Commit**

```bash
git add README.md
git commit -m "docs: README covers validate.py workflow, remove PDF references"
```

---

## Done

Final verification:

- [ ] **Step 1: Run the full test suite**

Run: `uv run pytest -v`
Expected: 12 passed.

- [ ] **Step 2: Confirm validate.py is idempotent**

Run: `uv run python validate.py` then again immediately: `uv run python validate.py`.
Expected: both runs print a summary line; second run's `data.js` parses cleanly and entries still have exactly one `validation` block (no nesting). Verify with:

```bash
uv run python -c "from validate import catalog_io; c=catalog_io.parse(open('data.js').read()); e=c['domains'][0]['groups'][0]['entries'][0]; assert 'validation' not in e['validation'], 'nested!'; print('idempotent ok')"
```

Expected: `idempotent ok`.

- [ ] **Step 3: Final commit if anything moved**

If any files changed during verification, commit them. Otherwise nothing to do — implementation complete.
