# Hard mode

The game has two modes: normal (the incremental game) and hard. In the hard mode there are no tools, no shop and no points. Starting from 2, the player presses the next prime, then the next, by eye and by head; the first mistake ends the run. The score is π(n) = k: k primes in a row, n the last one.

## Decided by the author (2026-12-05)

- **The names are ノーマルモード / ハードモード** (Normal / Hard). The first version was called 上級モード.
- **No clock.** The run is about how far a player gets. A first version kept the time as a reference; the author dropped it.
- **One mistake ends the run.** No lives.
- **Chosen on the first screen**, in a row of its own below "はじめる". A returning player never sees the first screen again, so the settings menu has a row "モード [ノーマル][ハード]", like language and theme; it is also the way back. (A first version had a "back to the game" button in the panel; the author found its place awkward. Splitting "はじめる" into two buttons was offered and not taken.)
- **Short texts.** The rules are one line ("2 から順に素数を押す。間違えたら終わり。"), the end one line ("91 = 7 × 13（次は 97）" or "97 を飛ばした").
- **The best run is kept**, by the number of primes only, and shown in the header.
- **The share text** is "π(32,452,843) ハードモード: π(7) = 4", with the address on the next line.
- **The top of each climb of the scale is marked**, in both modes (below).
- **Marks are allowed** (asked by the author after the first version had none): the right button, or the mark button on a touch screen, marks a number as composite, free from the start. A mark is the player's own note and tells nothing, as in the game; what was taken away is what computes for the player.

## The rules, as built

- **A pick is a press on a number.** The next prime goes on; a composite or a prime further on ends the run. A number already passed, 1, or a number beyond the board means nothing.
- **Marks.** A marked number cannot be picked: a press on it only says that it is marked, so a stray press there does not end the run. A prime marked by mistake is still due: picking the prime after it ends the run as a skip. Passing over a marked number drops its mark.
- **Passing over a number is the call that it is composite.** When the next prime is picked, the numbers between are settled as composite. There is no separate step to cross them out: with it, the hard numbers (91, 119, 133, 143, …) would drown in crossing out the even ones.
- **What computes for the player is gone:** the shop, trial division by hand, √n, the table of primes, the sieve, the computers, and the tooltip's count of divisions still to go. The tooltip still says what a settled number is. The primes found still light up on the spiral, and its diagonals are a hint; seeing them is what the board is for.
- **The board** is open to one ring of the spiral beyond the ring of the last prime found. The next prime is always on it (`sim.js` checks a perfect run to the end), and its edge follows the last prime found, not the next one, so it says nothing about where the next prime is.
- **A pick is made on release, and only if the board did not move** between press and release, so a drag that starts on a number never picks it. A press also stops the view if it is moving.
- **The view follows only when the next number is not wholly on the screen**, and then only as far as shows it, a cell clear of the edge (less on a small view), quickly (it settles within a second), as the player is waiting to read it (`panToShow` in `logic.js`). Once the board is too large to read whole, "reset view" goes to the last prime found at 48 px a cell, where six digits can still be read.
- **It is a page of its own:** `?mode=hard`. The game is not loaded, run, or saved there, so a hard run cannot touch the save, and the game's clock does not run meanwhile. Leaving the game for the hard mode saves the game first.
- **The best run** is in `localStorage` as `pi-hard-best` (`{ count, last }`), apart from the save, like `pi-best`. A run with no prime found is not kept.

## The top of a climb

Each prime found by hand in a row (the chain in the normal mode, the run in the hard mode) plays the next note of a pentatonic scale, two octaves in `CYCLE` = 10 notes; the 11th starts again at the bottom. The author wanted the turn of that cycle marked. At the 10th, 20th, … prime:

- a C major sweep of bells up to C6, after the top note (A5);
- the last ten primes light up one after another on the board, joined by a line, and fade (about 1.5 s);
- the chain (in the hard mode, the equation in the header) swells and glows once.

Also offered: raising the key each cycle instead of falling back, and marking the moments when every prime up to a power of ten is found (π(100) = 25, π(1000) = 168). Not taken for now.

## Sharing

Asked by the author: does the share text work at all? Before, for the game's clear time:

- It copied the text with `navigator.clipboard.writeText`, which works on an HTTPS page after a click, in current browsers.
- It had no address in it, so a post of it did not lead to the game.
- When copying failed (no permission, an old browser, a page not on HTTPS), it failed silently: the button did nothing.
- It had never been tried.

Now both texts end with the address (taken from the page's canonical link), and when copying fails the text is shown in a prompt to be copied by hand.

## Verified (2026-12-05)

`node sim.js` checks the rules: the primes in order go on, a composite and a skipped prime end the run and name the prime that was due, numbers passed or beyond the board mean nothing, and a perfect run reaches π(32,452,843) = 2,000,000 with the board always holding the next prime.

In headless Chromium with real mouse events on a local server:

- The first screen shows the hard mode button; the settings menu opens the hard mode, with no shop and no first screen there.
- 2, 3, 5, 7 go on (π(7) = 4); a drag that starts on 11 does not pick it; 9 ends the run with "9 = 3 × 3（次は 11）"; a click after the end does nothing; the header shows "自己ベスト　π(7) = 4".
- A right click marks 4; a click on it then picks nothing and says it is marked; 5 after 2 and 3 goes on and drops the mark.
- In another run 2 then 5 ends with "3 を飛ばした", and the shorter run leaves the best as it was.
- With clipboard permission the hard mode copies "π(32,452,843) ハードモード: π(7) = 4" and the address on the next line, and says "コピーしました"; with copying made to fail, a prompt offers the same text. The game's share text has the address too.
- Back in the normal mode through the menu, the save is as it was before the hard mode was opened, and the menu shows ノーマル chosen.
- A chain of ten in the normal mode, and the 10th prime of a hard run (29), each draw the ten primes joined by a line (screenshots).
- All 303 primes below 2,000 picked by clicks, with the view following.
- `node analyze.js` gives the same report as before the change.

## Not verified

- **Nothing was tried on a phone.** On a touch screen a tap picks; whether a mistaken tap on a neighbouring cell is too easy at the default zoom is not known.
- The climb's chord was not listened to: headless Chromium has no sound to hear.
- How far players get. A guess: anyone reaches 100, and the hundreds call for dividing by 13, 17, 19 in the head.

## Changed along the way

- The numbers on the cells were sized by their digits, but drawn with commas: from 1,000 on they overflowed into the next cell (seen in a screenshot of the hard mode at 36 px). They are now sized by what is drawn, in the normal mode too.
- A move of the view (`camTo`) can now be given a speed, and ends only once the position has arrived as well as the zoom; before, a move that kept the zoom ended at once, in one jump.

## The view jumped in a half-wide window (2026-12-05)

Seen by the author: with the window at half the screen, pressing a prime sometimes moved the view suddenly onto a number.

- **Cause.** The view followed whenever the next number came within two cells of the edge, and then centred on it. Below 700 px wide the panel goes under the board, and at 640 px the board is 640 × 385 px, six cells high at the zoom it opens with: two cells from the edge was most of the board.
- **Measured** in headless Chromium at 640 px, pressing the primes in order and moving the view by hand when the next prime was off it: before, the view moved 18 times, 16 of them while the next number was wholly on the screen; after, 13 times and never while it was (8 and 0 at 1280 px). The moves left are of 1.5–2 cells, when the next number is cut by the edge.
- `sim.js` checks `panToShow`: a cell on the view does not move it, a cell off it is brought in a cell clear of the edge with the other axis unmoved, and on a small view the margin is a quarter of it.
- Also: a move of the view that ended copied its speed into the view as well; harmless, now only the position and zoom are copied.

## Undecided

- Whether the hard mode should start somewhere other than 2 for players who find the first primes too easy.
