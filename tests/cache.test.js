import test from 'node:test';
import assert from 'node:assert/strict';
import { TtlCache } from '../src/utils/cache.js';

test('TtlCache returns hits and expires entries', () => {
  let now = 1000;
  const cache = new TtlCache({ now: () => now, maxEntries: 3 });
  cache.set('a', { ok: true }, 1);
  assert.deepEqual(cache.get('a'), { ok: true });
  now += 1001;
  assert.equal(cache.get('a'), null);
  const stats = cache.stats();
  assert.equal(stats.hits, 1);
  assert.equal(stats.misses, 1);
});

test('TtlCache clear removes matching prefixes', () => {
  const cache = new TtlCache();
  cache.set('knowledge:v1', 1, 60);
  cache.set('civic:elections', 2, 60);
  assert.equal(cache.clear('knowledge:'), 1);
  assert.equal(cache.get('knowledge:v1'), null);
  assert.equal(cache.get('civic:elections'), 2);
});
