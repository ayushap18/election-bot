# Google Cloud Production Blueprint

This blueprint explains the final-attempt Google architecture. The default app still runs locally with no keys, but each service has a clear production path and demo-safe fallback.

## Service Map

| Google service        | Project use                                    | Runtime behavior without credentials | Security posture                                                         |
| --------------------- | ---------------------------------------------- | ------------------------------------ | ------------------------------------------------------------------------ |
| Gemini API            | Source-grounded answer enhancement             | Deterministic local answer           | Server-side key only                                                     |
| Vertex AI / Google AI | Managed model upgrade path                     | Documented only                      | Workload identity recommended                                            |
| Civic Information API | Supported US election and voter-info lookup    | Demo guidance                        | Address validation and server-side key                                   |
| Calendar              | Reminder templates                             | Always available                     | No OAuth write access                                                    |
| Sheets                | Research/config/translation source             | Demo guidance                        | Server-side read key                                                     |
| Drive                 | Research evidence folder                       | Demo guidance or static folder link  | Metadata only, no writes                                                 |
| Analytics 4           | Page/API timing events                         | Disabled                             | No raw questions, addresses, or political preferences                    |
| Maps                  | Polling-location wayfinding links              | No-key search links                  | Optional referrer-restricted browser key                                 |
| Firebase Hosting      | Static PWA hosting                             | Local server remains primary         | Hosting headers configured                                               |
| Firestore             | Optional consented preferences/audit snapshots | Disabled                             | Rules block vote choice, political preference, and street address fields |
| BigQuery              | Aggregate reliability metrics                  | Demo insert preview                  | Admin-token guard; sanitized schema                                      |
| Cloud Functions       | HTTP adapter / scheduled admin jobs            | Demo deployment spec                 | Same validation and headers as local server                              |
| Cloud Run             | Containerized API deployment                   | Docker works locally                 | Cloud Build config provided                                              |
| Cloud Logging         | Structured runtime logs                        | JSON stdout locally                  | Logs redact messages, keys, tokens, and secrets                          |

## BigQuery privacy contract

Only aggregate product events are eligible for export. The sanitizer in `src/services/googleCloud.js` drops everything except low-cardinality fields: timestamp, event name, jurisdiction ID, persona, mode, duration, status code, cache hit, and app version.

The live export route, `POST /api/google/bigquery/export`, requires `ADMIN_EXPORT_TOKEN` whenever BigQuery credentials are present. This prevents unauthenticated users from consuming quota or inserting arbitrary rows.

## Firebase and Firestore contract

`firebase.json`, `firestore.rules`, and `firestore.indexes.json` are included for a Google-native path. Firestore rules explicitly reject `politicalPreference`, `voteChoice`, and `streetAddress` fields in user preference documents.

## Cloud Functions and Cloud Run

- `functions/index.js` exposes the app as a Gen 2 Cloud Function named `ballotguideHttp`.
- `Dockerfile` and `cloudbuild.yaml` provide a Cloud Run path for autoscaling the API.
- Both deployment paths reuse the same source of truth: server-side keys, validation, CSP/security headers, rate limiting, cache headers, and deterministic demo fallbacks.

## Final-attempt readiness checks

Run:

```bash
npm run lint
npm test
npm run test:full
npm run test:node
npm run test:load
npm run audit:final
npm run smoke
```

The multi-agent audit writes `docs/final-multi-agent-audit.json` and fails below 98% local readiness.
