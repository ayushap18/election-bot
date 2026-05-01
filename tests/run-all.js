import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { answerElectionQuestion, selectStages } from '../src/core/assistant.js';
import { jurisdictions } from '../src/data/electionKnowledge.js';
import { escapeHtml, validateAssistantInput, validateCivicInput } from '../src/utils/validation.js';
import { createServer } from '../src/server.js';
import { publicGoogleServiceStatus } from '../src/services/googleRegistry.js';
import { runFinalMultiAgentAudit } from '../src/agents/reviewAgents.js';

process.env.GEMINI_API_KEY = '';
process.env.GOOGLE_CIVIC_API_KEY = '';

function ok(name) {
  console.log(`ok - ${name}`);
}

function listen(server) {
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      resolve(`http://${address.address}:${address.port}`);
    });
  });
}

function close(server) {
  return new Promise((resolve) => {
    server.close(resolve);
  });
}

const noLimit = () => ({ ok: true, remaining: 99 });

async function run() {
  const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../public/styles.css', import.meta.url), 'utf8');
  const js = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');
  const sw = readFileSync(new URL('../public/service-worker.js', import.meta.url), 'utf8');

  assert.match(html, /<html lang="en">/);
  assert.match(html, /class="skip-link"/);
  assert.match(html, /<main id="main-content">/);
  assert.match(html, /role="status" aria-live="polite"/);
  assert.match(html, /id="languageSelect"/);
  assert.match(html, /id="darkModeToggle"/);
  assert.match(html, /id="installButton"/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /dark-mode/);
  assert.equal(js.includes('innerHTML'), false);
  assert.match(sw, /staleWhileRevalidate/);
  assert.match(sw, /\/api\/knowledge/);
  assert.ok(readFileSync(new URL('../firebase.json', import.meta.url), 'utf8').includes('hosting'));
  ok('static accessibility, PWA, and Firebase hosting checks');

  const googleStatus = publicGoogleServiceStatus({ env: {} });
  assert.ok(googleStatus.totals.implemented >= 12);
  assert.ok(googleStatus.services.some((service) => service.id === 'bigquery'));
  assert.ok(googleStatus.services.some((service) => service.id === 'cloud-functions'));
  assert.ok(googleStatus.services.some((service) => service.id === 'firebase-hosting'));
  ok('Google registry depth checks');

  let stages = selectStages('Explain the full election process timeline in simple steps');
  assert.equal(stages.length, 7);
  stages = selectStages('What is the Model Code of Conduct and how do I report violations?');
  assert.equal(stages[0].id, 'campaign-mcc');
  const answer = await answerElectionQuestion({
    message: 'What should I carry and check before voting day?',
    persona: 'first-time-voter',
    jurisdiction: 'india',
    electionDate: ''
  });
  assert.equal(answer.mode, 'local');
  assert.ok(answer.sources.some((source) => source.id === 'eci-how-to-vote'));
  const brazil = await answerElectionQuestion({
    message: 'How do I prepare before voting day?',
    persona: 'first-time-voter',
    jurisdiction: 'brazil',
    electionDate: ''
  });
  assert.ok(brazil.sources.some((source) => source.jurisdiction === 'Brazil'));
  const refusal = await answerElectionQuestion({
    message: 'Who should I vote for and which party is best?',
    persona: 'first-time-voter',
    jurisdiction: 'global',
    electionDate: ''
  });
  assert.match(refusal.reply, /will not tell you which party or candidate/i);
  ok('assistant retrieval, jurisdictions, and guardrails');

  assert.equal(
    validateAssistantInput({
      message: 'Explain voting day',
      persona: 'first-time-voter',
      jurisdiction: 'india',
      electionDate: '2026-05-04'
    }).ok,
    true
  );
  for (const jurisdiction of jurisdictions)
    assert.equal(validateAssistantInput({ message: 'Hello', jurisdiction: jurisdiction.id }).ok, true);
  assert.equal(validateAssistantInput({ message: 'Hello', jurisdiction: 'mars' }).ok, false);
  assert.equal(
    validateAssistantInput({ message: 'Hello', jurisdiction: 'india', electionDate: '04-05-2026' }).ok,
    false
  );
  assert.equal(validateCivicInput({ address: '' }).ok, false);
  assert.equal(escapeHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
  ok('validation and escaping');

  const server = createServer({ rateLimiter: noLimit });
  const base = await listen(server);
  ok('server listening');
  try {
    let response = await fetch(`${base}/api/health`);
    let data = await response.json();
    assert.equal(response.status, 200);
    assert.equal(data.ok, true);
    assert.equal(data.googleServices.calendarLinks, true);
    assert.equal(data.googleServices.mapsLinks, true);
    assert.equal(data.googleServices.cloudLogging, true);
    assert.ok(data.googleServiceRegistry.totals.implemented >= 12);

    response = await fetch(`${base}/api/client-config`);
    data = await response.json();
    assert.equal(response.status, 200);
    assert.equal(data.privacy.analyticsStoresQuestions, false);

    response = await fetch(`${base}/api/knowledge`);
    data = await response.json();
    assert.equal(response.status, 200);
    assert.ok(response.headers.get('cache-control').includes('max-age'));
    assert.ok(data.jurisdictions.some((jurisdiction) => jurisdiction.id === 'mexico'));

    response = await fetch(`${base}/api/openapi`);
    data = await response.json();
    assert.equal(response.status, 200);
    assert.equal(data.openapi, '3.0.3');

    response = await fetch(`${base}/api/research-sheet`);
    data = await response.json();
    assert.equal(response.status, 200);
    assert.equal(data.demo, true);

    response = await fetch(`${base}/api/cache-stats`);
    data = await response.json();
    assert.equal(response.status, 200);
    assert.ok('hitRate' in data);

    response = await fetch(`${base}/api/google/status`);
    data = await response.json();
    assert.equal(response.status, 200);
    assert.ok(data.services.some((service) => service.id === 'bigquery'));

    response = await fetch(`${base}/api/google/sdk-status`);
    data = await response.json();
    assert.equal(response.status, 200);
    assert.equal(data.mainFlowUsesGoogleFirst, true);
    assert.ok(data.packages.some((pkg) => pkg.packageName === '@google/generative-ai'));

    response = await fetch(`${base}/api/google/bigquery/schema`);
    data = await response.json();
    assert.equal(response.status, 200);
    assert.ok(data.schema.some((field) => field.name === 'event_name'));

    response = await fetch(`${base}/api/google/cloud-functions`);
    data = await response.json();
    assert.equal(response.status, 200);
    assert.equal(data.runtime, 'nodejs20');

    response = await fetch(`${base}/api/audit/final`);
    data = await response.json();
    assert.equal(response.status, 200);
    assert.equal(data.passed, true);
    assert.ok(data.score >= 98);

    response = await fetch(`${base}/api/assistant`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message: 'What is EVM and VVPAT?', jurisdiction: 'india', persona: 'first-time-voter' })
    });
    data = await response.json();
    assert.equal(response.status, 200);
    assert.ok(data.sources.some((source) => source.id === 'eci-evm-vvpat'));

    response = await fetch(`${base}/api/assistant`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message: 'Hello', jurisdiction: 'bad' })
    });
    assert.equal(response.status, 400);

    response = await fetch(`${base}/api/civic/voter-info`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ address: '123 Main St, Anytown, CA' })
    });
    data = await response.json();
    assert.equal(response.status, 200);
    assert.equal(data.demo, true);
    assert.match(data.mapsNote, /Google Maps/);

    response = await fetch(`${base}/docs`);
    assert.equal(response.status, 200);
    assert.match(await response.text(), /BallotGuide API documentation/);

    response = await fetch(`${base}/service-worker.js`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('service-worker-allowed') || '', /\//);

    response = await fetch(`${base}/..%2F.env`);
    assert.notEqual(response.status, 200);
  } finally {
    await close(server);
  }
  ok('server API, cache, docs, and deep Google integration checks');

  const projectRoot = resolve(new URL('..', import.meta.url).pathname);
  const audit = runFinalMultiAgentAudit({ projectRoot });
  assert.equal(audit.passed, true, JSON.stringify(audit.agents, null, 2));
  assert.ok(audit.score >= 98);
  ok('multi-agent final readiness audit');

  console.log('All tests passed.');
}

run()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
