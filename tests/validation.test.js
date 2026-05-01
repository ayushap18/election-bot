import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeHtml, validateAssistantInput, validateCivicInput } from '../src/utils/validation.js';

test('validateAssistantInput accepts a normal request', () => {
  const result = validateAssistantInput({
    message: 'Explain voting day',
    persona: 'first-time-voter',
    jurisdiction: 'india',
    electionDate: '2026-05-04'
  });
  assert.equal(result.ok, true);
  assert.equal(result.data.jurisdiction, 'india');
});

test('validateAssistantInput rejects invalid jurisdiction', () => {
  const result = validateAssistantInput({ message: 'Hello', jurisdiction: 'mars' });
  assert.equal(result.ok, false);
  assert.equal(result.status, 400);
});

test('validateAssistantInput rejects invalid dates', () => {
  const result = validateAssistantInput({ message: 'Hello', jurisdiction: 'india', electionDate: '04-05-2026' });
  assert.equal(result.ok, false);
});

test('validateCivicInput requires an address', () => {
  const result = validateCivicInput({ address: '' });
  assert.equal(result.ok, false);
});

test('escapeHtml escapes dangerous characters', () => {
  assert.equal(escapeHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
});
