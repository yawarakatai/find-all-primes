# Sound

Every sound is synthesised in `public/index.html` (`SFX`); there are no audio files. This says what each part of the game sounds like and why, because none of it can be checked by a test: it has to be listened to.

## Who makes which sound

| what happens | sound | on the beat? |
| --- | --- | --- |
| a division by hand | a wooden knock, heavier when it divides | no: at once, it is the player's own rhythm |
| a prime found by hand | a lead note that climbs a pentatonic scale with the chain, over a bass note | no |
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
