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
  const catalog = await projectCatalog(local, 'dev', async url => url.pathname.endsWith('/README.md') ? new Response('', {status:404}) :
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

test('featured topic alone generates a case study and preserves the old app', async () => {
  const catalog = await projectCatalog(local, 'dev', async url =>
    url.pathname.endsWith('/README.md')
      ? new Response('# New app\nA diary that works offline without an account.\n## Features\n- Search entries\n![Home](assets/home.png)\n<img src="screen.webp"/>')
      : Response.json([row('diary', {topics:['portfolio-featured'], description:null})]));
  assert.equal(catalog[0].slug, 'diary');
  assert.equal(catalog[0].featured,true);
  assert.deepEqual(catalog[0].highlights,['Search entries']);
  assert.equal(catalog[0].screenshots.length,2);
  assert.equal(catalog[1],local[0]);
});
test('existing app can be promoted without losing local copy', async () => {
  const catalog = await projectCatalog([{...local[1],description:'Local description'}], 'dev',
    async url => url.pathname.endsWith('/README.md') ? new Response('') :
      Response.json([row('kit',{topics:['portfolio-featured']})]));
  assert.equal(catalog.length,1);
  assert.equal(catalog[0].title,'Custom title');
  assert.equal(catalog[0].featured,true);
});

test('only nonempty README.md enables a case study, including featured cards', async () => {
  for (const [status, body, expected] of [[404,'Not Found',false],[200,'  ',false],[200,'# Kit\nA useful app.',true]]) {
    const [app] = await projectCatalog([], 'dev', async url => url.hostname === 'api.github.com'
      ? Response.json([row('kit',{topics:['portfolio-featured']})])
      : new Response(body,{status}));
    assert.equal(app.featured,true);
    assert.equal(app.hasReadme,expected);
    assert.equal(app.description,'Example');
    if (expected) assert.equal(app.studySummary,'A useful app.');
  }
});
