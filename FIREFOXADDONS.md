# Firefox Add-ons Listing — Pool Filter

> Last Updated: 2026-11-30

Everything addons.mozilla.org (AMO) asks for when submitting Pool Filter, ready to paste. Version 0.2.0 was submitted on 2026-11-30 and is awaiting review. Listing copy is shared with [CHROMEWEBSTORE.md](CHROMEWEBSTORE.md) wherever the two stores ask the same thing.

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
| Compatible applications | Firefox and Firefox for Android. AMO ticks Android and locks it, because the manifest declares `gecko_android`; it hasn't been tested on Android. |
| Source code needed? | No. The package is the source as written, with no minifying, bundling or transpiling. |

## Listing

**Name:** Pool Filter

**Add-on URL:** `pool-filter` (addons.mozilla.org/firefox/addon/pool-filter/)

**Summary** (shown in search results, max 250 characters)

```text
Hide the Mana Pool sellers you don't want to buy from, on every card page, and keep them out of the cart optimizer with one click.
```

**Description:** paste the block under "Detailed Description" in [CHROMEWEBSTORE.md](CHROMEWEBSTORE.md). The submitted copy changes the first PERMISSIONS line to quote AMO's install prompt, "Access your data for manapool.com", instead of Chrome's wording.

**Categories:** Shopping, Games & Entertainment (matching Pool Deck).

**Support website:** https://github.com/furioursus/pool-filter/issues

**Support email:** yo@firefoxextensions.furioursus.dev (shown publicly, same as Pool Deck).

**License:** MIT License

**Privacy policy:** AMO wants the policy text itself, not a link. Paste the contents of [PRIVACY.md](PRIVACY.md) as plain text, without the markdown `#` and `**` marks.

**Source code question:** answer No. The package has no build step; the generated userscript isn't in it.

**Notes to reviewer**

```text
No build step: the uploaded files are the source as written. To test, open https://manapool.com/card/c21/263/sol-ring (no account needed) and click the small eye icon next to any seller's name; the listing collapses to a "Hidden seller" bar. The toolbar popup lists hidden sellers. On https://manapool.com/optimizer (with a card in the cart), "Apply saved exclude list" sets Mana Pool's own seller options. The extension only runs on manapool.com, never adds to the cart or checks out, and sends no data anywhere.
```

**Screenshots:** upload `store-assets/screenshot-1-listings.png`, `screenshot-2-popup.png` and `screenshot-3-optimizer.png` under Edit Product Page → Images, after the version is submitted. AMO accepts the 1280×800 size. Captions: "Hide sellers on any card page with one click", "Manage your hidden sellers and settings", "Apply your list to the cart optimizer".

**Icon:** AMO doesn't take it from the package; the listing shows a default puzzle piece until `icons/icon-128.png` is uploaded in the same Images section.

## Version History

| Version | Date | Changes | Status |
|---------|------|---------|--------|
| 0.2.0 | 2026-11-30 | First store release: hide or minimize sellers on card pages, manage the list, apply it to the cart optimizer, back up and restore. | Submitted, awaiting review |
| 0.2.1 | 2026-12-01 | Plain-language README for everyday users. No change to how the add-on works. | GitHub only; not uploaded to the store |

## Review Notes

- Firefox may ask the user to allow access to manapool.com after install. The README covers that.
- The full-page settings view (Backup & restore) opens as the add-on's options page in a tab.
