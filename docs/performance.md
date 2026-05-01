# Performance Guide

BallotGuide is optimized for fast local fallback responses and reliable repeat loads.

## Implemented optimizations

- No client framework or build dependency required for runtime.
- Static files served with ETags.
- Cache-Control on static assets and cacheable API responses.
- Service worker app-shell caching.
- Stale-while-revalidate behavior for `/api/knowledge`.
- Server-side TTL cache for knowledge and optional external API responses.
- Lightweight keyword retrieval over compact source cards.
- Optional external API calls only when configured.

## Expected local performance

Run:

```bash
npm run test:load
```

Targets in local fallback mode:

| Endpoint              | Target                          |
| --------------------- | ------------------------------- |
| `GET /api/knowledge`  | p95 under 250 ms                |
| `POST /api/assistant` | p95 under 250 ms without Gemini |

Gemini and Civic live calls are network-bound, so production monitoring should track those separately.

## Production tuning

- Put Node behind HTTPS and a reverse proxy/CDN.
- Use gzip or Brotli compression at the proxy/CDN layer.
- Use a shared cache such as Redis if deploying multiple Node instances.
- Keep `ALLOWED_ORIGIN` strict in production.
- Monitor `/api/metrics` and upstream Google API error rates.
- Rebuild the service worker cache name when making incompatible asset changes.

## Core Web Vitals checklist

- Keep render-blocking assets small.
- Avoid layout shifts when cards load.
- Keep buttons and controls large enough for touch.
- Defer optional analytics until config is loaded.
- Do not load maps scripts by default; use links unless the user requests map visualization.
