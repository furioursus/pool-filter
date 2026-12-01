const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const MPSF = require('../shared.js');

const memoryStore = (initial = {}) => {
  const data = structuredClone(initial);
  return {
    data,
    get: async (keys) => Object.fromEntries(keys.filter((k) => k in data).map((k) => [k, structuredClone(data[k])])),
    set: async (values) => Object.assign(data, structuredClone(values)),
  };
};

test('cleans lists: dedupes by slug or name, drops junk, lowercases slugs', () => {
  const out = MPSF.cleanList([
    { slug: 'Card-Hut', name: 'Card Hut' },
    { slug: 'card-hut', name: 'Card Hut again' },
    { name: '  Dragon  Den ' },
    { name: 'dragon den' },
    null,
    'nope',
    { name: '' },
  ]);
  assert.deepEqual(out, [
    { slug: 'card-hut', name: 'Card Hut' },
    { slug: null, name: 'Dragon  Den' },
  ]);
  assert.deepEqual(MPSF.cleanList('nope'), []);
});

test('keeps only known settings with the right type and value', () => {
  assert.deepEqual(MPSF.cleanSettings({ display: 'hide', optimizerAuto: true, optimizerMode: 'everything', optimizerReplace: 'yes', extra: 1 }), {
    ...MPSF.DEFAULT_SETTINGS,
    display: 'hide',
    optimizerAuto: true,
  });
  assert.deepEqual(MPSF.cleanSettings(null), MPSF.DEFAULT_SETTINGS);
});

test('matches by slug, or by name only when the entry has no slug', () => {
  assert.ok(MPSF.matches({ slug: 'card-hut', name: 'Old Name' }, 'card-hut', 'New Name'));
  assert.ok(!MPSF.matches({ slug: 'card-hut', name: 'Card Hut' }, 'other', 'Card Hut'));
  assert.ok(MPSF.matches({ slug: null, name: 'Card  Hut' }, 'card-hut', 'card hut'));
  assert.equal(MPSF.find([{ slug: 'a', name: 'A' }, { slug: 'b', name: 'B' }], 'b', 'B').name, 'B');
});

test('loads and saves through whichever store it is given', async () => {
  const store = memoryStore({ settings: { display: 'hide' }, blocked: [{ slug: 'x', name: 'X' }, { slug: 'x', name: 'dupe' }] });
  MPSF.useStore(store);
  const state = await MPSF.load();
  assert.equal(state.settings.display, 'hide');
  assert.equal(state.settings.optimizerReplace, true);
  assert.deepEqual(state.blocked, [{ slug: 'x', name: 'X' }]);
  assert.deepEqual(state.preferred, []);
  await MPSF.save({ preferred: [{ name: 'Y' }, { name: 'y' }] });
  assert.deepEqual(store.data.preferred, [{ slug: null, name: 'Y' }]);
  assert.equal(store.data.blocked.length, 2, 'save leaves keys it was not given alone');
});

test('the committed userscript matches its sources', () => {
  const { render, OUT } = require('../scripts/build-userscript.js');
  assert.equal(fs.readFileSync(OUT, 'utf8'), render(), 'Run: node scripts/build-userscript.js --write');
});

test('the userscript header version follows the manifest', () => {
  const { render } = require('../scripts/build-userscript.js');
  const { version } = JSON.parse(fs.readFileSync(path.join(__dirname, '../manifest.json'), 'utf8'));
  assert.match(render(), new RegExp(`^// @version +${version.replace(/\./g, '\\.')}$`, 'm'));
});

test('the store package includes every file the browser loads', () => {
  const { FILES, chromeManifest } = require('../scripts/package-extension.js');
  const m = chromeManifest();
  const html = fs.readFileSync(path.join(__dirname, '../popup/popup.html'), 'utf8');
  const needed = [
    ...Object.values(m.icons),
    ...Object.values(m.action.default_icon),
    m.action.default_popup,
    m.options_ui.page,
    ...m.content_scripts.flatMap((c) => [...(c.js || []), ...(c.css || [])]),
    ...[...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((x) => path.join('popup', x[1])),
  ].map((f) => path.normalize(f));
  for (const f of new Set(needed)) assert.ok(FILES.includes(f), `${f} is missing from the package`);
  assert.equal(m.browser_specific_settings, undefined);
});

test('the Firefox package declares its ID and no data collection', () => {
  const { firefoxManifest } = require('../scripts/package-extension.js');
  const gecko = firefoxManifest().browser_specific_settings.gecko;
  assert.equal(gecko.id, 'pool-filter@furioursus.dev');
  assert.deepEqual(gecko.data_collection_permissions, { required: ['none'] });
  assert.ok(Number.parseFloat(gecko.strict_min_version) >= 140, 'data_collection_permissions needs Firefox 140+');
});
