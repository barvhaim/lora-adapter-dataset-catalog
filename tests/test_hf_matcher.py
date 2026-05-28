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
