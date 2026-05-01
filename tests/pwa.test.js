import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const sw = readFileSync(new URL('../public/service-worker.js', import.meta.url), 'utf8');
const manifest = JSON.parse(readFileSync(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'));
const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');

test('service worker includes app-shell and API caching', () => {
  assert.match(sw, /STATIC_ASSETS/);
  assert.match(sw, /\/api\/knowledge/);
  assert.match(sw, /staleWhileRevalidate/);
  assert.match(sw, /offline\.html/);
});

test('manifest is installable baseline PWA metadata', () => {
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, '/');
  assert.ok(manifest.icons.length > 0);
  assert.ok(manifest.shortcuts.length >= 2);
});

test('page exposes mobile, offline, theme, and language controls', () => {
  assert.match(html, /id="installButton"/);
  assert.match(html, /id="offlineIndicator"/);
  assert.match(html, /id="darkModeToggle"/);
  assert.match(html, /id="languageSelect"/);
});
