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
| primes | the game starts |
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
- The Riemann hypothesis: the note said "still unsolved". Changed on 2026-12-05, as the author means to post the game with that news: a proof found with Claude was announced on 2026-11-20 by Levent Alpöge of Anthropic and checked in Lean the day after; there is no paper a person can read and mathematicians have not accepted it yet (from a web search on 2026-12-05). The note says only that much, without names, and **will be out of date once the proof is accepted or withdrawn**.
- Eratosthenes: librarian at Alexandria, the sieve known through Nicomachus, the measurement of the Earth from the shadow at Alexandria and the sun overhead at Syene.

## Where the notes are read (2026-12-05, later the same day)

- **A list on the left, the text on the right.** The notes used to be a row of small buttons above the text, wrapping over three lines once there were a dozen; the author found it hard to read. The box is now one size for every note (780 × 600 px at most), so the list does not move when another note is picked, and a long note scrolls. On a screen under 700 px wide the list goes above the text instead.
- **Read and unread.** A note that has not been opened is bright and bold with a dot; one that has been opened is dim. Which were opened is kept in `localStorage` (`pi-read`), apart from which were given (`pi-cards`). Someone who played before this gets everything they had as read. A stricter rule was tried and dropped the same day (read only after three seconds open with the end of the text in view): the author found "opened once" enough. The dot on the notes button is there while any note is unread, and the button opens the newest note just added, else the first unread one, else the collection.
- A click outside the box, or Esc, closes it.
- **"Start over" starts the notes over too** (`pi-cards` and `pi-read` are removed; the best time and the settings stay). Before, they lived on, and a new game opened with every note already listed, which the author took for a fault.

## The UI hidden (2026-12-05)

The eye button beside the board, or the P key, hides everything but the board, for screenshots; P or Esc brings it back. It is there at any time. The button stays where it was, invisible until the pointer is over it, so that there is a way back without a keyboard. It was first called "photo mode"; the author asked for a name that says what it does.

**One button for "hide the UI" and "show everything" (later the same day).** The author asked for the two to be one: the button now hides the UI and draws back to the whole board, and leaving puts the view back where it was. If a stage is cleared meanwhile the view stays on the whole board, and leaving fits the new stage (a screenshot showed the view jumping back to the stage; there is a check for it now). Known and accepted by the author: early in the game the whole board is an empty square, as the stage is a few pixels in its middle; the wheel or a pinch zooms in from there.

**The grid is gone.** The board could be switched from the spiral to rows of numbers. The notes, the clear screen and the picture for link previews all speak of the spiral, and the author saw no use for the grid, so the button and its code (in the shader, `logic.js` and `sim.js`'s check) were removed.

The ring on p² (where the next prime becomes usable in the sieve) is a hint for playing: it is not drawn with the UI hidden, nor after the game is cleared. Before, it stayed on the cleared board for good, over the first prime that was never put in the sieve.

## Verified

In headless Chromium (2026-12-05), with purchases made through the page: hiring a computer shows "ノートに追加：計算手（コンピューター）" and no text of the note; buying the sieve at once adds its name to the same notice; a click on the notice opens the newest note and hides it; seven more purchases list seven names; the notes button opens the newest; the tallest note is 605 px high in a 720 px window (a note that does not fit scrolls); P hides the panel and widens the board from 920 to 1,280 px, Esc undoes it; no console error. One note and photo mode were looked at in screenshots. The English texts were not looked at on the page.

## The first screen says one line (2026-12-05)

It used to explain primes, trial division, the points and the marks in one paragraph; the author found it put one off starting. It now has only the line the game goes by, with "素数とは" ("What is a prime?") folded under it. How to play is in the note on primes, which is therefore announced like any other note when the game starts, instead of being marked as read.

Later the same day, all asked for by the author: a "操作方法" ("Controls") button there lists the controls, for a mouse or for touch, whichever the device has; "Start over" brings the first screen back (`pi-first` is removed too), with the language and theme chosen before still selected; the buttons that choose a theme are drawn in that theme's colours.

Tried and dropped the same day: a start button filled with yellow, and a yellow outline on the chosen language and theme. The author found it ugly; the start button is only larger, and the chosen buttons look as they did before.

The controls listed there are only those a new player has: dividing, moving the board and zooming. The long press and the marks were listed too, until the author asked for them to be found in play instead; they are bought now (`BALANCE.md`, "The long press and the marks are bought"), and the note on primes no longer explains them.
