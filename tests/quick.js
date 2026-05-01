import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { selectStages } from '../src/core/assistant.js';
import { validateAssistantInput } from '../src/utils/validation.js';

const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../public/styles.css', import.meta.url), 'utf8');
const js = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');

assert.match(html, /class="skip-link"/);
assert.match(html, /role="status" aria-live="polite"/);
assert.match(css, /:focus-visible/);
assert.match(css, /prefers-reduced-motion/);
assert.equal(js.includes('innerHTML'), false);
assert.equal(selectStages('Explain the full election process timeline').length, 7);
assert.equal(selectStages('What is Model Code of Conduct?')[0].id, 'campaign-mcc');
assert.equal(validateAssistantInput({ message: 'Hello', jurisdiction: 'india' }).ok, true);
assert.equal(validateAssistantInput({ message: 'Hello', jurisdiction: 'bad' }).ok, false);
console.log('Quick tests passed. Run node tests/run-all.js for the full API smoke suite.');
process.exit(0);
