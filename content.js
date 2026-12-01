(() => {
  'use strict';
  if (window.__mpsfLoaded || document.documentElement.dataset.poolFilter === 'userscript') return;
  window.__mpsfLoaded = true;
  document.documentElement.dataset.poolFilter = 'extension';

  const page = MPSF_PAGE({
    alive: () => {
      try {
        return Boolean(chrome.runtime?.id);
      } catch {
        return false;
      }
    },
    onChange: (cb) =>
      chrome.storage.onChanged.addListener((_changes, area) => {
        if (area === 'sync') cb();
      }),
  });

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg?.type === 'mpsf:apply') {
      page.applyOptimizer().then(sendResponse);
      return true;
    }
    if (msg?.type === 'mpsf:status') {
      sendResponse({ onOptimizer: page.onOptimizer(), path: location.pathname });
    }
    return false;
  });
})();
