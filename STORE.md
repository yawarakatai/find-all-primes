## The video

A square video of a whole game, 22 s at 30 frames a second, with the game's own sound. Two files, neither committed:

- `dist/find-all-primes-2160.mp4`, 2160 × 2160 (119 MB), for YouTube;
- `dist/find-all-primes-1080.mp4`, the same frames made smaller (41 MB), for where 2160 is too large.

`store/video.mjs` makes the frames and the sound. The bot of `sim.js` plays through the debug handle with the UI hidden, and every frame is one screenshot; the page's own clock is kept from moving the game, so the pace is the script's. Each stage gets a fixed number of frames whatever it takes in the game (the first, where the numbers can be read, about 3 s; the middle ones 0.8 s each), the view follows the stage, and at the end it moves in to three pixels a number and holds. The equation above the board is the script's own, with the numbers the game's header shows (the stage's limit and the primes found).

**The sound** is not recorded: a headless browser plays nothing. The page is given an `OfflineAudioContext` in place of its `AudioContext`, which the script renders one video frame at a time, and the page's `performance.now` is the video's time, so the game's own sound code schedules its notes on the frames that show them. The bot's hand is far faster in video time than a hand is, so of its divisions one a frame is heard, of its primes one every third frame, and none after stage 4, when machines do the work; a broken chain is not heard. Everything else is what the game plays.

```
nix shell nixpkgs#chromium nixpkgs#nodejs -c node store/video.mjs "$PWD/public/index.html" /tmp/frames /tmp/video-profile
nix shell nixpkgs#ffmpeg -c ffmpeg -framerate 30 -i /tmp/frames/f%05d.png -i /tmp/frames/sound.wav -c:v libx264 -crf 18 -pix_fmt yuv420p -af loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=out:st=21.7:d=0.5 -c:a aac -b:a 192k -shortest -movflags +faststart dist/find-all-primes-2160.mp4
```

(add `-vf scale=1080:1080:flags=lanczos` for the smaller one; a third argument of 1 to the script makes frames of 1080 directly, and a fourth stops after that stage, for a trial.)

Asked for by the author after a first version (1080, silent, with the game's address shown at the end): no address, as it looked like spam; a higher resolution; sound.

Checked (2026-12-05): three of the 668 frames, from the first stage, the middle and the end; the sound's level a second (it rises through the game and is never silent while the game runs; peak 0.73 before levelling, −1.5 dB after, mean −16.6 dB). **Not checked: the video in motion, and the sound by ear.** Whether it is pleasant is for the author to say.

- **It shows the answer**, as the last screenshot does.
- The first stage is drawn at 70 px a number, not the 90 the game uses: the page caps the scale at 140 device pixels, which is 70 at twice the resolution.
