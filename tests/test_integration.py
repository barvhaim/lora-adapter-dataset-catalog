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
