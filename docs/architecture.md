# Architecture

BallotGuide is a small API-first web app with a dependency-free Node runtime and static frontend.

## Request flow

```text
Browser UI
  |-- app shell, service worker, manifest
  |-- /api/knowledge ---------------> server TTL cache -> local knowledge snapshot
  |-- /api/assistant ---------------> validation -> retrieval -> Gemini optional -> local fallback
  |-- /api/civic/* -----------------> validation -> Google Civic optional -> demo fallback
  |-- /api/research-sheet ----------> Google Sheets optional -> demo fallback
  |-- /api/google/drive-research ---> Google Drive optional -> config/demo fallback
```

## Module boundaries

| Module                          | Responsibility                                                                           |
| ------------------------------- | ---------------------------------------------------------------------------------------- |
| `src/server.js`                 | HTTP routing, static serving, API handlers, ETags, cache headers.                        |
| `src/core/assistant.js`         | Stage retrieval, persona formatting, guardrails, Gemini prompt creation, local fallback. |
| `src/data/electionKnowledge.js` | Jurisdictions, sources, timeline cards, glossary, prompts.                               |
| `src/data/openapi.js`           | JSON OpenAPI spec served by `/api/openapi`.                                              |
| `src/services/gemini.js`        | Optional Gemini API call and response normalization.                                     |
| `src/services/civic.js`         | Optional Google Civic calls and demo-mode fallback.                                      |
| `src/services/calendar.js`      | Google Calendar template links.                                                          |
| `src/services/googleSheets.js`  | Optional Sheets API read path.                                                           |
| `src/services/googleDrive.js`   | Optional Drive API folder/file metadata read path.                                       |
| `src/services/maps.js`          | Safe Google Maps search URL enrichment.                                                  |
| `src/utils/security.js`         | Security headers, CORS, JSON responses.                                                  |
| `src/utils/validation.js`       | Input validation and HTML escaping.                                                      |
| `src/utils/cache.js`            | TTL cache and stats.                                                                     |
| `src/utils/observability.js`    | Structured logs, route timings, public runtime config.                                   |

## Design principles

- Safe demo first: app works without external credentials.
- Official-source-first: timeline cards cite source metadata.
- Nonpartisan by design: refusal logic is deterministic and enforced before model calls.
- No-build frontend: simple static files, easy inspection, low evaluator friction.
- Progressive enhancement: Google APIs, analytics, and PWA features improve experience without breaking fallback mode.

## Data model

The core data shape is intentionally simple:

```text
jurisdiction -> timeline stage -> localized jurisdiction note -> source ids
```

This makes it straightforward to add a new jurisdiction by adding official sources and per-stage notes without changing the assistant logic.
