# Sound and music for space: samples

**28 December 2026.** Samples for the owner to listen to. **Nothing in the game plays them yet.**

`python make.py <folder>` (numpy, scipy, ffmpeg) makes all twelve as WAV and says how loud each is; about 30 seconds. `kit.py` holds the instruments, `effects.py` the engines, guns, hyperdrive and black hole, `music.py` the two pieces. `page/index.html` is the page they are heard on; it wants them beside it as MP3.

- Everything is worked out from sums and noise. No recording, sample or melody of anybody else is in it.
- Exploring is 66 beats a minute and Battle 132, both in D minor with the same tune, so one goes over into the other on the beat.
- Exploring, Battle and the black hole go round. Their files hold 0.1 s of the other end at each end: play them from 0.1 s, and go round after 72.72728, 58.18182 and 24 s.
- The ships and how fast they shoot are those of `src/Game/Space/fly/flight.js` on `claude/project-thread-0jqvrg`.
