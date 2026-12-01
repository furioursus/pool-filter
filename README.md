# Pool Filter

A free add-on for Chrome and Firefox that hides the Mana Pool sellers you don't want to buy from, and keeps them out of the cart optimizer too. It also works with Tampermonkey or Violentmonkey.

## Get it from a store

- **Chrome, Edge, or Brave:** [Chrome Web Store](https://chromewebstore.google.com/detail/kpblcgmckjbaifkehhchckecegbgbjjo)
- **Firefox** (version 140 or later): [Firefox Add-ons](https://addons.mozilla.org/firefox/addon/pool-filter/)

Both stores are still reviewing Pool Filter, so these links may not work yet. Until they do, install it by hand with the steps below.

## Download

To install by hand, you need the files first.

1. On this page, click the green **Code** button, then **Download ZIP**.
2. Unzip it somewhere you'll keep it, like your Documents folder. Don't delete the folder afterward, or the add-on stops working.

## Install by hand

**Chrome, Edge, or Brave**

1. Go to `chrome://extensions` and turn on **Developer mode** (top right).
2. Click **Load unpacked** and choose the unzipped folder.
3. Click the puzzle-piece icon in the toolbar and pin **Pool Filter**.

**Firefox** (version 140 or later)

1. Go to `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on…** and choose the `manifest.json` file inside the folder.
3. If nothing happens on manapool.com, open the extensions menu, click the add-on's gear icon, and allow it on manapool.com.

You'll need to load it again each time you restart Firefox.

**Tampermonkey or Violentmonkey (any browser)**

1. Install [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/) if you don't have one.
2. In Chrome, Edge, or Brave, go to `chrome://extensions`, click **Details** on Tampermonkey (or Violentmonkey), and turn on **Allow User Scripts**. If you don't see that switch, turn on **Developer mode** (top right) instead. Firefox doesn't need this step.
3. Open [pool-filter.user.js](https://raw.githubusercontent.com/furioursus/pool-filter/main/pool-filter.user.js) and click **Install**.

It updates itself, and you don't need the ZIP for it. Use either this or the add-on, not both.

## Hide a seller

1. Open any card page on Mana Pool.
2. Click the small eye icon next to a seller's name.
3. That seller is now hidden on every card page. Click **Undo** on the message that pops up if you change your mind.

To bring a seller back, click **Show** on their hidden listing, then click the orange eye next to their name. You can also remove them from your list in Pool Filter's menu.

Open Pool Filter's menu from its icon in your toolbar. With Tampermonkey or Violentmonkey, click the round Pool Filter button at the bottom left of any Mana Pool page instead. There you can choose how hidden sellers look:

- **Minimize** shows a thin "Hidden seller" bar you can click to peek.
- **Hide completely** removes them, with a small counter in the corner if you want to see them again.

## Use it with the cart optimizer

1. Open your cart and click **Optimize price**.
2. Click **Apply saved exclude list** under "Sellers & shipping options".
3. Your hidden sellers are now left out of the optimizer.

In Pool Filter's menu you can also:

- Turn on **Apply automatically** so this happens every time you open the optimizer.
- Switch to **Only use preferred** to limit the optimizer to a list of sellers you trust.

## Good to know

- Your list follows you to other computers signed in to the same browser account.
- The Tampermonkey version keeps its own list, separate from the add-on's.
- To move your list to another browser, open Pool Filter's menu, click **Backup & restore…**, and export a file. Import that file on the other side.
- Search results and "lowest price" summaries may still show hidden sellers.
- If a seller changes their store name, hide them again from a card page.

## Disclaimer

This is an unofficial, fan-made tool. It isn't made, endorsed, or supported by Mana Pool, and "Mana Pool" appears here only to say which site it works with. Please don't contact Mana Pool for help with it.

Pool Filter never adds to your cart, checks out, or buys anything, and it doesn't collect or share your data. Your lists stay with you.

You use it at your own risk. It comes as is, with no guarantees, and I'm not responsible for missed deals, wrong orders, or anything else that happens while it's installed. Mana Pool can change their site at any time, which may break things, so always double-check your cart before you check out. If something looks wrong, turn Pool Filter off and open an issue on this page.

## License

Free to use, change, and share under the [MIT License](LICENSE). Building or changing Pool Filter? See [DEVELOPMENT.md](DEVELOPMENT.md).
