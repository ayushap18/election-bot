import test from 'node:test';
import assert from 'node:assert/strict';
import { jurisdictions, sources } from '../src/data/electionKnowledge.js';
import { answerElectionQuestion } from '../src/core/assistant.js';
import { validateAssistantInput } from '../src/utils/validation.js';

process.env.GEMINI_API_KEY = '';

test('expanded jurisdictions include Brazil Indonesia and Mexico', () => {
  const ids = jurisdictions.map((jurisdiction) => jurisdiction.id);
  assert.ok(ids.includes('brazil'));
  assert.ok(ids.includes('indonesia'));
  assert.ok(ids.includes('mexico'));
  assert.ok(sources.some((source) => source.id === 'tse-elections'));
  assert.ok(sources.some((source) => source.id === 'kpu-home'));
  assert.ok(sources.some((source) => source.id === 'ine-home'));
});

test('validation accepts all supported jurisdictions', () => {
  for (const id of jurisdictions.map((jurisdiction) => jurisdiction.id)) {
    assert.equal(validateAssistantInput({ message: 'Explain voting day', jurisdiction: id }).ok, true, id);
  }
});

test('assistant returns jurisdiction-specific source filtering', async () => {
  const answer = await answerElectionQuestion({
    message: 'How do I prepare before voting day?',
    persona: 'first-time-voter',
    jurisdiction: 'brazil',
    electionDate: ''
  });
  assert.equal(answer.mode, 'local');
  assert.ok(answer.sources.some((source) => source.jurisdiction === 'Brazil'));
  assert.ok(answer.reply.includes('Brazil'));
});
