import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

test('activating clears our old caches and leaves other games on the same site alone', async () => {
  const names = new Set(['math-fasters-v1', 'math-fasters-v2', 'nature-trainer-media-v1', 'workbox-precache-v2-timescaler']);
  const on = {};
  const self = { location: { origin: 'https://example.test' }, addEventListener: (type, fn) => { on[type] = fn; }, skipWaiting() {}, clients: { claim() {} } };
  const caches = { keys: async () => [...names], delete: async k => names.delete(k) };
  vm.runInNewContext(fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), { self, caches, URL, fetch });
  let done; on.activate({ waitUntil: p => { done = p; } }); await done;
  assert.deepEqual([...names], ['math-fasters-v2', 'nature-trainer-media-v1', 'workbox-precache-v2-timescaler']);
});
