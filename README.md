# Mana Pool Seller Filter

A free browser extension for Chrome and Firefox that hides sellers you don't want to see on Mana Pool, and remembers which sellers to leave out when you use the cart optimizer.

## Download

1. On this repo's page, click the green **Code** button, then **Download ZIP**.
2. Unzip it somewhere you'll keep it, like your Documents folder. The browser loads the extension from that folder, so don't delete it.

## Install

**Chrome, Edge, or Brave**

1. Go to `chrome://extensions` and turn on **Developer mode** (top right).
2. Click **Load unpacked** and choose the unzipped folder.
3. Click the puzzle-piece icon in the toolbar and pin **Mana Pool Seller Filter**.

**Firefox**

1. Go to `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on…** and choose the `manifest.json` file inside the folder.
3. If nothing happens on manapool.com, open the extensions menu, click the add-on's gear icon, and allow it on manapool.com.

Firefox removes temporary add-ons when it restarts, so you'll need to load it again each time.

## Hide a seller

1. Open any card page on Mana Pool.
2. Click the small eye icon next to a seller's name.
3. That seller is now hidden on every card page. Click **Undo** on the message that pops up if you change your mind.

To bring a seller back, click **Show** on their hidden listing, then click the orange eye next to their name. You can also remove them from the list in the extension's menu.

You can choose how hidden sellers look in the extension's menu:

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
- To move your list to a different browser, open the extension's menu, click **Backup & restore…**, and export a file.
- Search results and "lowest price" summaries may still include hidden sellers.
- If a seller changes their store name, hide them again from a card page.

## Disclaimer

This is an unofficial, fan-made tool. It isn't made, endorsed, or supported by Mana Pool, and "Mana Pool" appears here only to say which site it works with. Please don't contact Mana Pool for help with it.

The extension only changes how manapool.com looks in your own browser and clicks the optimizer's seller settings for you. It never adds to your cart, checks out, or buys anything, and it doesn't collect or send your data anywhere. Your lists stay in your browser.

You use it at your own risk. It comes as is, with no guarantees, and I'm not responsible for missed deals, wrong orders, or anything else that happens while it's installed. Mana Pool can change their site at any time, which may break things, so always double-check your cart and optimizer settings before you check out. If something looks wrong, turn the extension off and open an issue on this repo.

## License

Free to use, change, and share under the [MIT License](LICENSE).
