const MPSF_SETTINGS = async (root, host) => {
  'use strict';
  const $ = (id) => root.getElementById(id);
  let state = await MPSF.load();

  $('backup').hidden = !host.full;
  $('open-full').hidden = host.full || !host.openFull;

  const DISPLAY_HINT = {
    minimize: 'Their listings collapse to a one-line bar you can expand.',
    hide: 'Their listings disappear; a small counter lets you show them.',
  };

  const renderList = (key, listEl, emptyEl, countEl) => {
    const list = state[key];
    listEl.replaceChildren(
      ...list.map((item, i) => {
        const li = document.createElement('li');
        const text = document.createElement('div');
        text.className = 'who';
        const name = document.createElement('span');
        name.className = 'name';
        name.textContent = item.name;
        text.append(name);
        if (item.slug) {
          const slug = document.createElement('a');
          slug.className = 'slug';
          slug.href = `https://manapool.com/shop/${encodeURIComponent(item.slug)}`;
          slug.target = '_blank';
          slug.rel = 'noopener';
          slug.textContent = `/shop/${item.slug}`;
          text.append(slug);
        }
        const rm = document.createElement('button');
        rm.type = 'button';
        rm.className = 'rm';
        rm.textContent = 'Remove';
        rm.setAttribute('aria-label', `Remove ${item.name}`);
        rm.addEventListener('click', async () => {
          await MPSF.save({ [key]: state[key].filter((_, j) => j !== i) });
        });
        li.append(text, rm);
        return li;
      })
    );
    emptyEl.hidden = list.length > 0;
    countEl.textContent = String(list.length);
  };

  const render = () => {
    const s = state.settings;
    root.querySelectorAll('input[name="display"]').forEach((r) => (r.checked = r.value === s.display));
    root.querySelectorAll('input[name="optimizerMode"]').forEach((r) => (r.checked = r.value === s.optimizerMode));
    $('display-hint').textContent = DISPLAY_HINT[s.display] || '';
    $('optimizerAuto').checked = s.optimizerAuto;
    $('optimizerReplace').checked = s.optimizerReplace;
    $('preferred-block').hidden = s.optimizerMode !== 'include';
    renderList('blocked', $('blocked-list'), $('blocked-empty'), $('blocked-count'));
    renderList('preferred', $('preferred-list'), $('preferred-empty'), $('preferred-count'));
  };

  const saveSettings = (patch) => MPSF.save({ settings: { ...state.settings, ...patch } });

  root.querySelectorAll('input[name="display"]').forEach((r) =>
    r.addEventListener('change', () => saveSettings({ display: r.value }))
  );
  root.querySelectorAll('input[name="optimizerMode"]').forEach((r) =>
    r.addEventListener('change', () => saveSettings({ optimizerMode: r.value }))
  );
  $('optimizerAuto').addEventListener('change', (e) => saveSettings({ optimizerAuto: e.target.checked }));
  $('optimizerReplace').addEventListener('change', (e) => saveSettings({ optimizerReplace: e.target.checked }));

  const wireAdd = (formId, inputId, key) => {
    $(formId).addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = $(inputId).value.trim();
      if (!name) return;
      await MPSF.save({ [key]: [...state[key], { slug: null, name }] });
      $(inputId).value = '';
    });
  };
  wireAdd('blocked-add', 'blocked-input', 'blocked');
  wireAdd('preferred-add', 'preferred-input', 'preferred');

  $('apply-now').addEventListener('click', async () => {
    const status = $('apply-status');
    status.textContent = 'Applying…';
    status.textContent = await host.applyNow();
  });

  $('open-full').addEventListener('click', () => host.openFull?.());

  $('export').addEventListener('click', () => {
    const data = { app: 'pool-filter', version: 1, exportedAt: new Date().toISOString(), ...state };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `pool-filter-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    $('backup-status').textContent = 'Exported.';
  });

  $('import').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!data || typeof data !== 'object') throw new Error('not an object');
      const blocked = MPSF.cleanList(data.blocked);
      const preferred = MPSF.cleanList(data.preferred);
      const settings = MPSF.cleanSettings(data.settings);
      await MPSF.save({ settings, blocked, preferred });
      $('backup-status').textContent = `Imported ${blocked.length} hidden and ${preferred.length} preferred sellers.`;
    } catch {
      $('backup-status').textContent = 'That file is not a Pool Filter export.';
    }
  });

  host.onChange(async () => {
    state = await MPSF.load();
    render();
  });

  render();
};
