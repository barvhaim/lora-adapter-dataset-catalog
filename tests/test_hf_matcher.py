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
