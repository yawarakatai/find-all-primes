# For the public page

What was added so that the game can be put in front of strangers (2026-12-05), and what is still open.

## A hidden tab

- **Before:** the game stopped in a hidden tab. A hidden tab gets no frames, and a frame was cut to 0.25 s, so an hour in another tab was a quarter of a second of play.
- **Now:** the time that went by is owed and paid back in steps of 0.1 s. A frame spends at most 10 ms on it, so the page does not freeze on coming back; it runs fast until it has caught up. While hidden, a timer does the same once a second (browsers slow the timers of hidden tabs to one a second, later to one a minute, which is why the time is owed and not ticked).
- **The clear time counts the time away.** Otherwise leaving the tab would be the fastest way to play. Time with the tab closed is not counted and nothing happens in it: there is no offline progress.
- **A hidden tab is silent.** Sound is off while `document.hidden`. If the game is cleared while hidden, the finale (sound, banner, the view drawing back) waits until the tab is seen again.
- **While catching up, only lasting events are handled** (`stage`, `win`, `sieve`, `ready`): pops, ticker lines and sounds for work nobody watched are dropped. They would be thousands in one frame.
- **On coming back after more than 10 s** a toast says how long the game went on without the player.

### Why steps of 0.1 s

A tick may do 300,000 divisions at most, so that a large farm cannot freeze the page. Measured with a greedy bot (`sim.js`'s, with the tick timed):

| step | clear time | work asked for a second, at most | a tick in the last stage, mean / worst |
| --- | --- | --- | --- |
| 1/60 s | 36.0 min | 1,568,335 | 0.9 ms / 28 ms |
| 0.1 s | 36.0 min | 1,568,335 | 5.5 ms / 103 ms |
| 0.25 s | 36.4 min | 1,568,335 | 12.7 ms / 175 ms |

At 0.25 s the cap is 1.2 million a second, below what the last stage asks for, and the game is slower than in the foreground. At 0.1 s (3 million) it is the same as at 60 frames a second. Up to stage 12 a 0.1 s tick takes under 0.05 ms, so a minute away is caught up in under 30 ms there; in the last stage a minute away takes about 3 s of work, spread over frames.

## Touch

- **Two fingers move and zoom the board.** The number between the fingers stays between them. Until every finger is up, the one left down neither digs nor clicks.
- **A mark button** (lower right, only where there is a touch screen: `any-pointer: coarse`) turns mark mode on: a tap marks a number as composite or takes the mark off, and a drag moves the board from any cell. A long press could not be used for marks, as it already means "keep dividing".
- The texts that said "right-click" now also name the button.
- **Known:** the first finger of a pinch that lands on an open number divides it once, as any press does.

## The rest

- **Lost WebGL context:** the canvas now asks for its context back and builds everything again (`initGL`), with the whole state. Before, the board stayed black until a reload.
- **Best time:** kept in `localStorage` (`pi-best`), apart from the save, so "start over" keeps it. It is shown in the settings, beside the clear time when that is slower, and in the banner when beaten. A game that was already cleared sets it when opened.
- **Link preview:** a description, `og:title`, `og:description`, and an icon (`favicon.svg`: the first 49 numbers on the spiral). `og.png` (1200 × 630) is a candidate picture: the finished board at four pixels a number with the title over it.

## Verified (2026-12-05, headless Chromium, synthetic events)

- 600 s away: the game went on 601.5 s within 1.5 s of real time (67 frames), and the ticker got no lines.
- Hidden for 11 s (with `document.hidden` faked): the timer moved the game 11.0 s; the toast on return read "離れていた 0:11 のあいだも進みました".
- Mark mode: a tap marks an open number without dividing it; a second tap unmarks.
- Two fingers twice as far apart: scale × 2.000, the point between them unmoved; both moved together: the board follows; the finger left down moves nothing; the next touch drags again.
- Context lost with `WEBGL_lose_context`, numbers settled meanwhile, restored: no GL error, and the screenshot shows the board with those numbers.
- Best time: first clear, slower clear, faster clear each show the right text and store the right value.
- `sim.js` still clears in 36.0 min; the earlier checks of the notes and photo mode give what they gave before this change.

## Not verified

- **Nothing was tried on a phone or tablet.** Touch was tested with made-up pointer events only: whether a pinch feels right, whether the buttons are large enough, how the narrow layout holds.
- A really hidden tab (the test faked `document.hidden`), and how a browser that freezes or discards hidden tabs behaves.
- How the link preview looks on any service.

## The collection folds away

On a phone the panel is under half the screen, and the collection of special primes in the header pushed every upgrade out of sight (seen by the author on a phone). It now has a header line that folds it. Folded is the default on a screen under 700 px wide; what the player chose last is kept (`pi-strip`). Checked in a 390 px wide frame: folded from the start, with the first upgrade in view.

## Decided by the author (2026-12-05)

- **The line the game goes by:** "すべての素数を見つけてください" ("Find all the primes"). It is in the description and on `og.png`, which lost its "= ?". π(32,452,843) stays as the title.
- **Feedback** goes to the repository's issues. **Credit:** yawarakatai (in the settings).
- **No licence.** The source can be read; no right to reuse it is granted.

- **The address:** https://find-all-primes.yawarakatai.com/ , and the repository `yawarakatai/find-all-primes`. `og:url`, `og:image`, `twitter:card`, a canonical link and the link to the issues (in the settings) are in the page. Neither address existed when they were written, so nothing was fetched from them.

## Hosting

- **Cloudflare Workers with static assets, deployed by a push to `main`.** `wrangler.jsonc` serves `public/` only and claims the domain, so the DNS record is made by the deploy. Pages was the first plan; the dashboard now leads to Workers, which serves a static site as well.
- Workers Builds is connected to the repository and runs `npx wrangler deploy` (since 2026-12-05). Checked with the first build: it took about half a minute, and the served `index.html` and `logic.js` were the same as in the repository.
- The push before that started no build: GitHub had made no check suite for Cloudflare's app on it, so the app most likely had no access to the repository yet. A later push was enough.
- By hand, if needed: `nix shell nixpkgs#wrangler -c wrangler deploy` (after `wrangler login` once).
