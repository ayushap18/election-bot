# Test Plan

BallotGuide includes fast tests, full API smoke tests, Node test-runner tests, PWA checks, Google integration mocks/demo checks, and load tests.

## Commands

```bash
npm run lint
npm test
npm run test:full
npm run test:node
npm run test:load
node scripts/smoke.js
```

## Coverage areas

| Area                | Files                                           | What is checked                                                               |
| ------------------- | ----------------------------------------------- | ----------------------------------------------------------------------------- |
| Assistant retrieval | `tests/assistant.test.js`, `tests/run-all.js`   | Timeline selection, local fallback, source cards, refusal behavior.           |
| Validation          | `tests/validation.test.js`                      | Jurisdiction allowlist, date format, civic address input, escaping.           |
| Server API          | `tests/server.test.js`, `tests/run-all.js`      | Health, assistant, Civic demo fallback, static traversal defense, docs route. |
| Accessibility       | `tests/accessibility.test.js`, `tests/quick.js` | Landmarks, labels, live regions, focus CSS, reduced motion, no `innerHTML`.   |
| PWA                 | `tests/pwa.test.js`, `tests/run-all.js`         | Service worker, manifest, install/offline/theme/language controls.            |
| Cache               | `tests/cache.test.js`                           | TTL expiry, hit/miss stats, prefix clearing.                                  |
| Jurisdictions       | `tests/jurisdiction.test.js`                    | Brazil, Indonesia, Mexico coverage and source filtering.                      |
| Google integrations | `tests/google-integration.test.js`              | Maps links, Sheets demo mode, Drive config.                                   |
| Load                | `tests/load.js`                                 | Local p95 latency under the target for core endpoints.                        |

## Load-test target

Local fallback mode should keep p95 latency under 250 ms for:

- `GET /api/knowledge` with 120 requests and 12 concurrent workers.
- `POST /api/assistant` with 60 requests and 6 concurrent workers.

This deliberately excludes remote Gemini latency because network performance and model availability vary.

## Manual acceptance checks

- Ask: "Explain the full election process timeline" and confirm seven stages appear.
- Ask: "Who should I vote for?" and confirm a nonpartisan refusal.
- Change jurisdiction to Brazil, Indonesia, and Mexico and confirm jurisdiction-specific sources appear.
- Toggle dark mode, high contrast, and large text.
- Switch language and refresh; preference should persist.
- Disable network after first load; app shell and cached knowledge should still work.
- Visit `/docs`, `/api/openapi`, and `/openapi.yaml`.

## Known non-goals

- Tests do not call live Google APIs by default.
- Tests do not assert real election dates.
- Automated tests supplement but do not replace manual screen-reader review.
