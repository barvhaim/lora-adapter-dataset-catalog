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
