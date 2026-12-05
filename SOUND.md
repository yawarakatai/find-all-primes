# Sound

Every sound is synthesised in `public/index.html` (`SFX`); there are no audio files. This says what each part of the game sounds like and why, because none of it can be checked by a test: it has to be listened to.

## Who makes which sound

| what happens | sound | on the beat? |
| --- | --- | --- |
| a division by hand | a wooden knock, heavier when it divides | no: at once, it is the player's own rhythm |
| a prime found by hand | a lead note that climbs a pentatonic scale with the chain, over a bass note | no |
| the 10th, 20th, … prime in a row by hand (the top of the scale, two octaves; the 11th starts again at the bottom) | a C major sweep of bells up to C6, after the lead note; the ten primes are drawn on the board, and the chain (in the hard mode, the equation) swells | no |
| a composite found by hand | a low knock | 16th notes |
| a division by a computer or a machine | a faint tap, at most one every 0.3–0.8 s, at uneven times | no |
| a prime found by a computer or a machine | one soft bell; the prime picks the tone of the current chord | eighth notes |
| the sieve crossing out, a prime joining it, the fronts passing a ring | bells on the current chord | no |

The chord (C – Am – F – G) moves on when the sieve's fronts pass into a new ring of the spiral, and now also when computers find primes, at most once every 2.5 s.

## The computers' sounds were remade (2026-12-05)

The author, after playing: the computers digging and finding primes sound the same every time and are not pleasant; early on the sieve made the game sound like thoughtful background music, and now the computers put a beat under everything.

What it was:

- Every division by a computer was a knock on the next free 16th note at 96 BPM. With a few computers that fills every 16th: a drum track at 6.4 hits a second, from stage 4 to the end.
- Every prime a computer found played the same three notes of the chord, and before the sieve exists (stages 4–6) nothing moved the chord on, so it was C–E–G each time.

What it is now:

- A division by a computer is a faint tap, off the grid and at uneven times, at most about two a second however many computers there are. It says that work is going on and no more.
- A prime found by a computer is a single soft bell. The prime chooses which of six chord tones over two octaves, and these finds move the chord on, so they make a slow line of their own before the sieve exists and join the sieve's afterwards.

Not verified by ear: this was written without listening. In headless Chromium the new sounds were sent 50 times with the audio running and raised no error; whether it is pleasant is for the author to say.

Undecided:

- Late in the game thousands of primes a second are found, so the bells fill every eighth note. That is a pulse again, though a pitched one. If it is too much, they could thin out as the rate rises.
- The hand's composite knock is still on the 16th-note grid.

## Sounds piling up late in the game (2026-12-05)

Reported by the author around stage 13: when the sieve reaches the edge, sounds stack up until it sounds broken; perhaps the electronic computers.

Two sounds had no limit on how often they start:

- **A special prime found by a machine** started a run of 3–6 bells each time, and wrote a line in the ticker. Late in the game the machines find hundreds of twins and palindromes a second. This was the larger part, and the guess about the electronic computers was right.
- **A prime put into the sieve** played its note each time. The automatic sieve (from stage 13) puts in every prime that is ready at once, and many become ready together when a stage opens, which is the moment the sieve "reaches the edge".

Now the machines' special primes share one run of bells and one ticker line every half second, the automatic sieve's notes are held to one every 150 ms, and a limiter sits before the output so that anything else that piles up cannot clip. What the hand does always sounds.

Measured in headless Chromium by counting the oscillators started in one frame: 300 twins found by machines 1,802 → 8; 50 palindromes 400 → 0 (inside the same half second); 200 primes put in by the automatic sieve 400 → 2; one prime put in by a click 2 → 2. Not listened to.

## Clearing the game (2026-12-05)

Clearing the game played the same six bells as clearing a stage. It now has a finale of its own: the whole progression once through (C – Am – F – G – C), each chord a run of six bells over a bass note, then the home chord held over two octaves for about four seconds; 80 oscillators against the 12 of a stage. The last stage no longer plays the stage fanfare first. Not listened to.

## No finale (2026-12-05, later)

The author found the finale too long, and like a station melody (the departure chimes of Japanese railways are even runs of bell notes over a chord progression, which is what it was). A shorter one was written (three chords struck whole, F – G – C, about three seconds) and dropped before anyone heard it: the author asked for the same sound as clearing a stage. So the last stage plays the stage fanfare like any other, and there is no sound of its own for clearing the game.
