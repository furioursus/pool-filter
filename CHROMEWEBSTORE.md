# Chrome Web Store Listing — Pool Filter

> Last Updated: 2026-12-01

Everything the Chrome Web Store developer dashboard asks for, ready to paste. Version 0.2.0 was submitted on 2026-12-01 and is awaiting review. Chrome doesn't let extensions script the dashboard, so submissions there are done by hand.

## Store Listing

**Extension Name**

Pool Filter

**Short Description** (manifest `description`, 123 of 132 characters)

Hide or minimize chosen sellers on Mana Pool listings, and re-apply your seller exclude/include list in the cart optimizer.

**Detailed Description** (plain text; the store strips markdown)

```text
Pool Filter hides the Mana Pool sellers you don't want to buy from, on every card page, and keeps them out of the cart optimizer too.

FEATURES
• Click the eye next to any seller's name to hide them everywhere on Mana Pool
• Choose how hidden sellers look: a thin "Hidden seller" bar you can expand, or gone completely with a small counter to bring them back
• Undo right away if you clicked the wrong seller
• Manage your whole list in the toolbar menu: remove sellers, or add them by store name
• Apply your list to the cart optimizer's seller settings in one click, as an exclude list or as an "only these sellers" list
• Optionally applies your list every time you open the optimizer, and re-applies it if the optimizer resets it
• Back up your list to a file and restore it in another browser

HOW TO USE
1. Open any card page on manapool.com
2. Click the small eye next to a seller's name to hide them
3. In your cart, open the optimizer and click "Apply saved exclude list"
4. Change how hidden sellers look, or edit your list, from the Pool Filter icon in your toolbar

GOOD TO KNOW
• Search results and "lowest price" summaries may still include hidden sellers.
• Pool Filter never adds to your cart, checks out or buys anything. Always check your cart before you pay.

PRIVACY
Pool Filter doesn't collect, sell or share any data. It saves your seller lists and settings in your browser, and nothing is sent to the developer or anyone else. No analytics, no tracking, no server.

PERMISSIONS
• "Read and change your data on manapool.com": lets Pool Filter hide sellers on Mana Pool pages and set the optimizer's seller options. It works on no other site.
• Storage: remembers your seller lists and settings.

Pool Filter is an unofficial, fan-made tool. It isn't made, endorsed or supported by Mana Pool.

SUPPORT
Found a bug or have an idea? Open an issue at https://github.com/furioursus/pool-filter/issues
```

**Category** — christopher's choice, set in the dashboard at submission. **Shopping** was suggested, since it's for buying cards; **Tools** also fits.

**Single Purpose**

Lets shoppers filter out chosen sellers on Mana Pool: hidden on card listings, and excluded from the cart optimizer.

**Primary Language**

English (United States)

## Graphics & Assets

All files are in `store-assets/`. Rebuild them with `node scripts/store-assets.js --write`.

| Asset | Dimensions | Status | Filename |
|-------|-----------|--------|----------|
| Store Icon | 128×128 PNG | ✅ Ready | `icons/icon-128.png` |
| Screenshot 1 | 1280×800 | ✅ Ready | `store-assets/screenshot-1-listings.png` |
| Screenshot 2 | 1280×800 | ✅ Ready | `store-assets/screenshot-2-popup.png` |
| Screenshot 3 | 1280×800 | ✅ Ready | `store-assets/screenshot-3-optimizer.png` |
| Small Promo Tile | 440×280 | ✅ Ready | `store-assets/promo-small.png` |
| Marquee Promo Tile | 1400×560 | ✅ Ready | `store-assets/promo-marquee.png` |

### Screenshot Notes

- **1, listings:** a card page with two sellers minimized to "Hidden seller" bars, eye buttons next to every seller, and the Undo message after hiding a third.
- **2, popup:** the toolbar menu with three hidden sellers, the display choice and the optimizer settings.
- **3, optimizer:** the "Apply saved exclude list" button under Sellers & shipping options, and the confirmation message.

Screenshots run the real extension code on mock pages with made-up seller names. They show no Mana Pool logos and no real sellers.

## Permissions Justification

| Permission | Type | Justification |
|------------|------|---------------|
| `storage` | permissions | Saves the user's hidden-seller list, preferred-seller list and settings (how hidden sellers look, exclude or include mode, auto-apply and replace choices). Nothing else is stored. |
| `https://manapool.com/*` | host_permissions | Pool Filter's only job is filtering sellers on Mana Pool. Its content script runs on manapool.com to find seller listings, hide or minimize the ones on the user's list, and add the eye button that hides a seller. On the cart optimizer page it sets the optimizer's own seller options to match the list when the user clicks Apply (or automatically, if the user turned that on). It never adds to the cart, checks out or buys anything, and runs on no other site. |

**Remote code:** none. All code ships in the package, and the extension makes no network requests of its own.

## Privacy & Data Use

### Data Collection

**Does the extension collect user data?** No.

The dashboard's data types all stay unchecked. For reviewers:

- **Website content:** the extension reads seller names on the Mana Pool page in front of the user to decide what to hide. Nothing is sent to the developer or any third party.
- **Settings sync:** the seller lists and settings are saved in browser extension storage, which Chrome syncs through the user's Google account when Chrome sync is on. They're public store names chosen by the user, not personal data, and they aren't sent to the developer.

### Data Use Certification

- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes

## Privacy Policy

**Privacy Policy URL**

https://github.com/furioursus/pool-filter/blob/main/PRIVACY.md

## Distribution

- **Visibility** — christopher's choice, set in the dashboard at submission: Public (findable in the store) or Unlisted (only people with the link).
- **Regions** — All regions.
- **Price** — Free.

## Developer Info

- **Publisher Name** — same as Pool Deck's listing.
- **Contact Email** — same as Pool Deck's listing.
- **Support URL** — https://github.com/furioursus/pool-filter/issues
- **Homepage URL** — https://github.com/furioursus/pool-filter
- **Official URL** — blank. It only offers domains verified in Google Search Console.
- **Mature content** — off.

## Package

- Build the upload with `node scripts/package-extension.js --write`. It writes `dist/pool-filter-v<version>.zip` containing only what Chrome runs: the manifest, scripts, styles, popup and icon PNGs.
- The packaged manifest drops the Firefox-only `browser_specific_settings` key, which Chrome would flag as unrecognized.
- Each upload needs a higher `version` in `manifest.json` than the last published one.

## Version History

| Version | Date | Changes | Status |
|---------|------|---------|--------|
| 0.2.0 | 2026-11-30 | First store release: hide or minimize sellers on card pages, manage the list, apply it to the cart optimizer, back up and restore. | Submitted 2026-12-01, awaiting review |
| 0.2.1 | 2026-12-01 | Plain-language README for everyday users. No change to how the add-on works. | GitHub only; not uploaded to the store |

## Review Notes

### Test instructions

Leave Credentials blank; Mana Pool needs no account for this. Paste this into Additional instructions (430 of 500 characters):

```text
No account needed. Open https://manapool.com/card/c21/263/sol-ring and click the small eye icon next to any seller's name: the listing collapses to a "Hidden seller" bar and an Undo message appears. The toolbar popup lists hidden sellers. For the optimizer, add any card to the cart, open https://manapool.com/optimizer and click "Apply saved exclude list" under "Sellers & shipping options". The extension sends no data anywhere.
```

### Known Issues / Limitations

- Search results and "lowest price" summaries may still include hidden sellers.
- The optimizer part depends on Mana Pool's page layout; if Mana Pool changes it, Apply reports that it couldn't find the controls instead of failing silently.

### Rejection History

None yet.
