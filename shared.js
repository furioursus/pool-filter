const MPSF = (() => {
  const DEFAULT_SETTINGS = {
    display: 'minimize',
    optimizerMode: 'exclude',
    optimizerAuto: false,
    optimizerReplace: true,
  };

  const norm = (s) => (s || '').trim().toLowerCase().replace(/\s+/g, ' ');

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
    const raw = await chrome.storage.sync.get(['settings', 'blocked', 'preferred']);
    return {
      settings: { ...DEFAULT_SETTINGS, ...(raw.settings || {}) },
      blocked: cleanList(raw.blocked),
      preferred: cleanList(raw.preferred),
    };
  };

  const save = async (patch) => {
    const out = {};
    if (patch.settings) out.settings = { ...DEFAULT_SETTINGS, ...patch.settings };
    if (patch.blocked) out.blocked = cleanList(patch.blocked);
    if (patch.preferred) out.preferred = cleanList(patch.preferred);
    await chrome.storage.sync.set(out);
  };

  const matches = (entry, slug, name) =>
    (entry.slug && slug && entry.slug === slug) || (!entry.slug && norm(entry.name) === norm(name));

  const find = (list, slug, name) => list.find((e) => matches(e, slug, name));

  return { DEFAULT_SETTINGS, norm, cleanList, load, save, matches, find };
})();
