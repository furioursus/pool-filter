(async () => {
  'use strict';
  const full = Boolean(await chrome.tabs.getCurrent?.());
  document.body.classList.toggle('full', full);

  await MPSF_SETTINGS(document, {
    full,
    openFull: () => chrome.runtime.openOptionsPage(),
    applyNow: async () => {
      try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (!tab?.id) throw new Error('no tab');
        const res = await chrome.tabs.sendMessage(tab.id, { type: 'mpsf:apply' });
        return res?.message || 'Done.';
      } catch {
        return 'Open manapool.com/optimizer in the current tab, then try again.';
      }
    },
    onChange: (cb) =>
      chrome.storage.onChanged.addListener((_c, area) => {
        if (area === 'sync') cb();
      }),
  });
})();
