import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getGoogleSdkRuntimeStatus } from '../src/services/googleSdk.js';
import { askGemini } from '../src/services/gemini.js';
import { getSheetData } from '../src/services/googleSheets.js';
import { listResearchFiles } from '../src/services/googleDrive.js';
import { listCivicElections } from '../src/services/civic.js';
import { exportMetricsToBigQuery } from '../src/services/googleCloud.js';

async function run() {
  const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  for (const dep of [
    '@google/generative-ai',
    'googleapis',
    'firebase',
    'firebase-admin',
    '@google-cloud/bigquery',
    '@google-cloud/logging',
    '@google-cloud/functions-framework'
  ]) {
    assert.ok(packageJson.dependencies[dep], `missing Google dependency ${dep}`);
  }

  const sdkSource = readFileSync(new URL('../src/services/googleSdk.js', import.meta.url), 'utf8');
  for (const needle of [
    '@google/generative-ai',
    'googleapis',
    'firebase-admin/app',
    '@google-cloud/bigquery',
    '@google-cloud/logging'
  ]) {
    assert.ok(sdkSource.includes(needle), `SDK source must reference ${needle}`);
  }

  const status = await getGoogleSdkRuntimeStatus();
  assert.equal(status.googleServicesImplementation, 'official-sdk-first-with-safe-fallbacks');
  assert.equal(status.mainFlowUsesGoogleFirst, true);

  delete process.env.GEMINI_API_KEY;
  assert.equal(await askGemini({ prompt: 'test' }), null);

  delete process.env.GOOGLE_CIVIC_API_KEY;
  assert.equal((await listCivicElections()).googleSdkFirst, true);

  delete process.env.GOOGLE_SHEETS_API_KEY;
  delete process.env.GOOGLE_SHEETS_ID;
  assert.equal((await getSheetData()).googleSdkFirst, true);

  delete process.env.GOOGLE_DRIVE_API_KEY;
  delete process.env.GOOGLE_DRIVE_FOLDER_ID;
  assert.equal((await listResearchFiles()).googleSdkFirst, true);

  delete process.env.GOOGLE_CLOUD_PROJECT;
  const bq = await exportMetricsToBigQuery({ events: [{ event_name: 'test_google_sdk' }] });
  assert.equal(bq.googleSdkFirst, true);
}

run().then(() => console.log('google-sdk tests passed'));
