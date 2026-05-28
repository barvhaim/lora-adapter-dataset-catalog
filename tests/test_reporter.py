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
