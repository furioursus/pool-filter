# Firefox Add-ons Listing — Pool Filter

> Last Updated: 2026-11-30

Everything addons.mozilla.org (AMO) asks for when submitting Pool Filter, ready to paste. Listing copy is shared with [CHROMEWEBSTORE.md](CHROMEWEBSTORE.md) wherever the two stores ask the same thing. Items marked **Decision** are christopher's.

## Package

- Build the upload with `node scripts/package-extension.js --firefox --write`. It writes `dist/pool-filter-firefox-v<version>.zip`, which keeps the Firefox settings the Chrome package strips.
- `npx web-ext lint --source-dir <unzipped package>` runs the same checks AMO does. Version 0.2.0 passed with 0 errors, 0 notices and 0 warnings (web-ext 10.8.0).
- **Add-on ID:** `pool-filter@furioursus.dev`, matching Pool Deck's. It can never change once published.
- **Data collection:** declared in the manifest as `"required": ["none"]`, which Mozilla has required of every new add-on since 2025-11-03. That key needs Firefox 140 or later on desktop and 142 or later on Android, so those are the minimum versions.
- Each upload needs a higher `version` in `manifest.json` than the last one AMO accepted.

## Submission answers

| Question | Answer |
|----------|--------|
| How to distribute | On this site (listed on addons.mozilla.org) |
| Compatible applications | Firefox (desktop). Leave Firefox for Android unticked until it's been tested there. |
| Source code needed? | No. The package is the source as written, with no minifying, bundling or transpiling. |

## Listing

**Name:** Pool Filter

**Add-on URL:** `pool-filter` (addons.mozilla.org/firefox/addon/pool-filter/)

**Summary** (shown in search results, max 250 characters)

```text
Hide the Mana Pool sellers you don't want to buy from, on every card page, and keep them out of the cart optimizer with one click.
```

**Description:** paste the block under "Detailed Description" in [CHROMEWEBSTORE.md](CHROMEWEBSTORE.md). It reads the same in Firefox. AMO's install prompt words the permission as "Access your data for manapool.com", so if you want an exact match, change the PERMISSIONS line to say that.

**Categories** — **Decision.** Suggested: Shopping.

**Support website:** https://github.com/furioursus/pool-filter/issues

**Support email** — **Decision.** Optional; shown publicly.

**License:** MIT License

**Privacy policy:** AMO wants the policy text itself, not a link. Paste the contents of [PRIVACY.md](PRIVACY.md).

**Notes to reviewer**

```text
No build step: the uploaded files are the source as written. To test, open https://manapool.com/card/c21/263/sol-ring (no account needed) and click the small eye icon next to any seller's name; the listing collapses to a "Hidden seller" bar. The toolbar popup lists hidden sellers. On https://manapool.com/optimizer (with a card in the cart), "Apply saved exclude list" sets Mana Pool's own seller options. The extension only runs on manapool.com, never adds to the cart or checks out, and sends no data anywhere.
```

**Screenshots:** reuse `store-assets/screenshot-1-listings.png`, `screenshot-2-popup.png` and `screenshot-3-optimizer.png`. AMO accepts the 1280×800 size.

**Icon:** taken from the package (`icons/icon-128.png`); nothing to upload.

## Version History

| Version | Date | Changes | Status |
|---------|------|---------|--------|
| 0.2.0 | 2026-11-30 | First store release: hide or minimize sellers on card pages, manage the list, apply it to the cart optimizer, back up and restore. | Draft |

## Review Notes

- Firefox may ask the user to allow access to manapool.com after install. The README covers that.
- The full-page settings view (Backup & restore) opens as the add-on's options page in a tab.
