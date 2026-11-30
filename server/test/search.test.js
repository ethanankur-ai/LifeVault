// listDocuments must treat % and _ in a search as literal text. No Supabase needed: a tiny fake `req.db`
// records the ILIKE pattern. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listDocuments } from '../src/controllers/documentsController.js';

test('listDocuments: % and _ in a search are escaped, so they match literally', async () => {
  let pattern = null;
  const q = {
    select: () => q,
    order: () => q,
    eq: () => q,
    ilike: (_col, p) => ((pattern = p), q),
    then: (f) => Promise.resolve({ data: [], error: null }).then(f),
  };
  const res = { json: () => {} };
  await listDocuments({ db: { from: () => q }, query: { q: '50%_off' } }, res);
  assert.equal(pattern, '%50\\%\\_off%');
});
