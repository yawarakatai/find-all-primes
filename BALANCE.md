# Balance

How the pacing is tuned, what it is tuned towards, and what the numbers said last time.
The balance is judged by bots and targets, not by feel: after many test plays the feel is gone, and a first play can never be had again.

## Tools

```
node analyze.js                       every bot against the targets (about 10 s); exit code 1 when something is off target
node analyze.js casual                one bot
node analyze.js up.helper.base=3000   the same with a number changed, without editing logic.js
node analyze.js sweep [profile]       every number a little lower and higher, one at a time (about 45 s on 16 cores)
```

The numbers are the two tables at the top of `public/logic.js` (`UPGRADES`, `RATES`), named `up.<id>.<base|mult|max|stage>` and `rate.<name>`.
`createGame(tune)` takes replacements for any of them; the page calls it with none.

The game is deterministic for a given bot, so a difference between two runs is caused by the change and not by luck.
A sweep is still jumpy: the bots buy the cheapest thing, and a small change can reorder purchases.

## Bots

| profile | hands | attention |
| --- | --- | --- |
| `mash` | 5 clicks/s, every number in order | always playing, buys at once, sieves every 2 s |
| `target` | 5 clicks/s, leaves multiples of 2, 3, 5 for last | the same |
| `casual` | 3 clicks/s, every number in order | plays 15 s of every 20, looks at the shop and the sieve every 5 s |

All of them hold instead of clicking once holding is faster (capped at 30 hits/s, the page's limit), buy the cheapest thing they can afford, and keep 60 % of the computers on the sieve.

These are guesses about people, not measurements. No play by a real first-time player has been recorded yet, so the absolute times are uncalibrated; trust the differences between runs more than the minutes.

## Targets

Provisional, set on 2026-12-04. They live in `TARGET` in `analyze.js`.

| target | value | why |
| --- | --- | --- |
| whole game, `casual` | 40–60 min | The game is free, so it should be finished in one sitting; it autosaves, so a break is not fatal. The game as it stood took 50 min, and nothing said that was wrong, so the length is kept and the shape is what gets tuned. |
| whole game, `mash` / `target` | 25–45 min | A fast player should not finish in half the time of a slow one. |
| longest time with nothing to buy | ≤ 1.0 min | Purchases are the heartbeat of the game. |
| a stage against the one before | ≤ ×1.6 | Stages should lengthen smoothly, not in jumps. Not applied to stages 0–1, which are over in seconds. |

## Where the game stands (2026-12-04)

`casual`, 50.4 min. Stages are numbered from 0, as in `g.stage`.

| stage | limit | min | longest wait | primes by hand | by computers | by sieve | pt by hand |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 25 | 0.4 | 0.3 | 100 % | | | 100 % |
| 1 | 81 | 1.1 | 1.0 | 100 % | | | 100 % |
| 2 | 169 | 0.6 | 0.2 | 100 % | | | 100 % |
| 3 | 529 | 2.1 | 1.2 | 100 % | | | 100 % |
| 4 | 1,521 | 3.7 | 0.8 | 57 % | 43 % | | 51 % |
| 5 | 4,225 | 3.8 | 0.7 | 26 % | 74 % | | 18 % |
| 6 | 11,881 | 4.4 | 0.8 | 11 % | 89 % | | 7 % |
| 7 | 32,761 | 5.9 | 0.8 | 4 % | 39 % | 57 % | 6 % |
| 8 | 91,809 | 5.8 | 0.9 | 1 % | 25 % | 75 % | 1 % |
| 9 | 255,025 | 4.4 | 0.7 | 0 % | 11 % | 89 % | 0 % |
| 10 | 714,025 | 5.5 | 0.6 | 0 % | 13 % | 87 % | 0 % |
| 11 | 1,990,921 | 5.4 | 0.4 | 0 % | 55 % | 45 % | 0 % |
| 12 | 5,555,449 | 5.6 | 0.7 | 0 % | 93 % | 7 % | 0 % |
| 13 | 15,485,863 | 1.7 | 0.7 | 0 % | 25 % | 75 % | 0 % |

`mash` clears in 39.6 min and `target` in 37.4 min.
Levels at the end (`casual`): hand 30/30, helper 44/120, helperSpeed 24/25, machine 16/60, eniac 5/30, sieveTool 9/40.

### What the numbers say

1. **The hand stops mattering a third of the way in.** By stage 6 (from about 12 min) the hand earns 7 % of the points, in stage 8 (from about 22 min) 1 %, and after that nothing.
   The sweep agrees: the price of `hand`, and the chain bonus (`rate.chainStep`, `rate.chainMax`), move the total by 0.0–0.7 min.
   The bots still buy all 30 levels of `hand`, because it is cheap, not because it helps.
2. **Training is the whole economy.** Moving `rate.helperSpeed` from 1.5 to 1.4 or 1.625 moves the total by about 15 min; its price growth by about 12 min. Nothing else moves it by more than 4.5 min.
   A computer trained to level 22 does 1.5²² ≈ 7,500 divisions a second, against 1,000 for an electronic computer and 10 for a calculator, so `machine` and `eniac` change nothing: every number of theirs moves the total by 0.4 min or less.
3. **The start is uneven.** Stages 1 and 3 are humps (1.1 and 2.1 min) around a short stage 2 (0.6 min), because stage 2 is a smaller step (81 → 169 is ×2.1; the others are about ×3). The two longest waits of the game are in stages 1 and 3, in the first four minutes.
4. **Playing well saves little.** `target` beats `mash` by 6 %.
5. **The end is short.** The last stage takes 1.7 min after three of about 5.5.
6. The sieve a stage earlier (`up.sieve.stage` 6) makes the game 3.3 min *longer*, because sieved primes earn nothing and the bots move 60 % of the computers to it at once. This may be the bots' fixed share more than the game.

### What the hand can still do (2026-12-04)

Asked: even if the hand were made to matter, could a player go and collect primes by hand from the middle of the game on? Measured with `casual`:

| stage | hand hits/s | divisions for a prime | s for a prime | primes in the stage | share the hand could find |
| --- | --- | --- | --- | --- | --- |
| 4 | 13 | 19 | 1.5 | 141 | 100 % |
| 5 | 13 | 32 | 2.5 | 338 | 27 % |
| 6 | 16 | 28 | 1.8 | 845 | 18 % |
| 7 | 19 | 41 | 2.2 | 2,089 | 8 % |
| 8 | 21 | 62 | 3.0 | 5,358 | 2 % |
| 9 | 23 | 96 | 4.2 | 13,571 | 0.5 % |
| 10 | 24 | 146 | 6.1 | 35,164 | 0.2 % |
| 12 | 30 | 349 | 11.6 | 236,032 | 0.0 % |

"s for a prime" is the `s/prime by hand` column of the report: the largest prime of the stage, with the hand the player has when the stage opens. The last column is a ceiling: holding without a pause for the whole stage, every hit on a prime and none wasted on a composite.

- **By volume the hand cannot keep up, whatever its numbers.** Each stage has about 2.6 times the primes of the one before and each prime takes about 1.5 times the divisions, while the hand grows by one hit a second per level. A hand fast enough would be one more machine. A target such as "the hand earns 20 % of the points in the sieve era" is therefore not reachable by tuning, and the idea was dropped.
- **Picking out one prime stays cheap.** Even in stage 10 a chosen prime takes about 5 s of holding. The seven named special primes of stages 5–10 (1597, 8191, 28657, 65537, 131071, 514229, 524287) take 1.5–5.3 s each.
- **But picking them out pays nothing, and happens anyway.** Found by hand, each of those is worth 0.1–2 % of what its stage earns. From stage 9 the sieve finds every special prime before the bot's hand does, and the set bonus counts whoever finds them.
- Stages 11–13 have no named special primes at all, only 668 palindromes (and twins).
- The page has no way to go to a number, so a prime such as 524,287 has to be found on the map by eye.
- The manual job the middle of the game does have is the sieve: 42 primes are waiting to be clicked into it when it appears in stage 7, and 350 by the end of stage 12 (`autoSieve` comes in stage 13).

## Verified

- Moving the numbers into tables did not change the game: the previous `analyze.js` reported 42.3 min (`mash`) and 40.1 min (`target`) before and after.
- **The bots' long press was slower than the game's.** They hit as a hold, which `g.handReady` limits by `g.elapsed`, and that only advances once a tick (0.1 s). Measured over 10 s: hand Lv.6 delivered 4.0 hits/s of 7, Lv.12 10.0 of 13, Lv.20 10.0 of 21. Both tools now keep their own time and hit as a click, and throw if a hit is refused. `mash` went from 42.3 to 39.6 min and `target` from 40.1 to 37.4, so every earlier report undervalued the hand.
- The parallel sweep gives the same table as the sequential one it replaced (which took 6 min).
- Not verified: the page was not opened in a browser after the change to `logic.js`. It uses `u.unlock`, `u.max`, `u.cat` and `game.cost`, which are unchanged.

## Undecided

- **How long the hand should matter.** The game was first meant to automate early; since then clicking became satisfying and the prime collections were added, so there are more reasons to play by hand, but the numbers still take the hand out by stage 8, less than half way through. Volume is ruled out (see "What the hand can still do"). What is open is whether the hand gets a job in the middle of the game that does not depend on volume, such as picking out the named special primes, or simply hands over to the sieve. No target is checked for it.
- Whether machines and electronic computers should be the strongest things in their era. Today they are decoration.
- The target values themselves are first guesses.
- Calibration against real play: a log of stage and purchase times from a few first-time players would show how far the bots are from people.
