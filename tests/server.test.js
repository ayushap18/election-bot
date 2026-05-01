import test from 'node:test';
import assert from 'node:assert/strict';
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

const noLimit = () => ({ ok: true, remaining: 99 });

test('health endpoint reports google service flags', async () => {
  const server = createServer({ rateLimiter: noLimit });
  const base = await listen(server);
  try {
    const response = await fetch(`${base}/api/health`);
    const data = await response.json();
    assert.equal(response.status, 200);
    assert.equal(data.ok, true);
    assert.equal(data.googleServices.calendarLinks, true);
  } finally {
    await close(server);
  }
});

test('assistant endpoint returns guidance and sources', async () => {
  const server = createServer({ rateLimiter: noLimit });
  const base = await listen(server);
  try {
    const response = await fetch(`${base}/api/assistant`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message: 'What is EVM and VVPAT?', jurisdiction: 'india', persona: 'first-time-voter' })
    });
    const data = await response.json();
    assert.equal(response.status, 200);
    assert.ok(data.sources.some((source) => source.id === 'eci-evm-vvpat'));
  } finally {
    await close(server);
  }
});

test('assistant endpoint rejects invalid jurisdiction', async () => {
  const server = createServer({ rateLimiter: noLimit });
  const base = await listen(server);
  try {
    const response = await fetch(`${base}/api/assistant`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message: 'Hello', jurisdiction: 'bad' })
    });
    assert.equal(response.status, 400);
  } finally {
    await close(server);
  }
});

test('civic endpoint returns demo guidance without a key', async () => {
  const server = createServer({ rateLimiter: noLimit });
  const base = await listen(server);
  try {
    const response = await fetch(`${base}/api/civic/voter-info`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ address: '123 Main St, Anytown, CA' })
    });
    const data = await response.json();
    assert.equal(response.status, 200);
    assert.equal(data.demo, true);
  } finally {
    await close(server);
  }
});

test('static server does not disclose traversal paths', async () => {
  const server = createServer({ rateLimiter: noLimit });
  const base = await listen(server);
  try {
    const response = await fetch(`${base}/..%2F.env`);
    assert.notEqual(response.status, 200);
  } finally {
    await close(server);
  }
});
