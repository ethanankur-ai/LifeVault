// Unit test for the AI-route rate limiter. No Supabase needed. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rateLimit } from '../src/middleware/rateLimit.js';

const res = () => {
  const r = { code: 200, headers: {} };
  r.status = (c) => ((r.code = c), r);
  r.json = () => r;
  r.set = (k, v) => ((r.headers[k] = v), r);
  return r;
};

test('rateLimit: allows N calls per window per user, then 429 with Retry-After', () => {
  const limit = rateLimit(3, 60_000);
  const call = (id) => { const r = res(); let passed = false; limit({ user: { id } }, r, () => (passed = true)); return { r, passed }; };
  for (let i = 0; i < 3; i++) assert.ok(call('u1').passed);
  const blocked = call('u1');
  assert.equal(blocked.r.code, 429);
  assert.ok(blocked.r.headers['Retry-After']);
  assert.ok(call('u2').passed, 'other users are unaffected');
});
