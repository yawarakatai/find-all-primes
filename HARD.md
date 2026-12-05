# Hard mode

A second way to play: no tools, no shop, no points. Starting from 2, the player clicks the next prime, then the next, by eye and by head. The first wrong click ends the run. The score is how many primes were found in a row, shown as π(n) = k, where n is the last prime found.

## Decided by the author (2026-12-05)

- **No time limit.** The run is about how far a player gets, not how fast. The time is kept and shown, but only as a reference: of two runs equally long, the quicker one counts as the better.
- **One mistake ends the run.** No lives.
- **Chosen on the first screen.** A returning player never sees the first screen again, so the settings menu offers the mode as well, and the hard mode has a button back to the game.
- **The best run is kept, and the result can be shared.**

## The rules, as built

- **A pick is a click on a number.** The next prime goes on; a composite ends the run ("91 は合成数：91 = 7 × 13", and which prime was due); a prime further on ends it too ("97 を飛ばした"). A number already passed, 1, or a number beyond the board means nothing.
- **Passing over a number is the call that it is composite.** When the next prime is picked, the numbers between are settled as composite. There is no separate step to cross them out: with it, the hard numbers (91, 119, 133, 143, …) would drown in crossing out the even ones.
- **What helps is gone:** the shop, trial division by hand, √n, the table of primes, marks, the sieve, the computers, and the tooltip's count of divisions still to go. The tooltip still says what a settled number is. The primes found still light up on the spiral, and its diagonals are a hint; seeing them is what the board is for.
- **The board** is open to one ring of the spiral beyond the ring of the last prime found. The next prime is always on it (`sim.js` checks a perfect run to the end), and its edge follows the last prime found, not the next one, so it says nothing about where the next prime is.
- **A pick is made on release, and only if the board did not move** between press and release, so a drag that starts on a number never picks it. A press also stops the view if it is moving.
- **The view follows** when the numbers to come leave the screen, quickly (it settles within a second), as the player is waiting to read them. Once the board is too large to read whole, "reset view" goes to the last prime found at 48 px a cell, where six digits can still be read.
- **The clock** runs from the first prime found to the end of the run, with the time the tab was hidden counted, as in the game.
- **It is a page of its own:** `?mode=hard`. The game is not loaded, run, or saved there, so a hard run cannot touch the save, and the game's clock does not run meanwhile. Leaving the game for the hard mode saves the game first.
- **The best run** is in `localStorage` as `pi-hard-best` (`{ count, last, time }`), apart from the save, like `pi-best`. A run with no prime found is not kept.

## Sharing

Asked by the author: does the share text work at all? Before this change, for the game's clear time:

- It copied the text with `navigator.clipboard.writeText`, which works on an HTTPS page after a click, in current browsers.
- It had no address in it, so a post of it did not lead to the game.
- When copying failed (no permission, an old browser, a page not on HTTPS), it failed silently: the button did nothing.
- It had never been tried.

Now both texts end with the address (taken from the page's canonical link), and when copying fails the text is shown in a prompt to be copied by hand.

## Verified (2026-12-05)

`node sim.js` checks the rules: the primes in order go on, a composite and a skipped prime end the run and name the prime that was due, numbers passed or beyond the board mean nothing, the clock waits for the first prime and stops at the end, and a perfect run reaches π(32,452,843) = 2,000,000 with the board always holding the next prime.

In headless Chromium with real mouse events on a local server:

- The first screen shows the hard mode button; the settings menu opens the hard mode, with no shop and no first screen there.
- 2, 3, 5, 7 go on (π(7) = 4); a drag that starts on 11 does not pick it; 9 ends the run with "9 は合成数：9 = 3 × 3 / 次の素数は 11 だった"; a click after the end does nothing; the best run is kept.
- In another run 2 then 5 ends with "3 を飛ばした", and the shorter run leaves the best as it was.
- With clipboard permission the hard mode copies "π(32,452,843) 上級モード：素数を 2 から 4 個連続で見つけた（π(7) = 4）" and the address on the next line, and says "コピーしました"; with copying made to fail, a prompt offers the same text. The game's share text has the address too.
- Back in the game, the save is as it was before the hard mode was opened.
- All 303 primes below 2,000 picked by clicks, with the view following.
- `node analyze.js` gives the same report as before the change.

## Not verified

- **Nothing was tried on a phone.** On a touch screen a tap picks; whether a mistaken tap on a neighbouring cell is too easy at the default zoom is not known.
- How far players get. A guess: anyone reaches 100, and the hundreds call for dividing by 13, 17, 19 in the head.

## Changed along the way

- The numbers on the cells were sized by their digits, but drawn with commas: from 1,000 on they overflowed into the next cell (seen in a screenshot of the hard mode at 36 px). They are now sized by what is drawn, in the game too.
- A move of the view (`camTo`) can now be given a speed, and ends only once the position has arrived as well as the zoom; before, a move that kept the zoom ended at once, in one jump.

## Undecided

- Whether the hard mode should start somewhere other than 2 for players who find the first primes too easy.
