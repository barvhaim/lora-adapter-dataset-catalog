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
