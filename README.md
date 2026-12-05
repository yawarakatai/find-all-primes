# π(32,452,843)

**すべての素数を見つけてください / Find all the primes.**

[![π(32,452,843)](public/og.png)](https://find-all-primes.yawarakatai.com/)

**[ブラウザで遊ぶ / Play in your browser](https://find-all-primes.yawarakatai.com/)**
---

An incremental game for the browser.

Check the numbers from 1 to 32,452,843 on an Ulam spiral, and find all the primes.

It took me about an hour to finish.

ウラムの螺旋上にある 1 から 32,452,843 までの数を調べ、すべての素数を見つけ出すブラウザゲームです。

自分の場合、クリアまで 1 時間くらいかかりました。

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
- [`HARD.md`](HARD.md): the hard mode, the mark at the top of a chain's climb, and what the share text does.

## Feedback

Bugs and impressions are welcome in the [issues](https://github.com/yawarakatai/find-all-primes/issues).

© 2026 yawarakatai. No licence is granted: the source is here to be read.
