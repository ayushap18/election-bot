# BigQuery Aggregate Metrics Export

BallotGuide uses BigQuery only for privacy-preserving product reliability metrics. The schema deliberately excludes raw voter questions, addresses, names, party preferences, demographic traits, and vote choices.

Suggested setup:

```bash
bq mk --dataset "$GOOGLE_CLOUD_PROJECT:ballotguide"
bq mk --table "$GOOGLE_CLOUD_PROJECT:ballotguide.election_events" infra/bigquery/election_events_schema.json
```

Runtime path:

- `src/services/googleCloud.js` builds and sanitizes `insertAll` rows.
- `POST /api/google/bigquery/export` returns demo output without credentials.
- Live export requires `GOOGLE_CLOUD_PROJECT`, `BIGQUERY_DATASET`, `BIGQUERY_TABLE`, `GOOGLE_CLOUD_ACCESS_TOKEN`, and `ADMIN_EXPORT_TOKEN`.
