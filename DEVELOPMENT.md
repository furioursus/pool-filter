# Developing Pool Filter

How the code is laid out, how to build the userscript and store packages, and where the store-listing notes live. The README is for users; this file is for anyone changing the code.

## Layout

- `shared.js` holds the storage and list logic, and `page.js` does everything on Mana Pool's pages: finding seller rows, hiding them, and driving the optimizer. `popup/settings.js` runs the settings panel.
- The extension adds `content.js` and `popup/popup.js` around them; the userscript adds `userscript/main.js`.
- If the extension and the userscript are both on, whichever loads first runs and the other stays out of the way.

## Userscript

- `pool-filter.user.js` is generated, never edited by hand. After changing any of the files above, `content.css`, `popup/popup.html`, `popup/popup.css` or the manifest's version, run `node scripts/build-userscript.js --write`. Without `--write` it only reports whether the file would change.
- Tampermonkey updates it from the `main` branch on GitHub, so a push is a release for userscript users.

## Tests

`node --test test/shared.test.js` runs the tests, including ones that fail when `pool-filter.user.js` is out of date or the store package would miss a file the browser loads.

## Releases

Bump `version` in `manifest.json` for each release. The userscript takes its version from there, which is how Tampermonkey notices an update, and both stores reject an upload whose version isn't higher than the last.

Tag each release `v<version>` (annotated) and publish a GitHub release for it with both store ZIPs from `dist/` attached, for people who install by hand.

## Store listings

- [CHROMEWEBSTORE.md](CHROMEWEBSTORE.md) and [FIREFOXADDONS.md](FIREFOXADDONS.md) hold everything the Chrome Web Store and addons.mozilla.org ask for: listing copy, permission justifications, privacy answers, reviewer notes and version history. Update them in the same change as anything they describe.
- [PRIVACY.md](PRIVACY.md) is the privacy policy both listings use.
- `node scripts/package-extension.js --write` builds `dist/pool-filter-v<version>.zip` for Chrome from an allowlist of the files the browser runs, with the Firefox-only manifest settings removed. Add `--firefox` to build `dist/pool-filter-firefox-v<version>.zip`, which keeps them.
- `node scripts/store-assets.js --write` renders the screenshots and promo tiles in `store-assets/` by running the real extension code on mock pages with made-up sellers. Re-run it when the popup or the on-page look changes.

Both scripts only report what they would do unless you add `--write`.
