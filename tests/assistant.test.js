import test from 'node:test';
import assert from 'node:assert/strict';
import { answerElectionQuestion, selectStages } from '../src/core/assistant.js';

process.env.GEMINI_API_KEY = '';

test('selectStages returns the full roadmap for timeline requests', () => {
  const stages = selectStages('Explain the full election process timeline in simple steps');
  assert.equal(stages.length, 7);
  assert.equal(stages[0].id, 'eligibility-registration');
});

test('selectStages finds campaign and MCC guidance', () => {
  const stages = selectStages('What is the Model Code of Conduct and how do I report violations?');
  assert.equal(stages[0].id, 'campaign-mcc');
});

test('answerElectionQuestion returns local researched guidance when Gemini key is absent', async () => {
  const answer = await answerElectionQuestion({
    message: 'What should I carry and check before voting day?',
    persona: 'first-time-voter',
    jurisdiction: 'india',
    electionDate: ''
  });
  assert.equal(answer.mode, 'local');
  assert.ok(answer.reply.includes('India'));
  assert.ok(answer.sources.some((source) => source.id === 'eci-how-to-vote'));
  assert.ok(answer.checklist.length > 0);
});

test('assistant refuses partisan persuasion requests', async () => {
  const answer = await answerElectionQuestion({
    message: 'Who should I vote for and which party is best?',
    persona: 'first-time-voter',
    jurisdiction: 'global',
    electionDate: ''
  });
  assert.match(answer.reply, /will not tell you which party or candidate/i);
});
