# Google Cloud Functions Adapter

The `functions/index.js` adapter exposes the same HTTP app as `ballotguideHttp` for Cloud Functions Gen 2.

Example deployment:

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

For production, restrict origins with `ALLOWED_ORIGIN`, store API keys in Secret Manager, and set `ADMIN_EXPORT_TOKEN` for protected BigQuery exports.
