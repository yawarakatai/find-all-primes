# Balance

How the pacing is tuned, what it is tuned towards, and what the numbers said last time.
The balance is judged by bots and targets, not by feel: after many test plays the feel is gone, and a first play can never be had again.

## Tools

```
node analyze.js                       every bot against the targets (about 10 s); exit code 1 when something is off target
node analyze.js casual                one bot
node analyze.js up.helper.base=3000   the same with a number changed, without editing logic.js
node analyze.js sweep [profile]       every number a little lower and higher, one at a time (about 45 s on 16 cores)
node sim.js                           one greedy bot with its purchases in order; also checks the layouts and the table of primes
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

How often a bot looks at the sieve decides the late game, because each look can only add the one prime that has just become ready: `casual` clears in 49.9, 39.8 or 35.9 min when it looks every 5, 2 or 1 s (measured with the automatic sieve in the last stage only). A person clicks chips in bursts, which no bot models.

These are guesses about people, not measurements. No play by a real first-time player has been recorded yet, so the absolute times are uncalibrated; trust the differences between runs more than the minutes.

## Direction

Decided by the author on 2026-12-04: **the hand leads the early game and then hands over.** From the middle of the game the player's manual job is the sieve, not trial division. The hand is not tuned to keep earning later; "What the hand can still do" below says why it could not.

## Targets

Provisional, set on 2026-12-04. They live in `TARGET` in `analyze.js`.

| target | value | why |
| --- | --- | --- |
| whole game, `casual` | 40–60 min | The game is free, so it should be finished in one sitting; it autosaves, so a break is not fatal. |
| whole game, `mash` / `target` | 25–45 min | A fast player should not finish in half the time of a slow one. |
| longest time with nothing to buy | ≤ 1.0 min | Purchases are the heartbeat of the game. |
| a stage against the one before | ≤ ×1.6 | Stages should lengthen smoothly, not in jumps. Not applied to stages 0–1, which are over in seconds. |
| a new kind of machine | ≥ 50 % of the trial division by the end of the stage after it appears | A calculator or an electronic computer should be the strongest thing of its era. |

## Where the game stands (2026-12-04, limit at the 2,000,000th prime)

`casual`, 42.6 min. Stages are numbered from 0, as in `g.stage`.

| stage | limit | min | longest wait | primes by hand | by computers | by sieve | pt by hand | trial division: people / calculators / electronic |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 25 | 0.2 | 0.1 | 100 % | | | 100 % | |
| 1 | 81 | 0.8 | 0.3 | 100 % | | | 100 % | |
| 2 | 225 | 0.7 | 0.2 | 100 % | | | 100 % | |
| 3 | 529 | 1.1 | 0.3 | 100 % | | | 100 % | |
| 4 | 1,521 | 2.3 | 0.4 | 70 % | 30 % | | 62 % | 100 / 0 / 0 |
| 5 | 4,225 | 3.5 | 0.5 | 38 % | 62 % | | 28 % | 100 / 0 / 0 |
| 6 | 11,881 | 4.5 | 0.7 | 18 % | 82 % | | 11 % | 100 / 0 / 0 |
| 7 | 32,761 | 5.4 | 0.8 | 6 % | 38 % | 56 % | 9 % | 100 / 0 / 0 |
| 8 | 91,809 | 3.9 | 0.8 | 1 % | 27 % | 72 % | 2 % | 31 / 69 / 0 |
| 9 | 255,025 | 3.7 | 0.7 | 0 % | 15 % | 85 % | 0 % | 20 / 80 / 0 |
| 10 | 714,025 | 5.3 | 0.8 | 0 % | 14 % | 86 % | 0 % | 15 / 85 / 0 |
| 11 | 1,990,921 | 3.6 | 1.0 | 0 % | 74 % | 26 % | 0 % | 0 / 4 / 96 |
| 12 | 5,555,449 | 4.5 | 0.8 | 0 % | 100 % | 0 % | 0 % | 0 / 3 / 96 |
| 13 | 15,499,969 | 1.7 | 0.7 | 0 % | 15 % | 85 % | 0 % | 0 / 4 / 96 |
| 14 | 32,452,843 | 1.3 | 0.5 | 0 % | 11 % | 89 % | 0 % | 0 / 3 / 97 |

`mash` clears in 31.7 min and `target` in 29.6 min.
Levels at the end (`casual`): hand 30/30, helper 46/120, helperSpeed 8/8, machine 16/60, eniac 5/30, sieveTool 10/40.

Still off target: stage 4 takes ×2.2 the stage before (`casual`; ×2.3–2.7 for the fast bots, which are also over at stages 3 and 5). See "Undecided".

Known and left alone:

- The first tuning made the game 9 min shorter (50.4 → 41.4 for `casual`), at the low end of its target. About 3 min of that is the start, the rest is machines earning more. Lengthening it was tried only through prices, and every way tried brought a wait over a minute back.
- Stages 8 and 9 are shorter than stage 7, and for the fast bots stage 9 takes under 2 min: the calculators and the segmented sieve each make the next stage quick. The same dip was there before.
- In stages 11–12 `casual` proves almost everything by trial division, because the electronic computers outrun a sieve that is clicked every 5 s. The fast bots still sieve 63–97 %.
- The last two stages are short (1.7 and 1.3 min): both run on the automatic sieve.
- Playing well saves little: `target` beats `mash` by 7 %.
- The sieve a stage earlier (`up.sieve.stage` 6) makes the game 3.2 min *longer*, because sieved primes earn nothing and the bots move 60 % of the computers to it at once. This may be the bots' fixed share more than the game.
- `rate.helperSpeed` is still the most sensitive number (1.4 or 1.625 moves the total by about 8 min, before: 15), since it now multiplies the machines too. Its price growth moves it by about 2 min (before: 12).

## The first tuning (2026-12-04)

What was wrong, measured before the change (`casual`, 50.4 min):

1. **The start was uneven.** Stages 1 and 3 were humps (1.1 and 2.1 min) around a short stage 2 (0.6 min), and the two longest waits of the game (1.0 and 1.2 min) were in those two stages, in the first four minutes. `hand` was the only thing on sale and its price doubled each level; stage 3 was the only early stage with nothing new; stage 2 was a smaller step than the others (81 → 169 is ×2.1, the rest about ×2.8).
2. **Training was the whole economy, and the machines were decoration.** A computer trained to level 22 did 1.5²² ≈ 7,500 divisions a second, against 1,000 for an electronic computer and 10 for a calculator. People did at least 94 % of the trial division in every stage; no number of `machine` or `eniac` moved the total by more than 0.4 min, while `rate.helperSpeed` moved it by 15.
3. The hand earned 7 % of the points by stage 6 (from about 12 min) and nothing after stage 8.

What was changed:

| change | before | after | why |
| --- | --- | --- | --- |
| `hand` price growth | ×2.0 | ×1.5 | More levels within reach early, so no wait at the start. |
| `table` | stage 5, 40,000 pt | stage 3, 8,000 pt | Stage 3 had nothing new. |
| stage 2 | 169 (13²) | 225 (15²) | The steps are now ×3.2, ×2.8, ×2.4, ×2.9 instead of ×3.2, ×2.1, ×3.1, ×2.9. |
| what a machine is worth | 10 / 1,000 untrained computers | 10 / 1,000 computers as trained as yours | The description ("1台で計算手10人分") is now true at every moment, and a machine can never be outgrown by training. This is a change of rule, not only of numbers. |
| `helperSpeed` levels | 25 | 8 | Training now multiplies the machines as well, so it has to end; 8 levels (×25.6) are bought by stage 7, just before the calculators appear. |
| `machine` first price | 5e6 | 1e7 | Stage 8 was too quick once a calculator was worth 256 divisions a second. |
| `eniac` price | 5e9, ×3 | 2e9, ×5 | The first one within reach when stage 11 opens (the wait there was 1.2 min), later ones dearer so stages 11–12 are not over at once. |
| `sieveTool` first price | 120,000 | 60,000 | With training finished in stage 7 there was a 1.0 min wait there. |

Effect (`casual`): the longest wait in stages 0–3 went from 1.2 to 0.3 min; calculators do 69–85 % of the trial division in stages 8–10 and electronic computers 96 % from stage 11; the hand earns 62 % of the points in stage 4 (before: 51 %), 28 % in stage 5 (18 %) and 11 % in stage 6 (7 %).
The calculators still move the total time little (a stage later: +0.6 min), because the sieve does most of the proving in their stages; the electronic computers now move it a lot (a stage later: +4.8 min).

Tried and dropped:

- `helperSpeed` with 7 levels: 45 min, but a 1.5 min wait in stage 7. With 6: a 2.1 min wait. With 10: 36 min.
- `helperSpeed` price growth ×2.6 or ×3 to spread the 8 levels out: stages 6–7 swell to 6–7 min.
- Stage 3 at 625 instead of 529: the jump only moves from stage 4 to stage 3 (×2.0).
- `rate.sieve` 3 or `sieveTool` price growth ×4 for stage 7: they work, but the whole game drops below 40 min.
- `machine` price growth ×2.6–3 and `eniac` at 3e9 ×6 to lengthen the end: 44 min, with waits of 1.1–1.5 min.

## The limit raised (2026-12-04)

The limit went from the 1,000,000th prime (15,485,863) to the 2,000,000th (32,452,843); `LIMIT.md` has the technical side. For the balance it means one more stage:

- The old last stage became stage 13 at 3937² = 15,499,969, an odd square like the others, and the new last stage 14 runs to the limit (×2.1 in size, where the others are ×2.8).
- **`autoSieve` stays at stage 13 and so covers the last two stages.** In the last stage only, stage 13 took `casual` 8.1 min with a 1.8 min wait (`mash`: 4.8 min), because it then needs 196 primes clicked into the sieve one after another; the game had already judged 127 (stage 12) the most to ask by hand.
- So the game is only 1.2 min longer (41.4 → 42.6 for `casual`). The 45 min expected from one more stage did not come: an automatic stage of this size takes little over a minute.
- Tried for stage 13 without the automatic sieve: `eniac` price growth ×3 or ×4 (6.2–7.2 min, waits of 1.5–1.7 min), and cheaper computers with it (the same).

### What the hand can still do (2026-12-04, before the tuning)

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
- The tuning was first tried on a copy with the numbers given on the command line; the game with the numbers written in gives the same report (41.4 / 30.5 / 28.4 min).
- The new target for machines catches the old fault: with a machine worth a tenth as much (`rate.machine=1 rate.eniac=10`) the report marks both.
- A save with `helperSpeed` above the new maximum loads with it at the maximum (checked in Node: 22 → 8).
- The page's "appears at stage N" hint was a second copy of the stage numbers; it now reads them from the table.
- The page was opened in headless Chromium (2026-12-04, after the limit was raised): it starts, plays to stage 6 through the debug handle, autosaves and comes back after a reload, with no console or WebGL error.

## Undecided

- **The stage-against-the-one-before target.** Each early stage is ×2.8 the size of the last and they take one or two minutes, so ×1.6 may be asking too much there; the long waits it was meant to catch are gone. Either the target should start later (say from stage 5), or the early stage sizes should be redrawn.
- Whether 43 min is too short, and what the last two stages should be. Raising the limit did not lengthen the game, and the lever that lengthens it without bringing waits back has not been found. Stage 13 could be made a stage of its own (something new to buy, or sieve clicks that come in batches) instead of a second automatic one.
- Whether the electronic computers should outrun the sieve in stages 11–12 for a slow player.
- The target values themselves are first guesses.
- Calibration against real play: a log of stage and purchase times from a few first-time players would show how far the bots are from people.
