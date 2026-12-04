# π(32,452,843)

**すべての素数を見つけてください。 / Find all the primes.**

[![π(32,452,843)](public/og.png)](https://find-all-primes.yawarakatai.com/)

**Play: <https://find-all-primes.yawarakatai.com/>**

An incremental game in the browser. There are 2,000,000 primes up to 32,452,843, laid out on an Ulam spiral, and the goal is to find every one: by trial division with your own hand at first, then with hired computers (people), a sieve, mechanical calculators and electronic computers. One run takes about 40 minutes. Japanese and English.

32,452,843 までの素数 2,000,000 個を、ウラムの螺旋の上でひとつ残らず見つけるブラウザゲームです。最初は自分の手で割り算をし、やがて計算手を雇い、篩にかけ、機械式計算機と電子計算機を使います。1周はおよそ40分です。

## Running it

Open `public/index.html` in a browser. There is nothing to install or build.

`sim.js` and `analyze.js` are balance tools: a bot plays the game and reports the pace.

```
node sim.js
node analyze.js
```

## Notes on how it was made

- [`BALANCE.md`](BALANCE.md): how the balance is tuned and where it stands.
- [`SOUND.md`](SOUND.md): what makes which sound.
- [`NOTES.md`](NOTES.md): how the notes in the game are written, and what adds them.
- [`LIMIT.md`](LIMIT.md): what the limit costs, and how it was raised.
- [`RELEASE.md`](RELEASE.md): what was added for the public page, and what is still open.

## Feedback

Bugs and impressions are welcome in the [issues](https://github.com/yawarakatai/find-all-primes/issues).

© 2026 yawarakatai. No licence is granted: the source is here to be read.
