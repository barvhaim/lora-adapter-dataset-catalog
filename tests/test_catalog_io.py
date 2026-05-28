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


def test_gaps_top_level_key_round_trips():
    """The orchestrator does not iterate `gaps`, so it must pass through unchanged."""
    catalog = catalog_io.parse(FIXTURE.read_text())
    assert "gaps" in catalog
    assert catalog["gaps"][0]["area"] == "Test gap"
    re_parsed = catalog_io.parse(catalog_io.emit(catalog))
    assert re_parsed["gaps"] == catalog["gaps"]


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
