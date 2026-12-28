/*! Open Historia — the sound of a strike © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Can you just include this sound when a Ion cannon is launched too?" (a player, 2026-12-07).
//
// An orbital beam (an ion cannon: runtime/strikes.js) is heard as the map plays it (Game/Map/StrikeLayers.jsx): for
// each beam it shows, a charge that whines up while the beam gathers high over the side that fired it, a crack and a
// deep boom as it comes down, and a hum while it holds, falling away as it fades (Map/strikeScene.js BEAM's times).
//
// The shot is HazePURPLEx's own recording (public/audio/strikes/ion-cannon.mp3, credited beside it), played from the
// moment each beam begins to gather. A player may have their own instead, on their own machine: a file they put at
// public/sounds-local/ion-cannon.mp3 (or .ogg, .wav), which the repository never takes (.gitignore), is played in
// its place. Where neither can be had (the file did not load), it is MADE, as the vault door's sounds are
// (vaultSounds.js): a charge that whines up, a crack and a boom, and a hum. Sound effects off, nothing is heard.

// How loud, of full: under the music.
const LEVEL = 0.45;
// The most beams of one strike heard: more is only noise.
const HEARD_MOST = 3;
// A player's own sound, where they put one (fetched once, in this order).
// (A player's own first, then the game's.)
export const OWN_ION_CANNON_SOUNDS = Object.freeze(["/sounds-local/ion-cannon.mp3", "/sounds-local/ion-cannon.ogg", "/sounds-local/ion-cannon.wav", "/audio/strikes/ion-cannon.mp3"]);

const noiseBuffer = (context) => {
  const buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  return buffer;
};

// `makeContext` makes an AudioContext (or a stand-in under test); `enabled` says whether sound effects are on, `volume` how loud (0 to 1);
// `fetchOwn(url)` resolves with an ArrayBuffer of a player's own sound, or null. Every method is safe to call with no
// audio at all: it does nothing.
export const createStrikeSounds = ({ makeContext, enabled = () => false, volume = () => 1, fetchOwn = null } = {}) => {
  let context = null;
  let master = null;
  let noise = null;
  // A player's own ion cannon sound: undefined until looked for, then a decoded buffer or null.
  let own;
  let looking = null;

  const ready = () => {
    if (!enabled()) return false;
    if (!context) {
      try {
        context = makeContext();
      } catch {
        context = null;
      }
      if (!context) return false;
      master = context.createGain();
      master.connect(context.destination);
      noise = noiseBuffer(context);
    }
    master.gain.value = LEVEL * volume();
    if (context.state === "suspended") context.resume?.().catch?.(() => {});
    return true;
  };

  const lookForOwn = () => {
    if (own !== undefined || looking || typeof fetchOwn !== "function") return looking;
    looking = (async () => {
      for (const url of OWN_ION_CANNON_SOUNDS) {
        try {
          const bytes = await fetchOwn(url);
          if (bytes) {
            own = await context.decodeAudioData(bytes);
            return own;
          }
        } catch { /* not there, or not a sound: the next */ }
      }
      own = null;
      return null;
    })();
    return looking;
  };

  const hiss = ({ at, length, type, frequency, to = frequency, q = 1, peak, attack = 0.006 }) => {
    const source = context.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(frequency, at);
    if (to !== frequency) filter.frequency.exponentialRampToValueAtTime(to, at + length);
    filter.Q.value = q;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(peak, at + Math.min(attack, length / 3));
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    source.connect(filter).connect(gain).connect(master);
    source.start(at, Math.random() * 0.5);
    source.stop(at + length + 0.02);
  };

  const tone = ({ at, length, type = "sine", from, to = from, peak, attack = 0.008, hold = 0 }) => {
    const oscillator = context.createOscillator();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, at);
    if (to !== from) oscillator.frequency.exponentialRampToValueAtTime(to, at + length);
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(peak, at + Math.min(attack, length / 2));
    if (hold > 0) gain.gain.setValueAtTime(peak, at + Math.min(attack, length / 2) + hold);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    oscillator.connect(gain).connect(master);
    oscillator.start(at);
    oscillator.stop(at + length + 0.02);
  };

  // One beam, as the map plays it: `at` when it begins to gather; then how long it gathers, holds and fades (s).
  const synthBeam = (at, { gathers, drops, holds, fades }) => {
    const down = at + gathers + drops;
    // The charge: a whine that climbs, with a crackle growing under it.
    tone({ at, length: gathers + drops, type: "sawtooth", from: 140, to: 1900, peak: 0.12, attack: gathers * 0.8 });
    tone({ at, length: gathers + drops, type: "sine", from: 280, to: 3800, peak: 0.07, attack: gathers * 0.8 });
    hiss({ at: at + gathers * 0.3, length: gathers * 0.7 + drops, type: "bandpass", frequency: 2500, to: 6000, q: 3, peak: 0.12, attack: gathers * 0.5 });
    // It comes down: a crack, a falling zap and a deep boom.
    hiss({ at: down, length: 0.35, type: "highpass", frequency: 1500, peak: 0.75 });
    tone({ at: down, length: 0.6, type: "square", from: 2400, to: 160, peak: 0.16 });
    tone({ at: down, length: 1.6, type: "sine", from: 90, to: 28, peak: 0.85, attack: 0.01 });
    hiss({ at: down, length: 1.9, type: "lowpass", frequency: 600, to: 90, peak: 0.6, attack: 0.01 });
    // It holds: a hum and a sizzle, falling away as it fades.
    tone({ at: down + 0.05, length: holds + fades, type: "sawtooth", from: 110, to: 92, peak: 0.07, attack: 0.15, hold: holds * 0.6 });
    hiss({ at: down + 0.05, length: holds + fades, type: "bandpass", frequency: 3200, q: 1.5, peak: 0.08, attack: 0.1 });
  };

  return {
    // An orbital beam strike begins `delay` seconds from now; `starts` is when each beam it shows begins to gather
    // (s, from the strike's start), and `times` the beam's own times (strikeScene.js BEAM).
    ionCannon: ({ delay = 0, starts = [0], times }) => {
      if (!ready() || !times) return;
      const now = context.currentTime + Math.max(0, delay);
      const heard = starts.slice(0, HEARD_MOST);
      const play = () => {
        if (own) {
          for (const start of heard) {
            const source = context.createBufferSource();
            source.buffer = own;
            source.connect(master);
            source.start(Math.max(context.currentTime, now + start));
          }
          return;
        }
        for (const start of heard) synthBeam(now + start, times);
      };
      if (own !== undefined || typeof fetchOwn !== "function") {
        play();
        return;
      }
      // (A player's own sound is looked for once; the first strike waits the moment that takes.)
      Promise.resolve(lookForOwn()).then(play, play);
    },
  };
};

// The game's own: one AudioContext for every strike, made when the first is heard. `enabled`, whether sound effects
// are on (vaultSounds.js soundEffectsEnabled: passed in, so this loads in plain Node).
let shared = null;
export const strikeSounds = (enabled, volume) => {
  if (!shared) {
    shared = createStrikeSounds({
      enabled,
      volume,
      makeContext: () => {
        const Context = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        return Context ? new Context() : null;
      },
      fetchOwn: async (url) => {
        const answer = await fetch(url, { cache: "no-store" });
        const type = answer.headers?.get?.("content-type") ?? "";
        // (A missing file is often answered with the app's own page: that is no sound.)
        if (!answer.ok || type.includes("text/html")) return null;
        return answer.arrayBuffer();
      },
    });
  }
  return shared;
};
