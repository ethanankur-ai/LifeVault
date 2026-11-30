// The AI's answer is untrusted, so /api/extract only passes on short strings and a real date.
// No Supabase or Gemini needed. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.SUPABASE_URL = 'http://localhost:54321';
process.env.SUPABASE_SERVICE_KEY = 'test-key';
const { cleanAnswer } = await import('../src/controllers/extractController.js');

test('cleanAnswer: trims, caps length, drops non-strings and invalid dates', () => {
  const out = cleanAnswer({ doc_type: '  Passport ', doc_number: 'N'.repeat(200), expiry_date: '31/12/2030', name: { evil: 1 }, extra: 'ignored' });
  assert.deepEqual(out, { doc_type: 'Passport', doc_number: 'N'.repeat(60), expiry_date: '', name: '' });
  assert.equal(cleanAnswer({ expiry_date: '2030-12-31' }).expiry_date, '2030-12-31');
});

test('cleanAnswer: a missing AI answer (null) gives four empty strings', () => {
  assert.deepEqual(cleanAnswer(null), { doc_type: '', doc_number: '', expiry_date: '', name: '' });
});
