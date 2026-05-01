import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../public/styles.css', import.meta.url), 'utf8');
const js = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');

test('html includes core accessibility landmarks and skip link', () => {
  assert.match(html, /<html lang="en">/);
  assert.match(html, /class="skip-link"/);
  assert.match(html, /<main id="main-content">/);
  assert.match(html, /<nav aria-label="Primary navigation">/);
});

test('forms have labels and live regions', () => {
  assert.match(html, /<label for="questionInput">/);
  assert.match(html, /role="status" aria-live="polite"/);
  assert.match(html, /aria-live="polite"/);
});

test('css includes visible focus and reduced motion support', () => {
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion/);
});

test('client renders dynamic content with textContent instead of innerHTML', () => {
  assert.match(js, /textContent/);
  assert.equal(js.includes('innerHTML'), false);
});
