const MPSF = (() => {
  const KEYS = ['settings', 'blocked', 'preferred'];

  const DEFAULT_SETTINGS = {
    display: 'minimize',
    optimizerMode: 'exclude',
    optimizerAuto: false,
    optimizerReplace: true,
  };

  const CHOICES = { display: ['minimize', 'hide'], optimizerMode: ['exclude', 'include'] };

  let store = typeof chrome !== 'undefined' && chrome.storage?.sync ? chrome.storage.sync : null;
  const useStore = (next) => {
    store = next;
  };

  const norm = (s) => (s || '').trim().toLowerCase().replace(/\s+/g, ' ');

  const cleanSettings = (raw) => {
    const out = { ...DEFAULT_SETTINGS };
    if (!raw || typeof raw !== 'object') return out;
    for (const k of Object.keys(out)) {
      const v = raw[k];
      if (typeof v !== typeof out[k]) continue;
      if (CHOICES[k] && !CHOICES[k].includes(v)) continue;
      out[k] = v;
    }
    return out;
  };

  const cleanList = (list) => {
    if (!Array.isArray(list)) return [];
    const seen = new Set();
    const out = [];
    for (const item of list) {
      if (!item || typeof item !== 'object') continue;
      const name = String(item.name || '').trim().slice(0, 120);
      const slug = item.slug ? String(item.slug).trim().toLowerCase().slice(0, 120) : null;
      if (!name && !slug) continue;
      const key = slug || `name:${norm(name)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ slug, name: name || slug });
    }
    return out;
  };

  const load = async () => {
    const raw = (await store.get(KEYS)) || {};
    return {
      settings: cleanSettings(raw.settings),
      blocked: cleanList(raw.blocked),
      preferred: cleanList(raw.preferred),
    };
  };

  const save = async (patch) => {
    const out = {};
    if (patch.settings) out.settings = cleanSettings(patch.settings);
    if (patch.blocked) out.blocked = cleanList(patch.blocked);
    if (patch.preferred) out.preferred = cleanList(patch.preferred);
    await store.set(out);
  };

  const matches = (entry, slug, name) =>
    (entry.slug && slug && entry.slug === slug) || (!entry.slug && norm(entry.name) === norm(name));

  const find = (list, slug, name) => list.find((e) => matches(e, slug, name));

  return { KEYS, DEFAULT_SETTINGS, useStore, norm, cleanSettings, cleanList, load, save, matches, find };
})();

if (typeof module !== 'undefined') module.exports = MPSF;
