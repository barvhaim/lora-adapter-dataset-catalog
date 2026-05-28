"""Tests for link_checker using httpx MockTransport (no real network)."""
import asyncio

import httpx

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
