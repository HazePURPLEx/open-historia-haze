# Sound and music for space: samples

**28 December 2026.** Samples for the owner to listen to. **Nothing in the game plays them yet.**

`python make.py <folder>` (numpy, scipy, ffmpeg) makes all fourteen as WAV and says how loud each is; about a minute. `kit.py` holds the instruments, `effects.py` the engines, guns, hyperdrive and black hole, `music.py` Exploring and Battle, `techno.py` the two techno pieces. `page/index.html` is the page they are heard on; it wants them beside it as MP3.

- Everything is worked out from sums and noise. No recording, sample or melody of anybody else is in it.
- Exploring is 66 beats a minute, Battle and the techno 132, all in D minor, so one goes over into the other on the beat.
- The music and the black hole go round. Their files hold 0.1 s of the other end at each end: play them from 0.1 s, and go round after 72.72728 (Exploring), 58.18182 (Battle), 87.27273 (each techno) and 24 s (the black hole).
- The ships and how fast they shoot are those of `src/Game/Space/fly/flight.js` on `claude/project-thread-0jqvrg`.
