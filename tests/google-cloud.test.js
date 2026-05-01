import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BIGQUERY_EVENT_SCHEMA,
  buildBigQueryInsertRequest,
  exportMetricsToBigQuery,
  getCloudFunctionsSpec,
  getFirebaseClientConfig
} from '../src/services/googleCloud.js';
import { googleServiceFlags, publicGoogleServiceStatus } from '../src/services/googleRegistry.js';

test('Google registry includes deep Google Cloud services', () => {
  const status = publicGoogleServiceStatus({ env: {} });
  const ids = status.services.map((service) => service.id);
  assert.ok(status.totals.implemented >= 12);
  assert.ok(ids.includes('bigquery'));
  assert.ok(ids.includes('cloud-functions'));
  assert.ok(ids.includes('firebase-hosting'));
  assert.ok(ids.includes('cloud-run'));
  assert.ok(ids.includes('gemini'));
  assert.ok(ids.includes('civic-information'));
});

test('Google flags expose backward-compatible and advanced service names', () => {
  const flags = googleServiceFlags({
    env: { GOOGLE_CLOUD_PROJECT: 'p', BIGQUERY_DATASET: 'd', BIGQUERY_TABLE: 't', GOOGLE_CLOUD_ACCESS_TOKEN: 'token' }
  });
  assert.equal(flags.calendarLinks, true);
  assert.equal(flags.mapsLinks, true);
  assert.equal(flags.cloudLogging, true);
  assert.equal(flags.bigQuery, true);
});

test('BigQuery export builder sanitizes unsafe or high-risk fields', () => {
  const request = buildBigQueryInsertRequest([
    {
      event_name: 'assistant_call',
      jurisdiction: 'india',
      message: 'secret question',
      streetAddress: '1 Main',
      duration_ms: 12.4,
      status_code: 200
    }
  ]);
  assert.equal(request.rows.length, 1);
  assert.equal(request.rows[0].json.event_name, 'assistant_call');
  assert.equal(request.rows[0].json.duration_ms, 12);
  assert.equal('message' in request.rows[0].json, false);
  assert.equal('streetAddress' in request.rows[0].json, false);
});

test('BigQuery export returns demo payload when credentials are absent', async () => {
  const result = await exportMetricsToBigQuery({ env: {}, events: [{ event_name: 'test' }] });
  assert.equal(result.demo, true);
  assert.ok(Array.isArray(result.schema));
  assert.ok(BIGQUERY_EVENT_SCHEMA.some((field) => field.name === 'event_name'));
});

test('Firebase config only returns browser-safe fields', () => {
  const result = getFirebaseClientConfig({
    env: {
      FIREBASE_PROJECT_ID: 'demo',
      FIREBASE_WEB_API_KEY: 'public',
      FIREBASE_APP_ID: 'app',
      GOOGLE_APPLICATION_CREDENTIALS: 'private.json'
    }
  });
  assert.equal(result.configured, true);
  assert.equal(result.config.projectId, 'demo');
  assert.equal('GOOGLE_APPLICATION_CREDENTIALS' in result.config, false);
});

test('Cloud Functions spec documents a Node 20 HTTP adapter', () => {
  const spec = getCloudFunctionsSpec();
  assert.equal(spec.runtime, 'nodejs20');
  assert.match(spec.exampleDeploy, /gcloud functions deploy/);
});
