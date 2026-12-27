# Store listing for the extension

What to type into the Chrome Web Store and Firefox Add-ons forms. Build the zip with `npm run build:extension`.

## Both stores

**Name**

Eloholic: free game review

**Summary** (112 characters; Chrome allows 132)

Adds a Review on Eloholic button to your chess.com and lichess games: every move labelled, free, no daily limit.

**Description**

```
Review any chess.com or lichess game on Eloholic with one click.

Open a game you played and a "Review on Eloholic" button shows in the corner of the page. Click it and the game opens in Eloholic's review in a new tab:

- Every move labelled: Brilliant, Great, Best, Excellent, Good, Book, Inaccuracy, Mistake, Miss, Blunder
- Accuracy for both players and an estimated rating for the game
- A guided review that stops on your mistakes and lets you retry them
- Free, with no account and no daily limit

It works on chess.com game pages, including games against chess.com's bots, and on lichess game pages. The x next to the button hides it for that game.

The review runs in your browser, on your device. The extension has no settings, asks for no permissions beyond showing the button on chess.com and lichess.org, and does nothing until you click.

Eloholic is open source (AGPL-3.0): https://github.com/isharghura/eloholic
Eloholic is not affiliated with chess.com or lichess.
```

**Pictures** (in `docs/store`)

- `1-button.png` (1280×800): the button on a lichess game page. The game is one between two lichess bots, so no person's name is shown.
- `2-review.png` (1280×800): the review that game opens.
- Icon: `extension/icons/icon-128.png`.

**Website**: https://eloholic.pages.dev

**Support**: https://github.com/isharghura/eloholic/issues

## Chrome Web Store

- **Category**: pick the closest to a chess tool. The list wasn't checked when this was written.
- **Language**: English
- **Single purpose**: Adds a button to chess.com and lichess game pages that opens that game in Eloholic's game review.
- **Host permission justification**: The extension's script runs on www.chess.com and lichess.org to recognise game pages by their address and show the button there. On chess.com it reads the two usernames beside the board, and for a game against a chess.com bot the moves on the board, so the review can find or rebuild the game. It reads nothing else.
- **Remote code**: No. All code is in the package.
- **Data usage**: see below before ticking anything.
- **Privacy policy**: https://github.com/isharghura/eloholic#privacy

## Firefox Add-ons

- **Categories**: Games & Entertainment
- **Licence**: GNU Affero General Public License v3.0. If the form doesn't list it, choose a custom licence and link the repo's `LICENSE`.
- **Source code**: not needed. The files in the zip are the source, with no build step or minifying.
- **Data collection**: `manifest.json` declares none (`data_collection_permissions`), a declaration Firefox requires of new add-ons. See Data answers below.
- **Notes to the reviewer**:

```
The add-on has two plain scripts and no build step.

To test: open any finished game on lichess, for example https://lichess.org/game/xvjfHzSa. A "Review on Eloholic" button shows at the bottom right. Clicking it opens https://eloholic.pages.dev/open#site=lichess&id=xvjfHzSa in a new tab.

What the add-on handles: the page's address, on chess.com the two usernames shown beside the board, and for a game against a chess.com bot the moves on the board (page.js reads those in the page's own world). It keeps none of it. On a click it puts the game's id, those usernames and, for a bot game, the moves after the # of the link it opens, so they are not part of the request for the page. The page then downloads that one game from chess.com's or lichess's public API in the user's browser. If the browser can't reach chess.com's API directly, that download goes through a small proxy on eloholic.pages.dev.

The add-on makes no network requests of its own and has no storage.
```

## Data answers

The extension itself sends nothing and stores nothing. What it reads from the page (the game's id, on chess.com two usernames, a bot game's moves) only goes into the link you click, after the `#`.

What happens next is the website's doing, and both stores may count it:

- The site downloads the game from chess.com's or lichess's public API, so the game's id or the usernames go to the site the game came from. When a browser can't reach chess.com, that request goes through the proxy on eloholic.pages.dev.
- The review opens at an address that holds the game's id, and the site's page counter (Cloudflare Web Analytics) records page addresses.

If a store's form asks whether the extension collects "website content", the careful answer is yes, to open the game the user asked for, never sold or used for anything else. If the game's id is kept out of the page counter first, the answer for Firefox's "none" is on firmer ground.
