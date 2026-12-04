# Notes

The notes are the game's explanations: fifteen short texts in `STR.<lang>.cards` in `public/index.html`, read from the book button at the bottom of the panel.

## How a note is written (2026-12-05)

A note is read later, in the notes, by someone who no longer remembers the moment it was added. So each one stands on its own and has the same three parts:

1. what the thing is, in a sentence or two;
2. why it works, with one worked example in numbers (97 is used for both shortcuts of trial division, so they can be compared), or for a note on history, who and when;
3. last and set apart, "このゲームでは：" / "In this game:", what it does here.

Until this date a new note was shown in full in the top left corner for 9 s while the game went on. Nobody can read a paragraph while playing, so the corner now only says that a note was added and which ("ノートに追加：…"), for 6 s. A click on that notice, or on the notes button while it has its dot, opens the newest note.

## The notes and what adds them

| note | added when |
| --- | --- |
| primes | the game starts (no notice: the first screen says the same) |
| rules (spotting composites) | always in the list; the notice comes when the first stage is cleared |
| sqrt, table, segment, mr | the upgrade of that name is bought |
| computers | the first computer is hired |
| sieve | the sieve is bought |
| eratos | the first prime is put into the sieve |
| p2 | the second prime becomes ready for the sieve |
| calculator, eniac, moore | the first of each is bought |
| ulam, pix | the game is cleared |

A game saved before a note existed gets it without a notice, for whatever it already owns.

## What the review of the old notes found (2026-12-05)

- **primes** said a click divides by "2, 3, 5, …". At the start the game divides by 2, 3, 4, …; dividing by primes only is a later upgrade. It also mixed the idea with the controls; the controls are now the last part.
- **sqrt** stated the fact without the reason. It now has the one-line proof and the saving in numbers.
- **table** spoke of a "素数表" that exists nowhere in the game; the upgrade is called "素数だけで割ればいい".
- **sieve** did not say what its advantage is (no division at all), nor that a click hires a worker and costs points.
- **p2** now has an example (5 starts at 25) and the consequence the game relies on: below p², what is left standing is proven.
- **segment** did not say why it is done or what it does in the game.
- **mr** leaned on "これを強めたもの" without saying what the test is. It now states the property, why a failure proves compositeness, and what a "test" costs in the game.
- **pix** used π(x) without saying what it means, though it is the title of the game and the equation in the header.
- **ulam** did not say that the board is the spiral.
- No note said where to find anything in the game; "In this game" does.

## Facts

The history is written from general knowledge and **has not been checked against sources**. The claims a reader could hold against the game:

- de Prony's logarithm tables in the 1790s, computed by dozens of people by addition and subtraction, many of them former hairdressers.
- Kulik's table of factors up to about 100 million, about twenty years' work; D. N. Lehmer's list of primes up to 10,006,721 (1914).
- Pascal 1642, Leibniz in the 1670s, Thomas de Colmar's Arithmometer; D. H. Lehmer's bicycle-chain sieve (1927) and photoelectric sieve (1932, about 5,000 numbers a second).
- ENIAC: finished 1945, about 18,000 tubes, about 30 tons, 5,000 additions a second, first programmed by six women who had been computers.
- 2¹²⁷ − 1 (Lucas, 1876) the largest known prime until 1951; SWAC found five Mersenne primes in 1952.
- Moore: 1965, doubling every year; 1975, every two years.
- Miller 1976, Rabin 1980; bases 2, 3, 5, 7 decide every number below 3,215,031,751.
- Ulam 1963; n² + n + 41 prime for n = 0 … 39 (Euler).
- Gauss's guess at about fifteen; the prime number theorem proved in 1896. The values x / ln x ≈ 1,876,397 and Li(x) ≈ 2,000,352 for x = 32,452,843 were taken over from the text that was there.
- Eratosthenes: librarian at Alexandria, the sieve known through Nicomachus, the measurement of the Earth from the shadow at Alexandria and the sun overhead at Syene.

## Photo mode (2026-12-05)

The camera button beside the board, or the P key, hides everything but the board, for screenshots; P or Esc brings it back. It is there at any time. The button stays where it was, invisible until the pointer is over it, so that there is a way back without a keyboard.

## Verified

In headless Chromium (2026-12-05), with purchases made through the page: hiring a computer shows "ノートに追加：計算手（コンピューター）" and no text of the note; buying the sieve at once adds its name to the same notice; a click on the notice opens the newest note and hides it; seven more purchases list seven names; the notes button opens the newest; the tallest note is 605 px high in a 720 px window (a note that does not fit scrolls); P hides the panel and widens the board from 920 to 1,280 px, Esc undoes it; no console error. One note and photo mode were looked at in screenshots. The English texts were not looked at on the page.
