import test from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { runFinalMultiAgentAudit } from '../src/agents/reviewAgents.js';

test('multi-agent final audit clears the 98 percent readiness threshold', () => {
  const projectRoot = resolve(new URL('..', import.meta.url).pathname);
  const audit = runFinalMultiAgentAudit({ projectRoot });
  assert.equal(audit.passed, true, JSON.stringify(audit.agents, null, 2));
  assert.ok(audit.score >= 98, `score was ${audit.score}`);
  assert.ok(
    audit.agents.every((agent) => agent.missing.length === 0),
    JSON.stringify(audit.agents, null, 2)
  );
});
