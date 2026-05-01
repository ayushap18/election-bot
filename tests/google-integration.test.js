import test from 'node:test';
import assert from 'node:assert/strict';
import { buildGoogleMapsSearchUrl, addMapsLinks } from '../src/services/maps.js';
import { fetchSheetValues } from '../src/services/sheets.js';
import { getDriveResearchConfig } from '../src/services/drive.js';

test('Google Maps links are generated without exposing API keys', () => {
  const url = buildGoogleMapsSearchUrl('Town Hall, Springfield');
  assert.match(url, /^https:\/\/www\.google\.com\/maps\/search/);
  assert.match(url, /Town%20Hall/);
  assert.equal(url.includes('key='), false);
});

test('Civic polling locations can be enriched with Google Maps links', () => {
  const enriched = addMapsLinks({
    pollingLocations: [
      { address: { locationName: 'School', line1: '1 Main St', city: 'Austin', state: 'TX', zip: '78701' } }
    ]
  });
  assert.match(enriched.pollingLocations[0].googleMapsUrl, /google\.com\/maps\/search/);
});

test('Google Sheets connector returns demo guidance when not configured', async () => {
  const result = await fetchSheetValues({ sheetId: '', apiKey: '' });
  assert.equal(result.demo, true);
  assert.deepEqual(result.rows, []);
});

test('Google Drive connector exposes safe read-only config', () => {
  const original = process.env.GOOGLE_DRIVE_RESEARCH_FOLDER_URL;
  delete process.env.GOOGLE_DRIVE_RESEARCH_FOLDER_URL;
  assert.equal(getDriveResearchConfig().configured, false);
  if (original) process.env.GOOGLE_DRIVE_RESEARCH_FOLDER_URL = original;
});
