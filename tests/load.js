import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { createServer } from '../src/server.js';

process.env.GEMINI_API_KEY = '';
process.env.GOOGLE_CIVIC_API_KEY = '';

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

function percentile(values, p) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor((sorted.length - 1) * p))] || 0;
}

async function timed(task) {
  const started = performance.now();
  await task();
  return performance.now() - started;
}

async function runBatch(name, count, concurrency, task) {
  const durations = [];
  let next = 0;
  let errors = 0;
  async function worker() {
    while (next < count) {
      next += 1;
      try {
        durations.push(await timed(task));
      } catch (error) {
        errors += 1;
      }
    }
  }
  await Promise.all(Array.from({ length: concurrency }, worker));
  const result = {
    name,
    count,
    concurrency,
    errors,
    p50Ms: Math.round(percentile(durations, 0.5)),
    p95Ms: Math.round(percentile(durations, 0.95)),
    maxMs: Math.round(Math.max(...durations))
  };
  console.log(JSON.stringify(result));
  assert.equal(errors, 0, `${name} should have zero errors`);
  assert.ok(result.p95Ms < 250, `${name} p95 should stay below 250ms in local fallback mode`);
}

const noLimit = () => ({ ok: true, remaining: 9999 });
const server = createServer({ rateLimiter: noLimit });
const base = await listen(server);
try {
  await runBatch('GET /api/knowledge', 120, 12, async () => {
    const res = await fetch(`${base}/api/knowledge`);
    if (!res.ok) throw new Error(String(res.status));
    await res.arrayBuffer();
  });
  await runBatch('POST /api/assistant local', 60, 6, async () => {
    const res = await fetch(`${base}/api/assistant`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message: 'Explain voting day', jurisdiction: 'india', persona: 'first-time-voter' })
    });
    if (!res.ok) throw new Error(String(res.status));
    await res.arrayBuffer();
  });
} finally {
  await close(server);
}
