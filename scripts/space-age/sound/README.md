# Sound and music for space

**28 December 2026.** Everything the game plays in space is made here, and lies ready in `public/audio/space` (5.4 MB). How the game plays it: `src/runtime/spaceSound.js`.

`python make.py <folder>` (numpy, scipy, ffmpeg) makes them all as WAV and says how loud each is; about two minutes. `kit.py` holds the instruments, `effects.py` the engines, guns, hyperdrive and black hole, `music.py` Exploring and Battle, `techno.py` the two techno pieces. In `make.py`, `ALL` is what the owner listened to on 28 December ("all sounds great") and `GAME` the single sounds cut from the same makers, as a game needs them: an engine at half and at full thrust, one bolt, one missile. `page/index.html` is the page `ALL` is heard on; it wants the files beside it as MP3.

- Everything is worked out from sums and noise. No recording, sample or melody of anybody else is in it.
- Exploring is 66 beats a minute, Battle and the techno 132, all in D minor, so one goes over into the other on the beat.
- What goes round holds 0.1 s of its other end at each end of its file: it is played from 0.1 s and goes round after the seconds in `MUSIC` and `ROUNDS` of `spaceSound.js`. An engine made anew at another length needs its figure there changed too.
- To put new ones in the game: make them, then `ffmpeg -i x.wav -b:a 112k x.mp3` for music and `80k` for the rest, into `public/audio/space`. A test says so when a file is missing there or is played by nothing.
- The ships and how fast they shoot are those of `src/Game/Space/fly/flight.js` on `claude/project-thread-0jqvrg`.
# Sound and music for space

**28 December 2026.** Everything the game plays in space is made here, and lies ready in `public/audio/space` (5.2 MB). How the game plays it: `src/runtime/spaceSound.js`.

`python make.py <folder>` (numpy, scipy, ffmpeg) makes them all as WAV and says how loud each is; about two minutes. `kit.py` holds the instruments, `effects.py` the engines, guns, hyperdrive and black hole, `music.py` Exploring and Battle, `techno.py` the two techno pieces. In `make.py`, `ALL` is what the owner listened to on 28 December ("all sounds great") and `GAME` the single sounds cut from the same makers, as a game needs them: an engine at half and at full thrust, one bolt, one missile. `page/index.html` is the page `ALL` is heard on; it wants the files beside it as MP3.

- Everything is worked out from sums and noise. No recording, sample or melody of anybody else is in it.
- Exploring is 66 beats a minute, Battle and the techno 132, all in D minor, so one goes over into the other on the beat.
- What goes round holds 0.1 s of its other end at each end of its file: it is played from 0.1 s and goes round after the seconds in `MUSIC` and `ROUNDS` of `spaceSound.js`. An engine made anew at another length needs its figure there changed too.
- To put new ones in the game: make them, then `ffmpeg -i x.wav -b:a 112k x.mp3` for music and `80k` for the rest, into `public/audio/space`. A test says so when a file is missing there or is played by nothing.
- The ships and how fast they shoot are those of `src/Game/Space/fly/flight.js` on `claude/project-thread-0jqvrg`.
