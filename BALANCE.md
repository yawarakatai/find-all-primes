# Balance

How the pacing is tuned, what it is tuned towards, and what the numbers said last time.
The balance is judged by bots and targets, not by feel: after many test plays the feel is gone, and a first play can never be had again.

## Tools

```
node analyze.js                       every bot against the targets (about 10 s); exit code 1 when something is off target
node analyze.js casual                one bot
node analyze.js up.helper.base=3000   the same with a number changed, without editing logic.js
node analyze.js sweep [profile]       every number a little lower and higher, one at a time (about 45 s on 16 cores)
node sim.js                           one greedy bot with its purchases in order; also checks the spiral and the table of primes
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

All of them hold instead of clicking once holding is faster (capped at 30 hits/s, the page's limit), buy the cheapest thing they can afford, and put every prime that is ready into the sieve when they look at it, as far as their points go.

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
| the first purchase | 1–60 s | Added 2026-12-05. Soon, but not with the very first prime. |
| purchases in one look at the shop | ≤ 3 in a stage | Added 2026-12-05. Several at once means the price was no decision. |
| purchases a minute | ≤ 12 over a stage | Added 2026-12-05. One every 5 s is already a lot to read. |

## Where the game stands (2026-12-05, limit at the 2,000,000th prime)

`casual`, 43.9 min. Stages are numbered from 0, as in `g.stage`; the page shows them from 1.

| stage | limit | min | longest wait | primes by hand | by computers | by sieve | pt by hand | trial division: people / calculators / electronic |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 25 | 0.4 | 0.3 | 100 % | | | 100 % | |
| 1 | 81 | 1.1 | 0.7 | 100 % | | | 100 % | |
| 2 | 225 | 0.8 | 0.4 | 100 % | | | 100 % | |
| 3 | 529 | 1.2 | 0.6 | 100 % | | | 100 % | |
| 4 | 1,521 | 2.8 | 0.5 | 71 % | 29 % | | 64 % | 100 / 0 / 0 |
| 5 | 4,225 | 3.2 | 0.7 | 43 % | 44 % | 13 % | 44 % | 100 / 0 / 0 |
| 6 | 11,881 | 2.5 | 0.5 | 11 % | 31 % | 58 % | 21 % | 100 / 0 / 0 |
| 7 | 32,761 | 3.2 | 0.5 | 3 % | 46 % | 51 % | 5 % | 100 / 0 / 0 |
| 8 | 91,809 | 4.2 | 0.8 | 1 % | 52 % | 47 % | 1 % | 44 / 56 / 0 |
| 9 | 255,025 | 4.1 | 0.8 | 0 % | 25 % | 75 % | 1 % | 40 / 60 / 0 |
| 10 | 714,025 | 5.5 | 0.8 | 0 % | 20 % | 80 % | 0 % | 31 / 69 / 0 |
| 11 | 1,990,921 | 4.0 | 0.8 | 0 % | 72 % | 28 % | 0 % | 1 / 3 / 95 |
| 12 | 5,555,449 | 4.0 | 0.5 | 0 % | 100 % | 0 % | 0 % | 0 / 2 / 98 |
| 13 | 15,499,969 | 3.7 | 0.8 | 0 % | 49 % | 51 % | 0 % | 0 / 1 / 99 |
| 14 | 32,452,843 | 3.1 | 0.6 | 0 % | 66 % | 34 % | 0 % | 0 / 1 / 99 |

`mash` clears in 36.9 min and `target` in 35.4 min.
Levels at the end (`casual`): hand 15/15, helper 52/120, helperSpeed 8/8, machine 18/60, eniac 6/30, moore 4/20, sieveTool 9/40; 624 primes in the sieve.

Still off target: stage 4 takes ×2.4 the stage before (`casual` and `mash`; ×2.8 for `target`; the fast bots are also over at stage 3 or 5). See "Undecided".

Known and left alone:

- The first tuning made the game 9 min shorter (50.4 → 41.4 for `casual`), at the low end of its target. About 3 min of that is the start, the rest is machines earning more. Lengthening it was tried only through prices, and every way tried brought a wait over a minute back.
- The stages do not lengthen evenly in the middle: stage 6 is shorter than stage 5 (2.5 against 3.2 min for `casual`), the stage after the sieve appears.
- In stages 11–12 `casual` proves almost everything by trial division, because the electronic computers outrun a sieve that is clicked every 5 s. The fast bots still sieve 63–97 %.
- The last two stages now take 3.7 and 3.1 min (before the sieve workers and Moore's law: 1.6 and 1.1). In them the automatic sieve cannot pay for every prime (624 of about 750 hired by the end for `casual`), and the electronic computers prove the rest.
- Playing well saves little: `target` beats `mash` by 7 %.
- (Until 2026-12-05 the sieve appeared in stage 7; see "The sieve earlier".)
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

## The pace of the shop (2026-12-05)

Asked: how fast do the upgrades come, and how does that compare with what incremental games usually do? The complaint behind it: `hand` started so cheap that many levels could be bought in the first stage.

### What was measured

The report has a second table for this: purchases a minute, the median time between purchases, the most bought in one look at the shop, and "saved for": the price of a purchase in seconds of the stage's average income.

Before the change (`mash`; `casual` in brackets where it differs much):

| stage | purchases | a minute | s between (median) | most in one look | saved for, s |
| --- | --- | --- | --- | --- | --- |
| 0 | hand ×9 | 44 | 0.2 | 3 (7) | 0.7 |
| 1 | odd, hand ×2 | 5.0 | 3.3 | 1 | 9 |
| 2 | sqrt, hand ×4 | 9.5 | 6.8 | 2 | 4 |
| 3 | hand ×3, table | 4.9 | 12 | 1 | 11 |
| 4 | helper ×7, hand ×3, helperSpeed ×2 | 6.4 | 11 | 3 | 9 |
| 5–7 | 9–11 a stage | 2.1–3.2 | 18–25 | 1–3 | 17–22 |
| 8–10 | 4–6 a stage | 1.7–2.6 | 22–41 | 1 | 17–32 |
| 11–14 | 5–19 a stage | 3.8–6.4 | 8–15 | 1 (3) | 4–14 |

- **Only the first stage was out of line.** The first level of `hand` was bought with the first prime, 0.1 s into the game, and nine levels in the 12 s the stage lasts. From stage 1 on a purchase comes every 3–40 s and is saved for 4–32 s, and the longest wait is under a minute.
- **Why 10 pt was so little:** the first stage is worth 906 pt, not the 100 its primes add up to. 2, 3, 5, 7, 13 and 17 are all Fibonacci, Mersenne or Fermat primes (×10–20), and every one-digit prime is a palindrome (×5). The first prime alone, 2, pays 20 pt.
- **The first levels did nothing for a player who clicks.** A long press hit 1 + level times a second, and a click is never limited, so until level 4 or 5 holding was slower than clicking 5 times a second.

### Against the usual rules of thumb

| rule of thumb | here |
| --- | --- |
| A price grows by a fixed factor each level, the income more slowly, so that each purchase takes a little longer than the last. For something that adds a fixed amount each level, ×1.07–1.15 is the usual factor (AdVenture Capitalist ×1.07–1.15, Cookie Clicker ×1.15). | `hand` ×2 (was ×1.5), `helper` ×1.6, `machine` ×2.2, `eniac` ×5; `helperSpeed` ×2.2 and `sieveTool` ×6 multiply instead of adding. Far steeper, and it has to be: those games are played for days and a thing is bought hundreds of times, while here the income grows about ×7 with every stage (×2.6 the primes, each worth ×2.8 more) and a stage is a few minutes. At ×1.15 a stage would bring 14 levels of everything. |
| The first purchase within the first minute, in practice within seconds. | 0.1 s before, 1.1 s now (`casual`: 5 s). |
| Early purchases seconds apart, later ones tens of seconds; never a long time with nothing to buy. | 5–15 s in stages 1–4, 20–40 s in stages 5–10, at most 1.0 min with nothing to buy. In line. |
| Something new at a steady rhythm. | Every stage but 5, 6, 12 and 14 opens something new. Not changed. |

The factors are from "The Math of Idle Games" (Anthony Pecorella, Kongregate) and the games' own tables. No source gives the times as numbers: the three new targets are this project's reading of the advice, and as provisional as the others.

### What was changed

| change | before | after | why |
| --- | --- | --- | --- |
| a level of `hand` | +1 hit a second | +2 hits a second (`rate.handStep`) | Half as many purchases for the same speed, and the second level already beats clicking. A change of rule. |
| `hand` price | 10 pt, ×1.5, 30 levels | 100 pt, ×2, 15 levels | The same speed for about the same points from stage 1 on (9 hits a second for 1,500 pt; before: 10 for 750; all 31 for 3.3 M, before: 3.8 M), but 3 purchases in the first stage instead of 9. |

Effect: the first stage has 3 purchases (10 a minute for `mash`, the first after 1.1 s, when 2, 3 and 5 are found); the whole game takes the same time as before (31.6 / 29.7 / 42.6 min; before: 31.7 / 29.6 / 42.6). Stages 0–3 take `casual` 0.4, 1.1, 0.8, 1.2 min (before: 0.2, 0.8, 0.7, 1.1).

A save keeps its level of `hand` up to the new maximum, so a game saved early holds faster than before (level 9: 19 hits a second, before: 10) and one saved at level 15 or more is unchanged at 31.

Tried and dropped:

- **Only a higher first price.** Every way tried made stage 1 a hump with a long wait, because the early stages are built on a hand of about 10 hits a second and stage 1 earns only 1,500 pt: 350 pt ×1.5 gives `casual` 2.7 min in stage 1 with a wait of 1.3 min (and 50.8 min in all); 300 pt ×1.33 gives 2.2 min and a wait of 1.5 min; 100 pt ×1.5 gives 1.6 min and 1.2 min; 200 pt ×1.4 gives 2.0 and 1.5 min.
- +2 a level at 150 pt ×2: a wait of 1.1 min in stage 1 (`casual`). At 60 pt ×2.1: the first purchase after 0.3 s. +3 a level, 150 pt ×2.8, 10 levels: the same times, but only two purchases in each of stages 0–3.
- **A first purchase later than a second or two.** It would need a price above 330 pt (what 2, 3, 5 and 7 pay), which is the hump above; or smaller bonuses for the special primes among the first nine, which was not tried.
- **`helper` dearer at first** (3,000 ×1.57, 4,000 ×1.56, 5,000 ×1.5, 2,500 ×1.6) so that not three or four are hired at once in stage 4: 5,000 ×1.5 brings it down to 2, but every one of them lengthens stage 4 (2.5 → 2.6–2.8 min for `casual`), which is already the stage that takes too long against the one before. Dropped here, and taken up the same day after the author played it: see "The computers" below.

### The computers (2026-12-05)

The author, after playing: several computers can be hired the moment they appear, which feels too fast.

| change | before | after | why |
| --- | --- | --- | --- |
| `helper` price | 1,500 pt, ×1.6 | 5,000 pt, ×1.5 | A player reaches stage 4 with about 14,000 pt, which bought four at once (1,500 + 2,400 + 3,840 + 6,144). Now it buys two, and the stage ends with 6 computers instead of 8. |

Effect: at most 2 are hired in one look in stage 4 (before: 3–4), and the stage has 9 purchases instead of 11. The game is 1.2 min longer (32.8 / 30.6 / 43.9 min). The price paid: stage 4 takes ×2.4 the stage before for `casual` (before: ×2.1), further from a target that is itself undecided. The slower growth makes later computers cheaper, so the game ends with 50 instead of 46.

Tried and dropped:

- 6,000 ×1.5 and 8,000 ×1.45: one at a time in stage 4, but 44.9–45.2 min and stage 4 at ×2.5.
- 5,000 ×1.5 with cheaper training (`helperSpeed` from 10,000): gives the 1.2 min back, but a third level of training arrives in stage 4 for `target`, and training was the other thing felt to be fast.
- Dearer training (`helperSpeed` 20,000 ×2.5): 48.4 min for `casual` with waits of 1.1–1.6 min in stages 6–8. The same result as every earlier try at spreading the training out ("The first tuning").

Asked at the same time, and measured:

- **Do the computers start from the large numbers on purpose?** Yes. They work from the edge of the stage inwards, and the sieve from 1 outwards, so the two meet instead of doing the same numbers twice; and the largest primes are worth the most.
- **Hitting the numbers the computers are about to take.** A computer carries on from the work the hand left on a number, and a hit on the number a computer is on counts as one of its divisions. That adds the hand's speed to theirs; it multiplies nothing. A `mash` bot that always hits the highest open number, just ahead of the computers, clears in 31.2 min against 31.6 from the bottom up (measured before the price change), with the same training levels at the end of every stage. It feels strong in stage 4 because it is: the hand does 19 hits a second there, the 8 computers 18 between them.
- **Training** comes at two levels a stage (2, 4, 6–7 and 8 by the end of stages 4–7), one about every 1.5 min. Not changed; making it dearer is the try above.
- **Bonuses.** A prime found by a computer already pays its special bonus (twin ×2 to Mersenne ×20) and the doubling for the Mersenne set. It gets no chain: that is the hand's alone.

### The sieve earlier (2026-12-05)

The author, after playing: appearing as late as stage 7, the sieve asks for many clicks at once (42 primes are waiting, up to √32,761 = 181), and what it does is hard to see, the more so as the computers are working in from the edge at the same time. It should come much earlier. (It used to; it was moved late in an earlier version.)

| change | before | after | why |
| --- | --- | --- | --- |
| `sieve` | stage 7, 150,000 pt | stage 5, 50,000 pt | The stage after the computers, which turn it. 18 primes to click there (up to √4,225 = 65). Cheap enough to be bought in the first minute of the stage. |
| `rate.sieve` | 2 numbers a second for each computer | 4 | At 2, four computers needed 530 s to cross a stage that takes 260 s, so the sieve proved 5–7 % of its first stage however early it was bought. |
| `sieveTool` first price | 60,000 pt | 120,000 pt | The first improvement would otherwise come with the sieve itself. |

Effect (`casual`): the sieve is bought 6.5 min into the game (before: 13.7) and proves 31 % of the primes of stage 5, 77 % of stage 6 and 88 % of stage 7. The game is 2.6 min shorter (30.2 / 28.4 / 41.3 min), still inside the targets; no wait is over 0.8 min. The hand earns more of the points in the stages the sieve now covers (63 % in stage 5, 42 % in stage 6; before: 28 % and 10 %), because the computers that turn the sieve earn nothing. The calculators still do 80 % of the trial division by the end of the stage after they appear.

Why the stage alone was not enough, and what else was tried (totals for `mash` / `target` / `casual`):

- Stage 5 or 6 at the old price and speed: 33.8 / 31.7 / 44.9 and 33.4 / 31.2 / 44.4 min, but the bots buy it at the end of the stage and it proves nothing there.
- Stage 5 at 60,000 pt, old speed: 33.1 / 31.5 / 43.9 min, 5–7 % of stage 5 by the sieve. With the first improvement at 30,000 pt as well: 9–15 %.
- Stage 4, together with the computers (20,000–40,000 pt): nothing by the sieve in stage 4, and at 20,000 pt stage 4 takes ×2.9 the stage before.
- `rate.sieve` 3: 26–30 % of stage 5. 6: 50–57 %, but 25.9 / 24.3 / 36.9 min. 8 with the improvement at 400,000 pt: about 50 %, 39.3 min for `casual`, just under the target.

Whether the computers should start from the edge was looked at again and left: from the inside they would work on the numbers the sieve is about to settle.

Not verified: how the sieve's first minutes look and feel on the page. The bots put 60 % of the computers on it at once; a player decides that for themselves.

### Sieve workers instead of a split, and Moore's law (2026-12-05)

Until now the computers hired for trial division were also the ones that turned the sieve, split between the two by a pair of arrows. The author found the split hard to understand and did not notice it in play, and proposed: no shared computers; one sieve worker for each prime in the sieve, who costs points.

What was measured before deciding (kept as it was written then):

The author, 2026-12-05: the split is hard to understand and went unnoticed in play. Measured the same day (`mash` / `casual`, total min), with the bots' share of computers on the sieve changed:

| computers on the sieve | total | by the sieve in stages 5–7 | longest wait |
| --- | --- | --- | --- |
| never touched (the one that moves when the sieve is bought) | 67.1 / 74.3 | 0 % | 2.2 / 2.7 min |
| 30 % | 32.5 / 42.9 | 0 %, 51 %, 58–64 % | 0.6 / 0.8 |
| 60 % (what every bot does) | 30.2 / 41.3 | 31–36 %, 77–80 %, 88–91 % | 0.7 / 0.8 |
| 90 % | 36.9 / 46.6 | 45–49 %, 90 %, 95 % | 1.6 / 1.8 |
| no split: every computer divides and turns the sieve, `rate.sieve` 4 | 22.8 / 34.4 | 21–43 %, 69–76 %, 76–86 % | 0.6 / 0.7 |
| no split, `rate.sieve` 2 | 26.4 / 37.4 | 12–14 %, 58–60 %, 62–69 % | 0.6 / 0.8 |
| no split, `rate.sieve` 1 | 32.0 / 41.8 | 0 %, 29–33 %, 43–50 % | 0.7 / 1.0 |

So the choice is flat between 30 % and 60 %, punished at 90 %, and a player who does not find it plays a game almost twice as long in which the sieve proves nothing for three stages. Every report in this file assumes 60 %. Without the split the game needs retuning (it is too short at the present speed). 

The author's proposal, the same day: no shared computers; **one sieve worker for each prime in the sieve, hired (paid for) when the prime is put in.** Tried as a prototype outside the repository (each wave moves at `rate.sieve` × the improvements, every computer stays on trial division, the n-th prime costs first price × growthⁿ; `mash` / `casual`):

| `rate.sieve`, first price, growth | total | by the sieve in stages 5–7 | longest wait | primes paid for |
| --- | --- | --- | --- | --- |
| 32, 10,000 pt, ×1.02 | 29.1 / 39.4 | 22–36 %, 62–71 %, 61–73 % | 0.7 / 1.0 | 732 / 727, 9e11 pt in all |
| 16, 3,000 pt, ×1.02 | 36.5 / 45.7 | 2–13 %, 44–49 %, 47–51 % | 0.8 / 1.3 | 721 / 717 |
| 32, 5,000 pt, ×1.025 | 29.7 / 39.4 | 26–41 %, 67–72 %, 63–73 % | 2.4 / 2.1 | 719 / 721 |
| 32, 3,000 pt, ×1.03 | 32.1 / 41.9 | 30–38 %, 64–71 %, 61–73 % | 4.2 / 4.6 | 659: the last stage cannot pay |
| 32, 3,000 pt, ×1.04 | 39.0 / 47.8 | the same | 4.4 / 3.6 | 518: the last two stages cannot pay |

It works with a growth of about ×1.02 a prime: about 750 primes go into the sieve over the game, so anything from ×1.03 prices the last stages out. 

What was built:

| change | before | after | why |
| --- | --- | --- | --- |
| who turns the sieve | a share of the computers, set by the player; every wave moved at their number × 4 × the improvements | each prime put in hires its own sieve worker; every wave moves at 32 × the improvements (`rate.sieve`) | Nothing to find and nothing to get wrong; all computers divide. |
| putting a prime into the sieve | free | 10,000 pt, ×1.02 for each one hired (`rate.sievePrice`, `rate.sieveGrowth`) | The author's proposal. The click is the purchase. |
| `autoSieve` | puts in every ready prime | the same, smallest first, as far as the points go | |
| `sieveTool` | 120,000 pt, ×6 | 300,000 pt, ×8 | The improvements are now the only thing that speeds the sieve up; at the old price the middle stages were over in 2–3 min. |
| `moore` (new) | | stage 12, needs `eniac`; 5e10 pt, ×4; each level makes the electronic computers ×1.5 faster (`rate.moore`) | The author's wish, and stage 12 had nothing new. |
| `eniac` first price | 2e9 | 1.5e9 | With everything else in place the wait as stage 11 opens was 1.1 min. |

Effect: 36.9 / 35.4 / 43.9 min (before: 30.2 / 28.4 / 41.3), no wait over 1.0 min. Stages 12–14 take `casual` 4.0, 3.7 and 3.1 min (before: 4.3, 1.6, 1.1). The sieve proves 13 % of stage 5 for `casual` and 30 % for `mash`, then 51–63 % in stages 6–7. The fast bots are now 7 min slower and closer to `casual` than they were, because nothing a quick player does speeds the sieve up any more.

Tried on the way (`mash` / `casual`):

- As first built (`rate.sieve` 32, `sieveTool` as before, `moore` ×2 a level from 2e10 pt): 26.6 / 35.1 min, with stages 12–14 at 1.9, 1.5 and 1.1 min.
- `rate.sieve` 20 or 16 instead of dearer improvements: 30.9 / 38.6 and 35.3 / 43.5 min, but the sieve proves only 9–12 % of its first stage for `casual`.
- `moore` ×2 a level at 1e11 pt ×6, or at 3e11 pt ×10: the same times as ×1.5 at 5e10 pt ×4 within a minute (compared at `rate.sieve` 20); the smaller step was kept because it is bought more often (4 levels by the end).
- `sieveTool` 200,000 ×8: 34.6 / 42.4. 250,000 ×10: 39.4 / 46.4 with a wait of 1.1 min for `mash`. 400,000 ×6: 32.5 / 41.5 with the last stage at 2.2 min.

A save from before loads with every computer back on trial division, and the primes already in its sieve count as hired (so the next one costs what it would have).

About the split as it was: the author saw a few computers left on trial division after setting it to 0. Not reproduced; the arrows did go to 0, but every computer hired afterwards started on trial division, and the calculators and electronic computers were never part of the split. It no longer exists.

### Spotting composites (2026-12-05)

A note, "合成数の見分け方" / "Spotting composites", gives the tests for 2, 3, 5, 7 and 11 and the difference of two squares. It is in the notes from the start and is shown in the corner when the first stage is done. The game checks none of it: it is for the player who marks composites and goes for primes.

### Marking composites (2026-12-05)

A hand that only ever hits primes keeps its chain (up to ×3), so some players pick out the primes by eye. For them the right button marks a cell as composite, and takes the mark off again.

- A mark is the player's note and settles nothing. The hand leaves a marked cell alone, a click and a long press swept over it alike, so a chain cannot break on it; computers and the sieve work on it as on any other.
- A prime marked by mistake still has to be found. Before the computers are hired (stages 0–3) the stage then waits for the player to take the mark off; the count in the header shows one is missing.
- Dragging with the right button still moves the board; only a right click without a drag marks. A right click on a prime used to act as a left click (it put the prime into the sieve) and now does nothing.
- Marks are saved (`marks` in the save; a save without it loads with none) and go when the number is settled.
- Not done: a way to mark on a touch screen, and marking many cells in one drag.
- The bots do not mark, so the reports say nothing about how much a kept chain is worth.

### The long press and the marks are bought (2026-12-05)

Asked for by the author: the player should come to these in play rather than read about them on the first screen.

- **The first level of `hand` is what makes a long press divide.** Until then only clicks do. Its price and speeds are unchanged. It was called "割り算を速く" ("Faster division") and is now "長押し" ("Hold"), because at first a long press (3 a second) is slower than clicking fast.
- **`mark` (200 pt, once) lets the player mark composites.** On a touch screen the mark button appears with it. A save from before has it already.
- **The price of `mark`** was tried at 50, 100, 150, 200 and 300 pt. It is one more purchase in a first stage that lasts 15–30 s, so `target` is over the 12 purchases a minute at any of them (15.9); at 50–150 pt `mash` is as well (13.5), at 200 it is not (11.9), and at 300 `target` is over in stage 2 too. The whole game takes the same time (37.1 / 35.4 / 44.2 min; before: 36.9 / 35.4 / 43.9). The bots buy it but never mark.
- Verified: `sim.js` checks both rules and the old save. In headless Chromium, 2.5 s of holding on 13 gave 1 division without the upgrade and 7 more with it; a right click marked only once `mark` was bought; "Start over" took both away again. There is no WebGL2 there, so its warning over the board was hidden for the test.

## The end of the game (2026-12-05)

Clearing the game used to put a box over the board: the equation, thanks, the time, two paragraphs (the Ulam spiral, π(x) ≈ x / ln x) and two buttons. The author: it looks careless, and with no box the pattern of the primes could be looked at.

- **No box.** The equation and the time appear over the board for 9 s and fade (the thanks were dropped the same day); the time stays in the header, with the button that copies the result beside it (it was in the box).
- **The view draws back to two pixels a number**, centred on 1, over a few seconds; a drag or a scroll stops it. Not to the whole board: with all 32 million numbers on screen the primes are an even grain and no line can be seen, while at two pixels (about 460 numbers across) the diagonals of the Ulam spiral show.
- **The two paragraphs are notes now** ("ウラムの螺旋", "π(x) と素数定理"), added after the clear; a game cleared before this has them in its notes too.
- The sound is in `SOUND.md`.

Found on the way: **seen from far away the board broke up into light and dark squares.** A pixel that covers several numbers is drawn from up to 4 × 4 samples, and on a square grid those could all fall on one colour of the chessboard, on which every prime but 2 has the same colour. Every other row of samples is now shifted by half a step.

Verified in headless Chromium, on a board with every number settled: no box; the header shows the time; the text over the board reads "π(32,452,843) = 2,000,000 / 遊んでくれてありがとう！ / クリア時間 58:50"; the Ulam note appears and both notes are listed; the finale starts 80 oscillators and the last stage's own fanfare none; no console error. Screenshots of the whole board before and after the change to the samples show the squares and then an even grain; one at two pixels a number shows the diagonals. Not verified: the move of the view itself (frames hardly run in the headless browser), and how it all looks and sounds to a person.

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
- `sim.js` checks the marks each time it runs: the hand refuses a marked number, a marked prime is not found by hand, marks survive a save and go when the stage is cleared.
- The page in headless Chromium (2026-12-05, software WebGL, pointer events sent by script): a right click marks and unmarks, a left click on a marked cell shows why nothing happens, the tooltip names the mark, a right drag marks nothing, the cross is drawn, and `hand` reads 100 pt, 1.0 → 3.0 a second; no console error. Not tried with a real mouse.
- The new note in headless Chromium (2026-12-05): nothing is shown at the start, it appears in the corner once stage 0 is cleared, and it opens from the notes as 2 / 8; no console error.
- The equation in the header in headless Chromium (2026-12-05, panel 323 px wide inside): 34 px at the start, 31 px for π(32,761) = 3,512, 21 px for π(32,452,843) = 1,999,999, never wider than the panel; before, it stayed at 34 px and stuck out from π(32,761) = 1,423 on. The equation in the win box fits at 30 px.
- `sim.js` checks the sieve workers each time it runs: a prime cannot be put in without the points, putting it in pays, the price grows, buying the sieve takes no computer away, the count survives a save, and a save from the time of the split loads.
- The page in headless Chromium (2026-12-05), played to stage 5 through the debug handle: no split control; the line under the sieve reads "篩係 0 人　次の素数を篩にかける：10,000 pt"; a click on the chip 2 without the points shows why; with them it hires (1 人, next 10,200 pt); `moore` shows "1台 計算手 1,000 → 1,500 人分"; no console error.
- The new targets catch the old fault: before the change the report marked stage 0 for every bot (3–7 purchases in one look, 36–57 a minute).
- The page was opened in headless Chromium (2026-12-04, after the limit was raised): it starts, plays to stage 6 through the debug handle, autosaves and comes back after a reload, with no console or WebGL error.

## Undecided

- **The stage-against-the-one-before target.** Each early stage is ×2.8 the size of the last and they take one or two minutes, so ×1.6 may be asking too much there; the long waits it was meant to catch are gone. Either the target should start later (say from stage 5), or the early stage sizes should be redrawn.
- What the last two stages should be. They are no longer over in a minute, but both still run on the automatic sieve.
- Whether the electronic computers should outrun the sieve in stages 11–12 for a slow player.
- The target values themselves are first guesses.
- Whether the first purchase should come later than the third prime, and so whether the special primes among the first nine should pay less.
- Calibration against real play: a log of stage and purchase times from a few first-time players would show how far the bots are from people.
