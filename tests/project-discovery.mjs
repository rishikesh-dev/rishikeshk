import test from 'node:test';
import assert from 'node:assert/strict';
import { projectCatalog } from '../src/lib/project-discovery.ts';

const local = [
  { slug: 'featured', featured: true },
  { slug: 'custom', repo: 'dev/kit', title: 'Custom title' },
  { slug: 'secret', hidden: true },
];
const row = (name, fields = {}) => ({
  name, full_name: 'Dev/' + name, description: 'Example', private: false,
  archived: false, topics: ['portfolio', 'flutter'], ...fields,
});

test('pages, filters, deduplicates and respects local overrides', async () => {
  const catalog = await projectCatalog(local, 'dev', async url =>
    url.searchParams.get('page') === '1'
      ? Response.json([row('featured'), row('KIT'), row('secret'), row('A_B'),
          row('none', {topics: []}), row('private', {private:true}), row('old', {archived:true})],
          {headers:{link:'<next>; rel="next"'}})
      : Response.json([row('a-b'), row('second')]));
  assert.deepEqual(catalog.slice(0,3), local);
  assert.deepEqual(catalog.slice(3).map(p => p.slug), ['a-b','second']);
  assert.deepEqual(catalog[3].tags, ['flutter']);
});
test('network errors, rate limits and empty results preserve local cards', async () => {
  for (const request of [async () => { throw Error('offline'); },
    async () => new Response(null, {status:403}), async () => Response.json([])]) {
    assert.deepEqual(await projectCatalog(local, 'dev', request), local);
  }
});
