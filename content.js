(() => {
  'use strict';
  if (window.__mpsfLoaded) return;
  window.__mpsfLoaded = true;

  const SHOP_SEL = 'a[href*="/shop/"]';
  const SKIP_PATHS = [/^\/cart\b/, /^\/optimizer\b/, /^\/checkout\b/, /^\/seller\b/, /^\/shop\//, /^\/orders?\b/, /^\/account\b/, /^\/settings\b/];
  const SALES_TEXT = /^\d[\d,.]*\s*sales?$/i;

  let state = { settings: { ...MPSF.DEFAULT_SETTINGS }, blocked: [], preferred: [] };
  let ready = false;
  let lastPath = location.pathname;
  let revealAll = false;
  const revealed = new Set();
  let optimizerAutoDone = false;
  let applying = false;
  let backfillPending = false;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const waitFor = async (fn, timeout = 3000) => {
    const end = Date.now() + timeout;
    while (Date.now() < end) {
      const v = fn();
      if (v) return v;
      await sleep(60);
    }
    return null;
  };

  const slugOf = (a) => {
    const href = a.getAttribute('href');
    if (!href) return null;
    try {
      const url = new URL(href, location.origin);
      if (url.origin !== location.origin) return null;
      return url.pathname.match(/^\/shop\/([^/]+)/)?.[1]?.toLowerCase() || null;
    } catch {
      return null;
    }
  };

  const distinctSlugs = (el) => {
    const set = new Set();
    for (const a of el.querySelectorAll(SHOP_SEL)) {
      const s = slugOf(a);
      if (s) set.add(s);
      if (set.size > 1) break;
    }
    return set;
  };

  const rowFor = (link) => {
    let node = link;
    for (let i = 0; i < 14; i++) {
      const parent = node.parentElement;
      if (!parent || parent === document.body || parent.matches('main, [role="dialog"], header, nav, footer')) break;
      if (distinctSlugs(parent).size > 1) break;
      if (parent.querySelector('h1, h2, h3, h4')) break;
      node = parent;
    }
    return node !== link && node.querySelector('button:not(.mpsf-ui)') ? node : null;
  };

  const nameIn = (row, slug) => {
    for (const a of row.querySelectorAll(SHOP_SEL)) {
      if (slugOf(a) !== slug || a.querySelector('img')) continue;
      const t = a.textContent.trim().replace(/\s+/g, ' ');
      if (t && !SALES_TEXT.test(t)) return { link: a, name: t };
    }
    return { link: null, name: slug };
  };

  const setClass = (el, cls, on) => {
    if (el.classList.contains(cls) !== on) el.classList.toggle(cls, on);
  };

  const pageEligible = () => !SKIP_PATHS.some((re) => re.test(location.pathname));
  const onOptimizer = () => /^\/optimizer\b/.test(location.pathname);
  const listFor = () => (state.settings.optimizerMode === 'include' ? state.preferred : state.blocked);

  const EYE_OFF =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.4 5.2A10.5 10.5 0 0 1 12 5c5 0 9 4.5 10 7a13 13 0 0 1-3.2 4.3M6.2 6.2C4.1 7.6 2.6 9.8 2 12c1 2.5 5 7 10 7a10 10 0 0 0 4.4-1"/></svg>';
  const EYE =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M2 12c1-2.5 5-7 10-7s9 4.5 10 7c-1 2.5-5 7-10 7S3 14.5 2 12z"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/></svg>';

  const svgFrom = (markup) => new DOMParser().parseFromString(markup, 'image/svg+xml').documentElement;
  const ICONS = { on: svgFrom(EYE), off: svgFrom(EYE_OFF) };

  const makeToggle = () => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mpsf-ui mpsf-toggle';
    const stop = (e) => {
      e.preventDefault();
      e.stopPropagation();
    };
    btn.addEventListener('pointerdown', (e) => e.stopPropagation());
    btn.addEventListener('click', (e) => {
      stop(e);
      toggleSeller(btn.dataset.slug, btn.dataset.name);
    });
    return btn;
  };

  const updateToggle = (btn, slug, name, isBlocked) => {
    const want = isBlocked ? 'on' : 'off';
    btn.dataset.slug = slug;
    btn.dataset.name = name;
    if (btn.dataset.state === want && btn.dataset.label === name) return;
    btn.dataset.state = want;
    btn.dataset.label = name;
    const label = isBlocked ? `Unhide seller ${name}` : `Hide seller ${name}`;
    btn.setAttribute('aria-label', label);
    btn.title = isBlocked ? 'Unhide this seller everywhere' : 'Hide this seller everywhere';
    btn.replaceChildren(document.importNode(isBlocked ? ICONS.on : ICONS.off, true));
  };

  const makeBar = (slug, name) => {
    const bar = document.createElement('div');
    bar.className = 'mpsf-ui mpsf-bar';
    const text = document.createElement('span');
    text.className = 'mpsf-bar__text';
    text.append('Hidden seller: ');
    const strong = document.createElement('span');
    strong.className = 'mpsf-bar__name';
    strong.textContent = name;
    text.append(strong);
    const show = document.createElement('button');
    show.type = 'button';
    show.className = 'mpsf-link';
    show.textContent = 'Show';
    show.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      revealed.add(slug);
      schedule();
    });
    bar.append(text, show);
    return bar;
  };

  const undecorate = (row) => {
    row.classList.remove('mpsf-hidden', 'mpsf-collapsed');
    row.querySelectorAll('.mpsf-ui').forEach((n) => n.remove());
    delete row.dataset.mpsfSlug;
  };

  const processRow = (row, slug) => {
    const { link, name } = nameIn(row, slug);
    const entry = MPSF.find(state.blocked, slug, name);
    if (entry && !entry.slug) backfillPending = true;
    const isBlocked = Boolean(entry);
    const concealed = isBlocked && !revealAll && !revealed.has(slug);
    const hide = concealed && state.settings.display === 'hide';
    const collapse = concealed && state.settings.display !== 'hide';
    setClass(row, 'mpsf-hidden', hide);
    setClass(row, 'mpsf-collapsed', collapse);

    let bar = row.querySelector(':scope > .mpsf-bar');
    if (collapse && !bar) row.prepend(makeBar(slug, name));
    else if (!collapse && bar) bar.remove();

    let btn = row.querySelector('.mpsf-toggle');
    if (link && !btn) {
      btn = makeToggle();
      link.after(btn);
    }
    if (btn) updateToggle(btn, slug, name, isBlocked);
    return { isBlocked, concealed };
  };

  let pill = null;
  const updatePill = (blockedCount) => {
    const want = blockedCount > 0 && state.settings.display === 'hide' && pageEligible();
    if (!want) {
      pill?.remove();
      pill = null;
      return;
    }
    if (!pill) {
      pill = document.createElement('div');
      pill.className = 'mpsf-ui mpsf-pill';
      pill.setAttribute('role', 'status');
      const text = document.createElement('span');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mpsf-link';
      btn.addEventListener('click', () => {
        revealAll = !revealAll;
        schedule();
      });
      pill.append(text, btn);
      document.body.append(pill);
    }
    const plural = blockedCount === 1 ? 'listing' : 'listings';
    const [text, btn] = pill.children;
    const t = revealAll ? `Showing ${blockedCount} ${plural} from hidden sellers` : `${blockedCount} ${plural} from hidden sellers`;
    const b = revealAll ? 'Hide' : 'Show';
    if (text.textContent !== t) text.textContent = t;
    if (btn.textContent !== b) btn.textContent = b;
  };

  const scan = () => {
    if (!pageEligible()) {
      document.querySelectorAll('[data-mpsf-slug]').forEach(undecorate);
      updatePill(0);
      return;
    }
    const rows = new Map();
    for (const a of document.querySelectorAll(SHOP_SEL)) {
      if (a.closest('.mpsf-ui')) continue;
      const slug = slugOf(a);
      if (!slug) continue;
      const marked = a.closest('[data-mpsf-slug]');
      if (marked) {
        if (marked.dataset.mpsfSlug === slug) {
          rows.set(marked, slug);
          continue;
        }
        undecorate(marked);
      }
      const row = rowFor(a);
      if (!row) continue;
      row.dataset.mpsfSlug = slug;
      rows.set(row, slug);
    }
    let blockedCount = 0;
    let concealedCount = 0;
    for (const [row, slug] of rows) {
      const r = processRow(row, slug);
      if (r.isBlocked) blockedCount++;
      if (r.concealed) concealedCount++;
    }
    document.querySelectorAll('[data-mpsf-slug]').forEach((r) => {
      if (!rows.has(r)) undecorate(r);
    });
    updatePill(revealAll ? blockedCount : concealedCount);
    if (backfillPending) backfillSlugs(rows);
  };

  const RELOAD_MSG = 'Pool Filter was updated. Reload this page to keep using it.';
  let observer = null;
  let dead = false;

  const contextAlive = () => {
    try {
      return Boolean(chrome.runtime?.id);
    } catch {
      return false;
    }
  };

  const shutdown = () => {
    if (dead) return;
    dead = true;
    ready = false;
    observer?.disconnect();
    window.removeEventListener('popstate', schedule);
    stopWatch();
  };

  const isInvalidated = (err) => !contextAlive() || /context invalidated/i.test(err?.message || '');

  const withContext = async (fn, { quiet = false } = {}) => {
    if (!contextAlive()) {
      shutdown();
      if (!quiet) toast(RELOAD_MSG);
      return null;
    }
    try {
      return await fn();
    } catch (err) {
      if (!isInvalidated(err)) throw err;
      shutdown();
      if (!quiet) toast(RELOAD_MSG);
      return null;
    }
  };

  const backfillSlugs = (rows) => withContext(() => doBackfill(rows), { quiet: true });

  const doBackfill = async (rows) => {
    backfillPending = false;
    const fresh = await MPSF.load();
    let changed = false;
    for (const [row, slug] of rows) {
      const { name } = nameIn(row, slug);
      for (const e of fresh.blocked) {
        if (!e.slug && MPSF.norm(e.name) === MPSF.norm(name)) {
          e.slug = slug;
          changed = true;
        }
      }
    }
    if (changed) await MPSF.save({ blocked: fresh.blocked });
  };

  let toastEl = null;
  let toastTimer = 0;
  const toast = (message, actionLabel, action) => {
    toastEl?.remove();
    clearTimeout(toastTimer);
    toastEl = document.createElement('div');
    toastEl.className = 'mpsf-ui mpsf-toast';
    toastEl.setAttribute('role', 'status');
    const text = document.createElement('span');
    text.textContent = message;
    toastEl.append(text);
    if (actionLabel && action) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mpsf-link mpsf-link--invert';
      btn.textContent = actionLabel;
      btn.addEventListener('click', async () => {
        await action();
        toastEl?.remove();
      });
      toastEl.append(btn);
    }
    document.body.append(toastEl);
    toastTimer = setTimeout(() => toastEl?.remove(), 8000);
  };

  const toggleSeller = (slug, name) =>
    withContext(async () => {
      const fresh = await MPSF.load();
      const before = fresh.blocked;
      const undo = () => withContext(() => MPSF.save({ blocked: before }));
      if (MPSF.find(before, slug, name)) {
        revealed.delete(slug);
        await MPSF.save({ blocked: before.filter((e) => !MPSF.matches(e, slug, name)) });
        toast(`${name} is no longer hidden.`, 'Undo', undo);
      } else {
        await MPSF.save({ blocked: [...before, { slug, name }] });
        toast(`Hid ${name}.`, 'Undo', undo);
      }
    });

  const findSellersButton = () =>
    [...document.querySelectorAll('button')].find(
      (b) => !b.classList.contains('mpsf-ui') && /^sellers\s*&\s*shipping options$/i.test(b.textContent.trim())
    );
  const findSellersDialog = () =>
    [...document.querySelectorAll('[role="dialog"]')].find((d) => /sellers\s*&\s*shipping options/i.test(d.textContent));
  const findSearch = () => document.querySelector('input[aria-label="Search stores"]');
  const findCheckbox = (name) => {
    const want = MPSF.norm(name);
    return [...document.querySelectorAll('[role="checkbox"][aria-label^="Select "]')].find(
      (b) => MPSF.norm(b.getAttribute('aria-label').slice(7)) === want
    );
  };

  const setInputValue = (input, value) => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };

  const openPicker = async (dialog) => {
    if (findSearch()) return findSearch();
    const trigger = [...dialog.querySelectorAll('button')].find((b) => /select sellers|sellers? selected/i.test(b.textContent));
    if (!trigger) return null;
    trigger.click();
    let search = await waitFor(findSearch, 800);
    if (!search) {
      trigger.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerType: 'mouse' }));
      search = await waitFor(findSearch, 1500);
    }
    return search;
  };

  const closeDialog = async () => {
    const search = findSearch();
    if (search) {
      search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await sleep(200);
    }
    for (let i = 0; i < 2; i++) {
      const dlg = findSellersDialog();
      if (!dlg) return;
      const close = [...dlg.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Close');
      close?.click();
      if (await waitFor(() => !findSellersDialog(), 1000)) return;
    }
  };

  const summarize = (mode, added, missing) => {
    const verb = mode === 'include' ? 'Limited the optimizer to' : 'Excluded';
    let msg = added.length
      ? `${verb} ${added.length} seller${added.length === 1 ? '' : 's'}.`
      : `No sellers ${mode === 'include' ? 'included' : 'excluded'}.`;
    if (missing.length) msg += ` Not found: ${missing.join(', ')}.`;
    return msg;
  };

  const isOptimizerLoading = () =>
    [...document.querySelectorAll('button')].some((b) => /^loading\b/i.test(b.textContent.trim()));

  const sellerBadgeCount = () => {
    const row = findSellersButton()?.parentElement;
    if (!row) return null;
    const m = row.textContent.match(/(\d+)\s+sellers?\s+(?:excluded|included)/i);
    return m ? Number(m[1]) : 0;
  };

  const waitForIdle = async () => !isOptimizerLoading() || Boolean(await waitFor(() => !isOptimizerLoading(), 15000));

  const selectSellers = async (mode, list) => {
    let dialog = findSellersDialog();
    if (!dialog) {
      findSellersButton()?.click();
      dialog = await waitFor(findSellersDialog);
    }
    if (!dialog) throw new Error('The sellers dialog did not open.');

    const radio = dialog.querySelector(`[role="radio"][data-value="${mode}"]`);
    if (!radio) throw new Error('Could not find the Exclude/Include switch.');
    if (radio.getAttribute('aria-checked') !== 'true') {
      radio.click();
      await waitFor(() => radio.getAttribute('aria-checked') === 'true', 1500);
    }

    if (state.settings.optimizerReplace) {
      const clear = [...dialog.querySelectorAll('a, button')].find((el) => /^clear seller selection$/i.test(el.textContent.trim()));
      if (clear) {
        clear.click();
        await sleep(250);
      }
    }

    const added = [];
    const missing = [];
    if (list.length) {
      const search = await openPicker(dialog);
      if (!search) throw new Error('Could not open the seller picker.');
      for (const s of list) {
        setInputValue(search, s.name);
        const box = await waitFor(() => findCheckbox(s.name), 2500);
        if (!box) {
          missing.push(s.name);
          continue;
        }
        if (box.getAttribute('aria-checked') !== 'true') {
          box.click();
          await waitFor(() => findCheckbox(s.name)?.getAttribute('aria-checked') === 'true', 1200);
        }
        added.push(s.name);
      }
      setInputValue(search, '');
    }
    await closeDialog();
    return { added, missing };
  };

  const confirmApplied = async (expected) => {
    const ok = (n) => (state.settings.optimizerReplace ? n === expected : n >= expected);
    return Boolean(await waitFor(() => ok(sellerBadgeCount()), 2000));
  };

  let watchTimer = 0;
  const stopWatch = () => {
    clearInterval(watchTimer);
    document.removeEventListener('pointerdown', onUserInput, true);
    document.removeEventListener('keydown', onUserInput, true);
  };
  const onUserInput = (e) => {
    if (e.isTrusted) stopWatch();
  };
  const watchForReset = (expected) => {
    stopWatch();
    if (!expected) return;
    const until = Date.now() + 10000;
    document.addEventListener('pointerdown', onUserInput, true);
    document.addEventListener('keydown', onUserInput, true);
    watchTimer = setInterval(() => {
      if (!onOptimizer() || Date.now() > until) {
        stopWatch();
        return;
      }
      if (applying || findSellersDialog()) return;
      if (sellerBadgeCount() === 0) {
        stopWatch();
        applyOptimizer({ isRetry: true });
      }
    }, 500);
  };

  const applyOptimizer = async ({ isRetry = false } = {}) => {
    if (!onOptimizer()) return { ok: false, message: 'Open the Mana Pool cart optimizer first.' };
    if (applying) return { ok: false, message: 'Already applying your seller list.' };
    applying = true;
    const mode = state.settings.optimizerMode;
    const list = listFor();
    try {
      if (!(await waitFor(findSellersButton, 8000))) throw new Error('Could not find “Sellers & shipping options” on this page.');
      if (!(await waitForIdle())) throw new Error('The optimizer is still loading. If your cart is empty, add cards first.');
      let result = await selectSellers(mode, list);
      let ok = await confirmApplied(result.added.length);
      if (!ok) {
        await waitForIdle();
        result = await selectSellers(mode, list);
        ok = await confirmApplied(result.added.length);
      }
      let message = summarize(mode, result.added, result.missing);
      if (isRetry) message = `Mana Pool reset your seller list, so it was re-applied. ${message}`;
      if (!ok) message += ' Mana Pool did not confirm the change; open “Sellers & shipping options” to check.';
      toast(`Pool Filter: ${message}`);
      if (ok && !isRetry) watchForReset(result.added.length);
      return { ok, message, added: result.added, missing: result.missing };
    } catch (err) {
      const message = err?.message || String(err);
      toast(`Pool Filter: ${message}`);
      return { ok: false, message };
    } finally {
      applying = false;
    }
  };

  const syncOptimizerButton = () => {
    const existing = document.querySelector('.mpsf-opt-row');
    if (!onOptimizer()) {
      stopWatch();
      existing?.remove();
      return;
    }
    const anchor = findSellersButton();
    const anchorRow = anchor?.parentElement;
    if (!anchorRow) return;
    let row = existing;
    if (!row) {
      row = document.createElement('div');
      row.className = 'mpsf-ui mpsf-opt-row';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `${anchor.className} mpsf-opt-btn`;
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        applyOptimizer();
      });
      row.append(btn);
    }
    if (anchorRow.nextElementSibling !== row) anchorRow.after(row);
    const btn = row.firstElementChild;
    const n = listFor().length;
    const label = `Apply saved ${state.settings.optimizerMode === 'include' ? 'include' : 'exclude'} list (${n})`;
    if (btn.textContent !== label) btn.textContent = label;
    btn.disabled = n === 0 && !state.settings.optimizerReplace;
  };

  const maybeAutoApply = () => {
    if (!onOptimizer() || optimizerAutoDone || !state.settings.optimizerAuto || !listFor().length) return;
    if (!findSellersButton()) return;
    optimizerAutoDone = true;
    applyOptimizer();
  };

  let scheduled = false;
  const schedule = () => {
    if (!ready || scheduled) return;
    scheduled = true;
    requestAnimationFrame(tick);
  };
  const tick = () => {
    scheduled = false;
    if (!contextAlive()) {
      shutdown();
      return;
    }
    if (location.pathname !== lastPath) {
      lastPath = location.pathname;
      revealed.clear();
      revealAll = false;
      optimizerAutoDone = false;
    }
    scan();
    syncOptimizerButton();
    maybeAutoApply();
  };

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg?.type === 'mpsf:apply') {
      applyOptimizer().then(sendResponse);
      return true;
    }
    if (msg?.type === 'mpsf:status') {
      sendResponse({ onOptimizer: onOptimizer(), path: location.pathname });
    }
    return false;
  });

  chrome.storage.onChanged.addListener((_changes, area) => {
    if (area !== 'sync') return;
    withContext(async () => {
      state = await MPSF.load();
      schedule();
    }, { quiet: true });
  });

  withContext(async () => {
    state = await MPSF.load();
    ready = true;
    observer = new MutationObserver(schedule);
    observer.observe(document.documentElement, { childList: true, subtree: true });
    window.addEventListener('popstate', schedule);
    schedule();
  }, { quiet: true });
})();
