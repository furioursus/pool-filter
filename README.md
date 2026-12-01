# Pool Filter

A free browser extension for Chrome and Firefox that hides sellers you don't want to see on Mana Pool, and remembers which sellers to leave out when you use the cart optimizer. It also comes as a userscript for Tampermonkey or Violentmonkey.

## Download

1. On this repo's page, click the green **Code** button, then **Download ZIP**.
2. Unzip it somewhere you'll keep it, like your Documents folder. The browser loads the extension from that folder, so don't delete it.

## Install

**Chrome, Edge, or Brave**

1. Go to `chrome://extensions` and turn on **Developer mode** (top right).
2. Click **Load unpacked** and choose the unzipped folder.
3. Click the puzzle-piece icon in the toolbar and pin **Pool Filter**.

**Firefox** (version 140 or later)

1. Go to `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on…** and choose the `manifest.json` file inside the folder.
3. If nothing happens on manapool.com, open the extensions menu, click the add-on's gear icon, and allow it on manapool.com.

Firefox removes temporary add-ons when it restarts, so you'll need to load it again each time.

**Tampermonkey or Violentmonkey (any browser)**

1. Install [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/) if you don't have one.
2. In Chrome, Edge, or Brave, go to `chrome://extensions`, click **Details** on Tampermonkey (or Violentmonkey), and turn on **Allow User Scripts**. Without it, no userscripts run. On older browser versions that don't show this switch, turn on **Developer mode** (top right) instead. Firefox doesn't need this step.
3. Open [pool-filter.user.js](https://raw.githubusercontent.com/furioursus/pool-filter/main/pool-filter.user.js) and click **Install**.

The userscript checks this repo for updates on its own. You don't need the ZIP for it. Don't run it and the extension at the same time; if both are on, whichever loads first runs and the other stays out of the way.

## Hide a seller

1. Open any card page on Mana Pool.
2. Click the small eye icon next to a seller's name.
3. That seller is now hidden on every card page. Click **Undo** on the message that pops up if you change your mind.

To bring a seller back, click **Show** on their hidden listing, then click the orange eye next to their name. You can also remove them from the list in the extension's menu.

You can choose how hidden sellers look in the extension's menu (with the userscript, click the round Pool Filter button at the bottom left of any Mana Pool page, or choose **Pool Filter settings** from the Tampermonkey menu):

- **Minimize** shows a thin "Hidden seller" bar you can click to peek.
- **Hide completely** removes them, with a small counter in the corner if you want to see them again.

## Use it with the cart optimizer

1. Open your cart and click **Optimize price**.
2. Click **Apply saved exclude list** under "Sellers & shipping options".
3. Your hidden sellers are now excluded from the optimizer.

In the extension's menu you can also:

- Turn on **Apply automatically** so this happens every time you open the optimizer.
- Switch to **Only use preferred** to limit the optimizer to a list of sellers you trust.

## Good to know

- Your hidden sellers are saved in your browser and follow you to other computers signed in to the same browser account.
- The userscript saves its list in your userscript manager, separately from the extension.
- To move your list to a different browser, or between the extension and the userscript, open the extension's menu, click **Backup & restore…**, and export a file. The userscript's settings panel has the same buttons.
- Search results and "lowest price" summaries may still include hidden sellers.
- If a seller changes their store name, hide them again from a card page.

## Disclaimer

This is an unofficial, fan-made tool. It isn't made, endorsed, or supported by Mana Pool, and "Mana Pool" appears here only to say which site it works with. Please don't contact Mana Pool for help with it.

The extension and the userscript only change how manapool.com looks in your own browser and click the optimizer's seller settings for you. They never add to your cart, check out, or buy anything, and they don't collect or send your data anywhere. Your lists stay in your browser.

You use it at your own risk. It comes as is, with no guarantees, and I'm not responsible for missed deals, wrong orders, or anything else that happens while it's installed. Mana Pool can change their site at any time, which may break things, so always double-check your cart and optimizer settings before you check out. If something looks wrong, turn the extension off and open an issue on this repo.

## Development

- `shared.js` holds the storage and list logic, and `page.js` does everything on Mana Pool's pages: finding seller rows, hiding them, and driving the optimizer. `popup/settings.js` runs the settings panel. The extension adds `content.js` and `popup/popup.js` around them; the userscript adds `userscript/main.js`.
- `pool-filter.user.js` is generated, never edited by hand. After changing any of those files, `content.css`, `popup/popup.html`, `popup/popup.css` or the manifest's version, run `node scripts/build-userscript.js --write`. Without `--write` it only reports whether the file would change.
- `node --test test/shared.test.js` runs the tests, including ones that fail when `pool-filter.user.js` is out of date or the store package would miss a file the browser loads.
- Bump `version` in `manifest.json` for each release; the userscript takes its version from there, which is how Tampermonkey notices an update, and both stores reject an upload whose version isn't higher than the last.

### Store listings

- [CHROMEWEBSTORE.md](CHROMEWEBSTORE.md) and [FIREFOXADDONS.md](FIREFOXADDONS.md) hold everything the Chrome Web Store and addons.mozilla.org ask for: listing copy, permission justifications, privacy answers, reviewer notes and version history. Update them in the same change as anything they describe.
- [PRIVACY.md](PRIVACY.md) is the privacy policy both listings use.
- `node scripts/package-extension.js --write` builds `dist/pool-filter-v<version>.zip` for Chrome from an allowlist of the files the browser runs, with the Firefox-only manifest settings removed. Add `--firefox` to build `dist/pool-filter-firefox-v<version>.zip`, which keeps them.
- `node scripts/store-assets.js --write` renders the screenshots and promo tiles in `store-assets/` by running the real extension code on mock pages with made-up sellers. Re-run it when the popup or the on-page look changes.

Both scripts only report what they would do unless you add `--write`.

## License

Free to use, change, and share under the [MIT License](LICENSE).
