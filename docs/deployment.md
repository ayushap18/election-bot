# Deployment Guide

## Local

```bash
npm ci
npm start
```

Open `http://localhost:3000`.

## Docker

```bash
docker build -t ballotguide .
docker run --rm -p 3000:3000 --env-file .env ballotguide
```

## Production checklist

- Serve behind HTTPS.
- Set `NODE_ENV=production`.
- Set `ALLOWED_ORIGIN` to the production origin.
- Put secrets in the platform secret manager, not in source control.
- Restrict Google API keys.
- Add a reverse proxy with gzip or brotli compression.
- Configure monitoring for 4xx, 5xx, p95 latency, and upstream Google errors.
- Review PWA cache invalidation after research updates.
- Publish a privacy notice for analytics and optional address lookup.

## Google Cloud Run with Cloud Build

`cloudbuild.yaml` builds the Docker image and deploys it to Cloud Run service `ballotguide-api`.

```bash
gcloud builds submit --config cloudbuild.yaml
```

Recommended production environment:

```bash
NODE_ENV=production
ALLOWED_ORIGIN=https://your-domain.example
GEMINI_API_KEY=...
GOOGLE_CIVIC_API_KEY=...
GOOGLE_SHEETS_API_KEY=...
GOOGLE_DRIVE_API_KEY=...
GOOGLE_CLOUD_PROJECT=...
BIGQUERY_DATASET=ballotguide
BIGQUERY_TABLE=election_events
ADMIN_EXPORT_TOKEN=...
```

## Firebase Hosting

`firebase.json` serves `public/` and rewrites `/api/**` to Cloud Run. Firestore rules are included for future consented preferences and read-only audit snapshots.

```bash
firebase deploy --only hosting,firestore:rules,firestore:indexes
```

## Google Cloud Functions Gen 2

`functions/index.js` exposes the same server as `ballotguideHttp`.

```bash
gcloud functions deploy ballotguideHttp \
  --gen2 \
  --runtime=nodejs20 \
  --region=us-central1 \
  --source=functions \
  --entry-point=ballotguideHttp \
  --trigger-http \
  --allow-unauthenticated
```
