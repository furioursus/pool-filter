if (!window.__poolFilterUserscript && document.documentElement.dataset.poolFilter !== 'extension') {
  window.__poolFilterUserscript = true;
  document.documentElement.dataset.poolFilter = 'userscript';

  const LOCAL_PREFIX = 'pool-filter:';
  const listeners = new Set();
  const notify = () => listeners.forEach((cb) => cb());
  const onChange = (cb) => listeners.add(cb);

  const readRaw = async (key) => {
    try {
      if (typeof GM !== 'undefined' && GM.getValue) return await GM.getValue(key);
      if (typeof GM_getValue === 'function') return GM_getValue(key);
    } catch {}
    try {
      return localStorage.getItem(LOCAL_PREFIX + key);
    } catch {
      return null;
    }
  };

  const writeRaw = async (key, value) => {
    try {
      if (typeof GM !== 'undefined' && GM.setValue) return await GM.setValue(key, value);
      if (typeof GM_setValue === 'function') return GM_setValue(key, value);
    } catch {}
    try {
      localStorage.setItem(LOCAL_PREFIX + key, value);
    } catch {}
  };

  MPSF.useStore({
    get: async (keys) => {
      const out = {};
      for (const key of keys) {
        const raw = await readRaw(key);
        if (raw == null) continue;
        try {
          out[key] = typeof raw === 'string' ? JSON.parse(raw) : raw;
        } catch {}
      }
      return out;
    },
    set: async (values) => {
      for (const [key, value] of Object.entries(values)) await writeRaw(key, JSON.stringify(value));
      notify();
    },
  });

  if (typeof GM_addValueChangeListener === 'function') {
    for (const key of MPSF.KEYS) GM_addValueChangeListener(key, (_name, _old, _next, remote) => remote && notify());
  } else {
    window.addEventListener('storage', (e) => e.key?.startsWith(LOCAL_PREFIX) && notify());
  }

  const style = document.createElement('style');
  style.id = 'pool-filter-userscript-css';
  style.textContent = `${PAGE_CSS}
    .mpsf-pill { left: 68px; }
    @media (max-width: 640px) {
      .mpsf-pill { left: 68px; }
      .mpsf-toast { bottom: 64px; }
    }`;
  (document.head || document.documentElement).append(style);

  const page = MPSF_PAGE({ alive: () => true, onChange });

  const PANEL_EXTRA_CSS = `
    :host {
      all: initial;
      position: fixed; left: 16px; bottom: 16px; z-index: 2147483001;
      font: 14px/1.45 system-ui, -apple-system, "Segoe UI", sans-serif;
      color: var(--ink);
    }
    :host([hidden]) { display: none !important; }
    .launch, .launch:hover {
      display: grid; place-items: center; width: 40px; height: 40px; padding: 0;
      border: 1px solid #7dd3fc66; border-radius: 999px; background: #0369a1; color: #fff;
      box-shadow: 0 4px 14px rgb(0 0 0 / 0.25);
    }
    .launch:hover { filter: brightness(1.1); }
    .launch svg { width: 30px; height: 30px; }
    .panel {
      position: absolute; left: 0; bottom: 52px;
      width: 360px; max-width: calc(100vw - 32px); max-height: calc(100vh - 88px); overflow: auto;
      border: 1px solid var(--line); border-radius: 12px; background: var(--bg); color: var(--ink);
      box-shadow: 0 10px 34px rgb(0 0 0 / 0.3);
    }
    .x { margin-left: auto; padding: 2px 8px; border: 0; background: none; color: var(--muted); font-size: 18px; line-height: 1; }
    .x:hover { color: var(--ink); }
  `;

  const start = async () => {
    const host = document.createElement('div');
    host.id = 'pool-filter-userscript';
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${PANEL_CSS}${PANEL_EXTRA_CSS}</style>
      <button type="button" class="launch" id="pf-launch" aria-label="Pool Filter settings" title="Pool Filter settings" aria-expanded="false" aria-controls="pf-panel">${ICON_SVG}</button>
      <div class="panel" id="pf-panel" role="dialog" aria-labelledby="pf-title" hidden>${PANEL_HTML}</div>`;
    document.body.append(host);
    const $ = (id) => root.getElementById(id);

    const title = root.querySelector('.head h1');
    title.id = 'pf-title';
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'x';
    close.setAttribute('aria-label', 'Close Pool Filter settings');
    close.textContent = '×';
    root.querySelector('.head').append(close);
    root.querySelector('#backup .hint').textContent =
      'Your userscript manager saves these settings in this browser. Export a file to move them to another browser or to the Pool Filter extension.';

    await MPSF_SETTINGS(root, {
      full: true,
      applyNow: async () => (await page.applyOptimizer()).message,
      onChange,
    });

    const isOpen = () => !$('pf-panel').hidden;
    const setOpen = (open) => {
      $('pf-panel').hidden = !open;
      $('pf-launch').setAttribute('aria-expanded', String(open));
      if (open) close.focus();
    };

    $('pf-launch').addEventListener('click', () => setOpen(!isOpen()));
    close.addEventListener('click', () => {
      setOpen(false);
      $('pf-launch').focus();
    });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen()) {
        setOpen(false);
        $('pf-launch').focus();
      }
    });
    document.addEventListener('pointerdown', (e) => {
      if (isOpen() && !e.composedPath().includes(host)) setOpen(false);
    });

    if (typeof GM_registerMenuCommand === 'function') GM_registerMenuCommand('Pool Filter settings', () => setOpen(true));

    setInterval(() => {
      if (!style.isConnected) (document.head || document.documentElement).append(style);
      if (!host.isConnected) document.body.append(host);
    }, 1000);
  };

  start();
}
