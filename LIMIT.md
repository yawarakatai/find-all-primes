# The limit

The game counts primes up to N = 32,452,843, the 2,000,000th prime. Until 2026-12-04 it was the 1,000,000th, 15,485,863.

## What is held for every number

| | before | now |
| --- | --- | --- |
| which numbers are prime | smallest prime factor, 2 bytes a number: 30 MB, 513 ms to build at the old limit | one bit for each odd number: 2 MB, 187 ms at the new limit |
| the state of each cell | 1 byte a number: 15 MB | 1 byte a number: 31 MB |
| the texture the page draws from | one number a texel (R8UI), 4096 × 3781 | four numbers a texel (RGBA8UI), 4096 × 1981 |
| a save | the whole state, 15 MB | the whole state, 31 MB |

- The smallest prime factor was only used to show a factor (`n = factor × rest`), so it is now found by trial division when asked for.
- The texture holds four numbers a texel so that it asks for no larger a texture than before (4096). One number a texel would have needed 7,924 rows, more than some devices allow.
- `SQRT_LIMIT`, `SIDE` and `HALF` are worked out from N. They used to be written out and had to be changed by hand with it.
- A save made under the old limit still loads: its state is the first part of the new one, and a game that was won goes on from stage 13.

## Verified (2026-12-04)

- The bit sieve agrees with plain trial division on every number up to 200,000, the last 200,000 below N, and 200,000 random ones; π(N) = 2,000,000, and the 781 palindromes are as many as the old table gave. `sim.js` repeats a shorter form of this check each time it runs.
- In headless Chromium (software WebGL, MAX_TEXTURE_SIZE 8192): the board at stage 6 is the same picture as before the change; with a pattern written over all 32 million cells (diagonal stripes in the grid layout, square rings in the spiral) both layouts draw it without a break; no WebGL or console error.
- The page autosaves and comes back after a reload (stage, primes found, points).
- Saves made by the game before the change, in stage 5, in stage 13 and finished, load and play on to 2,000,000 primes (checked in Node with both versions of `logic.js`).
- Not verified: a real phone, in particular one whose largest texture is 4096, and how long a 31 MB save takes there. On this machine building the save takes 24 ms.

## Going further

Measured in Node; nothing here is built.

| limit | N | bit sieve | state at 1 byte | primes to put into the sieve |
| --- | --- | --- | --- | --- |
| 5,000,000th prime | 86,028,121 | 5 MB (not built) | 82 MB | 1,147 |
| 10,000,000th prime | 179,424,673 | 11 MB, 0.4 s | 171 MB | 1,587 |
| 100,000,000th prime | 2,038,074,743 | 121 MB, 9 s | 1.9 GB | 4,687 |

- The texture holds 67 million numbers as it is; beyond that it needs another layout, or the state packed below a byte (most cells are one of three states).
- The save grows with the state and is written every 30 s, so it would have to be packed or written as differences.
- Each ×2.8 is one more stage, which needs something new in it (see `BALANCE.md`: the stage added this time brought 1.2 min).
- The 100,000,000th prime is out of reach of this design: the state alone, and several thousand million crossings by the sieve.
