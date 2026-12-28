/*! Open Historia — the sound of space: its music, black holes, the hyperdrive, engines and guns © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner, 28 December 2026: "yes to all do them" (engines, a deep hum near the black hole, music), "all sounds great" of the samples, and "can you also include
// some techno music". The files (public/audio/space) are made from sums and noise by scripts/space-age/sound, whose README says how each is played.
//
// MUSIC plays while the Space screen is open, in place of the game's own (ambientMusic.js, the scene "space", which says when: the music on, the page seen). The
// pieces take turns (IN_TURN). All share a beat, so one goes over into another at the start of a bar. `mood("battle")` is for a battle he flies in.
// EFFECTS have a volume of their own (Settings, Sound). `hole` is the hum near a black hole, `jump` the hyperdrive, `flight` a ship he flies.
// A file is fetched the first time it is to be heard, and a piece of music is let go of when it has gone out: one takes about 30 MB once it is unpacked.
import { musicAddress, musicEnabled, musicVolume } from "./ambientMusic.js";
import { effectsVolume } from "./vaultSounds.js";

// `round`: a sound that goes round, and after how many seconds. Its file has EDGE seconds of its other end at each end, so that the gap an MP3 begins with is not heard.
const EDGE = 0.1, BAR = (4 * 60) / 132;
export const MUSIC = Object.freeze({ exploring: { round: 72.72728, level: 1 }, battle: { round: 58.18182, level: 0.75 }, "techno-dive": { round: 87.27273, level: 0.6 }, "techno-dark": { round: 87.27273, level: 0.6 } });
// Which piece, and how many times round before the next. After the last, the first again. (Out of Space and back, it goes on where it was, so short looks at space
// get to the next piece too.)
export const IN_TURN = Object.freeze([["exploring", 2], ["techno-dive", 2], ["exploring", 2], ["techno-dark", 2]]);
export const ROUNDS = Object.freeze({ "black-hole": 24, way: 5.01889, beam: 2.22, "kestrel-flying": 4.68349, "kestrel-full": 4.61556, "anvil-flying": 4.42905, "anvil-full": 4.6027, "splinter-flying": 4.9746, "splinter-full": 5.56587, "bastion-flying": 4.73429, "bastion-full": 4.57635 });
// How loud each kind is beside the others, at full volume.
const LOUD = Object.freeze({ music: 0.7, hole: 0.5, jump: 0.45, engine: 0.35, guns: 0.4 });
const clamp = (v) => Math.max(0, Math.min(1, v)), FAR = 150, HITS_APART = 0.06, AHEAD = 8, WATCH_MS = 1000, WAY_MS = 1500;
const either = (name, many) => `${name}-${1 + Math.floor(Math.random() * many)}`;

// `makeContext` makes an AudioContext (or a stand-in under test); `fetchBytes(name)` gives a file of public/audio/space; `read` gives { music, effects }, 0 to 1 each.
// Every method is safe to call with no sound to be had: it does nothing.
export const createSpaceSound = ({ makeContext, fetchBytes, read, timers = { set: (fn, ms) => setTimeout(fn, ms), clear: (id) => clearTimeout(id) } }) => {
  let ctx = null, desks = null, hidden = globalThis.document?.visibilityState === "hidden"; const files = new Map();
  const ready = () => {
    if (!ctx) {
      try { ctx = makeContext(); } catch { ctx = null; }
      if (!ctx) return false;
      // (One guard at the end, so that much at once never crackles.)
      const guard = ctx.createDynamicsCompressor(), music = ctx.createGain(), effects = ctx.createGain(), at = read(); guard.threshold.value = -9; guard.knee.value = 6; guard.ratio.value = 12; guard.attack.value = 0.003; guard.release.value = 0.2;
      music.gain.value = at.music * LOUD.music; effects.gain.value = at.effects; music.connect(guard); effects.connect(guard); guard.connect(ctx.destination); desks = { music, effects };
    }
    if (!hidden && ctx.state === "suspended") ctx.resume?.()?.catch?.(() => {});
    return true;
  };
  const file = (name) => { if (!files.has(name)) files.set(name, Promise.resolve().then(() => fetchBytes(name)).then((bytes) => ctx.decodeAudioData(bytes)).catch((error) => { files.delete(name); throw error; })); return files.get(name); };
  // Starts one, unpacked already. `from`: how long it has played before, all its rounds together.
  const start = (name, buffer, desk, { at = ctx.currentTime, from = 0, up = 0.01, level = 1, round = 0, side = 0, rate = 1 } = {}) => {
    const source = ctx.createBufferSource(), gain = ctx.createGain(); source.buffer = buffer; source.playbackRate.value = rate; if (round) Object.assign(source, { loop: true, loopStart: EDGE, loopEnd: EDGE + round });
    gain.gain.setValueAtTime(up ? 0 : level, at); if (up) gain.gain.linearRampToValueAtTime(level, at + up); source.connect(gain); let last = gain; if (side && ctx.createStereoPanner) { last = ctx.createStereoPanner(); last.pan.value = side; gain.connect(last); } last.connect(desk); source.start(at, round ? EDGE + (from % round) : 0);
    return { name, source, gain: gain.gain, at, from, up, level, round };
  };
  const stop = (one, at, down) => { const has = one.level * (one.up ? clamp((at - one.at) / one.up) : 1); one.gain.cancelScheduledValues(at); one.gain.setValueAtTime(has, at); one.gain.linearRampToValueAtTime(0, at + down); one.source.stop(at + down + 0.05); };
  const once = (name, level, { far = 0, side = 0 } = {}) => { if (read().effects <= 0 || !ready()) return; void file(name).then((buffer) => { if (!hidden) start(name, buffer, desks.effects, { level: level / (1 + far / FAR), side }); }).catch(() => {}); };

  // --- Music
  let playing = false, fighting = false, voice = null, turn = 0, change = 0, timer = null, left = null, coming = "";
  const wanted = () => (fighting ? "battle" : IN_TURN[turn][0]);
  const letGo = (name) => timers.set(() => { if (voice?.name !== name && coming !== name) files.delete(name); }, 5000);
  // The first bar of what plays that begins after `soon`.
  const nextBar = (soon) => { const began = voice.at - voice.from; return began + Math.ceil((soon - began) / BAR) * BAR; };
  const bring = async (at = null) => {
    const mine = (change += 1), name = wanted(); coming = name; let buffer; try { buffer = await file(name); } catch { if (mine === change) coming = ""; return; }
    if (mine !== change || !playing) { letGo(name); return; }
    coming = ""; const soon = ctx.currentTime + 0.05, { round, level } = MUSIC[name]; let when = soon, up = 2, from = 0;
    if (voice) { when = at !== null && at > soon ? at : nextBar(soon); up = 1.2; stop(voice, when, 2.5); letGo(voice.name); } else if (left?.name === name) from = left.from;
    left = null; voice = start(name, buffer, desks.music, { at: when, from, up, level, round });
  };
  // (Which round it is in is known by the clock of the sound itself, that stands still with the page out of sight.)
  const watch = () => {
    timer = timers.set(watch, WATCH_MS); if (coming) return; if (!voice) { void bring(); return; } if (voice.name !== wanted()) { void bring(); return; } if (fighting) return;
    const ends = voice.at - voice.from + IN_TURN[turn][1] * voice.round; if (ends - ctx.currentTime > AHEAD) return; turn = (turn + 1) % IN_TURN.length; void bring(ends);
  };
  const music = (on) => {
    if (on === playing || (on && !ready())) return; playing = on;
    if (on) { void bring(); timer = timers.set(watch, WATCH_MS); return; }
    change += 1; coming = ""; timers.clear(timer); if (!voice) return; const now = ctx.currentTime;
    left = { name: voice.name, from: Math.max(0, now - voice.at + voice.from) }; stop(voice, now, 0.9); const { name } = voice; voice = null; letGo(name);
  };
  const mood = (name) => { fighting = name === "battle"; if (playing && (coming || voice?.name) !== wanted()) void bring(); };

  // --- Sounds that go on for as long as something is there: started when first heard, and stopped when not
  const lasting = (name, level) => {
    let one = null, asked = false, much = 0, pace = 1;
    return { set: (to, rate = 1) => {
      const next = read().effects > 0 ? clamp(to) : 0;
      if (next > 0 && !one && !asked) { if (!ready()) return; asked = true; void file(name).then((buffer) => { asked = false; if (much > 0) { one = start(name, buffer, desks.effects, { round: ROUNDS[name], up: 0, level: 0, rate: pace }); one.gain.setTargetAtTime(much * level, ctx.currentTime, 0.12); } }).catch(() => { asked = false; }); }
      if (one && next <= 0) { one.gain.cancelScheduledValues(ctx.currentTime); one.gain.setTargetAtTime(0, ctx.currentTime, 0.12); one.source.stop(ctx.currentTime + 1); one = null; } else if (one && (Math.abs(next - much) > 0.01 || Math.abs(rate - pace) > 0.005)) { one.gain.setTargetAtTime(next * level, ctx.currentTime, 0.12); one.source.playbackRate.setTargetAtTime(rate, ctx.currentTime, 0.12); } else if (one) return;
      much = next; pace = rate;
    } };
  };
  const hum = lasting("black-hole", LOUD.hole);

  return {
    music, mood,
    // How near a black hole he is: 0 (not at all) to 1.
    hole: (near) => hum.set(near ** 1.5),
    jump: () => once("hyperdrive", LOUD.jump),
    // A ship he flies. `set` with every picture: { ship, burn (0 to 1.2, as flight.js has it), beam (it is on), way (he is between two worlds) }. The rest once each, as they happen: `far` in the lengths of flight.js, `side` from -1 (left) to 1.
    flight: () => {
      let key = "", flying = null, full = null, beam = null, lit = false, going = null, last = 0; const road = lasting("way", LOUD.jump), out = () => { flying?.set(0); full?.set(0); beam?.set(0); road.set(0); timers.clear(going); going = null; };
      return {
        set: ({ ship: asked, burn = 0, beam: on = false, way = false }) => {
          const ship = `${asked}-flying` in ROUNDS ? asked : "kestrel"; // (A ship with no engine of its own here has the small one's.)
          if (ship !== key) { out(); key = ship; flying = lasting(`${ship}-flying`, LOUD.engine); full = lasting(`${ship}-full`, LOUD.engine); beam = lasting("beam", LOUD.guns); }
          const go = clamp(burn / 0.62), hard = clamp((burn - 0.62) / 0.58); flying.set((0.2 + 0.6 * go) * Math.cos((hard * Math.PI) / 2), 0.75 + 0.25 * go); full.set(Math.sin((hard * Math.PI) / 2), 0.9 + 0.1 * hard); beam.set(on ? 1 : 0); if (on && !lit) once("beam-opens", LOUD.guns); lit = on;
          if (way && !going) { once("way-begins", LOUD.jump); going = timers.set(() => road.set(1), WAY_MS); } else if (!way && going) { timers.clear(going); going = null; road.set(0); once("way-ends", LOUD.jump); }
        },
        // (Thirteen bolts a second lie over each other: each is quieter, so that together they are as loud as another gun.)
        shot: (what, { side = 0, far = 0 } = {}) => once(what === "bolt" ? either("bolt", 3) : what === "missile" ? either("missile", 2) : "slug", LOUD.guns * (what === "bolt" ? 0.45 : 1), { side, far }),
        hit: ({ side = 0, far = 0 } = {}) => { const now = ctx?.currentTime ?? 0; if (now - last < HITS_APART) return; last = now; once("hit", LOUD.guns, { side, far }); },
        blast: ({ side = 0, far = 0 } = {}) => once("burst-1", LOUD.guns * 0.8, { side, far }), burst: ({ side = 0, far = 0 } = {}) => once("burst-2", LOUD.guns, { side, far }), bump: () => once("bump", LOUD.guns), stop: out,
      };
    },
    // A volume or a switch was changed; and the page is out of sight, or seen again.
    sync: () => { if (!ctx) return; const at = read(); desks.music.gain.setTargetAtTime(at.music * LOUD.music, ctx.currentTime, 0.03); desks.effects.gain.setTargetAtTime(at.effects, ctx.currentTime, 0.03); },
    hide: (away) => { hidden = away; if (!ctx) return; void (away ? ctx.suspend?.() : ctx.resume?.())?.catch?.(() => {}); },
    get playing() { return voice?.name || ""; },
  };
};

// The game's own, made when it is first asked for.
let shared = null;
export const spaceSound = () => {
  if (shared) return shared;
  shared = createSpaceSound({
    makeContext: () => { const Context = globalThis.AudioContext ?? globalThis.webkitAudioContext; return Context ? new Context() : null; },
    fetchBytes: async (name) => { const answer = await fetch(musicAddress(`audio/space/${name}.mp3`, import.meta.env?.BASE_URL)); if (!answer.ok || (answer.headers.get("content-type") || "").includes("text/html")) throw new Error(`no ${name}`); return answer.arrayBuffer(); },
    read: () => ({ music: musicEnabled() ? musicVolume() / 100 : 0, effects: effectsVolume() }),
  });
  globalThis.window?.addEventListener("mapSettings:updated", () => shared.sync());
  globalThis.document?.addEventListener("visibilitychange", () => shared.hide(document.visibilityState === "hidden"));
  return shared;
};
/*! Open Historia — the sound of space: its music, black holes, the hyperdrive, engines and guns © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner, 28 December 2026: "yes to all do them" (engines, a deep hum near the black hole, music), "all sounds great" of the samples, and "can you also include
// some techno music". The files (public/audio/space) are made from sums and noise by scripts/space-age/sound, whose README says how each is played.
//
// MUSIC plays while the Space screen is open, in place of the game's own (ambientMusic.js, the scene "space", which says when: the music on, the page seen). The
// pieces take turns (IN_TURN). All share a beat, so one goes over into another at the start of a bar. `mood("battle")` is for a battle he flies in.
// EFFECTS have a volume of their own (Settings, Sound). `hole` is the hum near a black hole, `jump` the hyperdrive, `flight` a ship he flies.
// A file is fetched the first time it is to be heard, and a piece of music is let go of when it has gone out: one takes about 30 MB once it is unpacked.
import { musicAddress, musicEnabled, musicVolume } from "./ambientMusic.js";
import { effectsVolume } from "./vaultSounds.js";

// `round`: a sound that goes round, and after how many seconds. Its file has EDGE seconds of its other end at each end, so that the gap an MP3 begins with is not heard.
const EDGE = 0.1, BAR = (4 * 60) / 132;
export const MUSIC = Object.freeze({ exploring: { round: 72.72728, level: 1 }, battle: { round: 58.18182, level: 0.75 }, "techno-dive": { round: 87.27273, level: 0.6 }, "techno-dark": { round: 87.27273, level: 0.6 } });
// Which piece, and how many times round before the next. After the last, the first again. (Out of Space and back, it goes on where it was, so short looks at space
// get to the next piece too.)
export const IN_TURN = Object.freeze([["exploring", 2], ["techno-dive", 2], ["exploring", 2], ["techno-dark", 2]]);
export const ROUNDS = Object.freeze({ "black-hole": 24, beam: 2.22, "kestrel-flying": 4.68349, "kestrel-full": 4.61556, "anvil-flying": 4.42905, "anvil-full": 4.6027, "splinter-flying": 4.9746, "splinter-full": 5.56587, "bastion-flying": 4.73429, "bastion-full": 4.57635 });
// How loud each kind is beside the others, at full volume.
const LOUD = Object.freeze({ music: 0.7, hole: 0.5, jump: 0.45, engine: 0.35, guns: 0.4 });
const clamp = (v) => Math.max(0, Math.min(1, v)), FAR = 150, HITS_APART = 0.06, AHEAD = 8, WATCH_MS = 1000;
const either = (name, many) => `${name}-${1 + Math.floor(Math.random() * many)}`;

// `makeContext` makes an AudioContext (or a stand-in under test); `fetchBytes(name)` gives a file of public/audio/space; `read` gives { music, effects }, 0 to 1 each.
// Every method is safe to call with no sound to be had: it does nothing.
export const createSpaceSound = ({ makeContext, fetchBytes, read, timers = { set: (fn, ms) => setTimeout(fn, ms), clear: (id) => clearTimeout(id) } }) => {
  let ctx = null, desks = null, hidden = globalThis.document?.visibilityState === "hidden"; const files = new Map();
  const ready = () => {
    if (!ctx) {
      try { ctx = makeContext(); } catch { ctx = null; }
      if (!ctx) return false;
      // (One guard at the end, so that much at once never crackles.)
      const guard = ctx.createDynamicsCompressor(), music = ctx.createGain(), effects = ctx.createGain(), at = read(); guard.threshold.value = -9; guard.knee.value = 6; guard.ratio.value = 12; guard.attack.value = 0.003; guard.release.value = 0.2;
      music.gain.value = at.music * LOUD.music; effects.gain.value = at.effects; music.connect(guard); effects.connect(guard); guard.connect(ctx.destination); desks = { music, effects };
    }
    if (!hidden && ctx.state === "suspended") ctx.resume?.()?.catch?.(() => {});
    return true;
  };
  const file = (name) => { if (!files.has(name)) files.set(name, Promise.resolve().then(() => fetchBytes(name)).then((bytes) => ctx.decodeAudioData(bytes)).catch((error) => { files.delete(name); throw error; })); return files.get(name); };
  // Starts one, unpacked already. `from`: how long it has played before, all its rounds together.
  const start = (name, buffer, desk, { at = ctx.currentTime, from = 0, up = 0.01, level = 1, round = 0, side = 0, rate = 1 } = {}) => {
    const source = ctx.createBufferSource(), gain = ctx.createGain(); source.buffer = buffer; source.playbackRate.value = rate; if (round) Object.assign(source, { loop: true, loopStart: EDGE, loopEnd: EDGE + round });
    gain.gain.setValueAtTime(up ? 0 : level, at); if (up) gain.gain.linearRampToValueAtTime(level, at + up); source.connect(gain); let last = gain; if (side && ctx.createStereoPanner) { last = ctx.createStereoPanner(); last.pan.value = side; gain.connect(last); } last.connect(desk); source.start(at, round ? EDGE + (from % round) : 0);
    return { name, source, gain: gain.gain, at, from, up, level, round };
  };
  const stop = (one, at, down) => { const has = one.level * (one.up ? clamp((at - one.at) / one.up) : 1); one.gain.cancelScheduledValues(at); one.gain.setValueAtTime(has, at); one.gain.linearRampToValueAtTime(0, at + down); one.source.stop(at + down + 0.05); };
  const once = (name, level, { far = 0, side = 0 } = {}) => { if (read().effects <= 0 || !ready()) return; void file(name).then((buffer) => { if (!hidden) start(name, buffer, desks.effects, { level: level / (1 + far / FAR), side }); }).catch(() => {}); };

  // --- Music
  let playing = false, fighting = false, voice = null, turn = 0, change = 0, timer = null, left = null, coming = "";
  const wanted = () => (fighting ? "battle" : IN_TURN[turn][0]);
  const letGo = (name) => timers.set(() => { if (voice?.name !== name && coming !== name) files.delete(name); }, 5000);
  // The first bar of what plays that begins after `soon`.
  const nextBar = (soon) => { const began = voice.at - voice.from; return began + Math.ceil((soon - began) / BAR) * BAR; };
  const bring = async (at = null) => {
    const mine = (change += 1), name = wanted(); coming = name; let buffer; try { buffer = await file(name); } catch { if (mine === change) coming = ""; return; }
    if (mine !== change || !playing) { letGo(name); return; }
    coming = ""; const soon = ctx.currentTime + 0.05, { round, level } = MUSIC[name]; let when = soon, up = 2, from = 0;
    if (voice) { when = at !== null && at > soon ? at : nextBar(soon); up = 1.2; stop(voice, when, 2.5); letGo(voice.name); } else if (left?.name === name) from = left.from;
    left = null; voice = start(name, buffer, desks.music, { at: when, from, up, level, round });
  };
  // (Which round it is in is known by the clock of the sound itself, that stands still with the page out of sight.)
  const watch = () => {
    timer = timers.set(watch, WATCH_MS); if (coming) return; if (!voice) { void bring(); return; } if (voice.name !== wanted()) { void bring(); return; } if (fighting) return;
    const ends = voice.at - voice.from + IN_TURN[turn][1] * voice.round; if (ends - ctx.currentTime > AHEAD) return; turn = (turn + 1) % IN_TURN.length; void bring(ends);
  };
  const music = (on) => {
    if (on === playing || (on && !ready())) return; playing = on;
    if (on) { void bring(); timer = timers.set(watch, WATCH_MS); return; }
    change += 1; coming = ""; timers.clear(timer); if (!voice) return; const now = ctx.currentTime;
    left = { name: voice.name, from: Math.max(0, now - voice.at + voice.from) }; stop(voice, now, 0.9); const { name } = voice; voice = null; letGo(name);
  };
  const mood = (name) => { fighting = name === "battle"; if (playing && (coming || voice?.name) !== wanted()) void bring(); };

  // --- Sounds that go on for as long as something is there: started when first heard, and stopped when not
  const lasting = (name, level) => {
    let one = null, asked = false, much = 0, pace = 1;
    return { set: (to, rate = 1) => {
      const next = read().effects > 0 ? clamp(to) : 0;
      if (next > 0 && !one && !asked) { if (!ready()) return; asked = true; void file(name).then((buffer) => { asked = false; if (much > 0) { one = start(name, buffer, desks.effects, { round: ROUNDS[name], up: 0, level: 0, rate: pace }); one.gain.setTargetAtTime(much * level, ctx.currentTime, 0.12); } }).catch(() => { asked = false; }); }
      if (one && next <= 0) { one.gain.cancelScheduledValues(ctx.currentTime); one.gain.setTargetAtTime(0, ctx.currentTime, 0.12); one.source.stop(ctx.currentTime + 1); one = null; } else if (one && (Math.abs(next - much) > 0.01 || Math.abs(rate - pace) > 0.005)) { one.gain.setTargetAtTime(next * level, ctx.currentTime, 0.12); one.source.playbackRate.setTargetAtTime(rate, ctx.currentTime, 0.12); } else if (one) return;
      much = next; pace = rate;
    } };
  };
  const hum = lasting("black-hole", LOUD.hole);

  return {
    music, mood,
    // How near a black hole he is: 0 (not at all) to 1.
    hole: (near) => hum.set(near ** 1.5),
    jump: () => once("hyperdrive", LOUD.jump),
    // A ship he flies. `set` with every picture: { ship, burn (0 to 1.2, as flight.js has it), beam (it is on) }. The rest once each, as they happen: `far` in the lengths of flight.js, `side` from -1 (left) to 1.
    flight: () => {
      let key = "", flying = null, full = null, beam = null, lit = false, last = 0; const out = () => { flying?.set(0); full?.set(0); beam?.set(0); };
      return {
        set: ({ ship, burn = 0, beam: on = false }) => {
          if (ship !== key) { out(); key = ship; flying = lasting(`${ship}-flying`, LOUD.engine); full = lasting(`${ship}-full`, LOUD.engine); beam = lasting("beam", LOUD.guns); }
          const go = clamp(burn / 0.62), hard = clamp((burn - 0.62) / 0.58); flying.set((0.2 + 0.6 * go) * Math.cos((hard * Math.PI) / 2), 0.75 + 0.25 * go); full.set(Math.sin((hard * Math.PI) / 2), 0.9 + 0.1 * hard); beam.set(on ? 1 : 0); if (on && !lit) once("beam-opens", LOUD.guns); lit = on;
        },
        shot: (what, { side = 0, far = 0 } = {}) => once(what === "bolt" ? either("bolt", 3) : what === "missile" ? either("missile", 2) : "slug", LOUD.guns, { side, far }),
        hit: ({ side = 0, far = 0 } = {}) => { const now = ctx?.currentTime ?? 0; if (now - last < HITS_APART) return; last = now; once("hit", LOUD.guns, { side, far }); },
        blast: ({ side = 0, far = 0 } = {}) => once("burst-1", LOUD.guns * 0.8, { side, far }), burst: ({ side = 0, far = 0 } = {}) => once("burst-2", LOUD.guns, { side, far }), bump: () => once("bump", LOUD.guns), stop: out,
      };
    },
    // A volume or a switch was changed; and the page is out of sight, or seen again.
    sync: () => { if (!ctx) return; const at = read(); desks.music.gain.setTargetAtTime(at.music * LOUD.music, ctx.currentTime, 0.03); desks.effects.gain.setTargetAtTime(at.effects, ctx.currentTime, 0.03); },
    hide: (away) => { hidden = away; if (!ctx) return; void (away ? ctx.suspend?.() : ctx.resume?.())?.catch?.(() => {}); },
    get playing() { return voice?.name || ""; },
  };
};

// The game's own, made when it is first asked for.
let shared = null;
export const spaceSound = () => {
  if (shared) return shared;
  shared = createSpaceSound({
    makeContext: () => { const Context = globalThis.AudioContext ?? globalThis.webkitAudioContext; return Context ? new Context() : null; },
    fetchBytes: async (name) => { const answer = await fetch(musicAddress(`audio/space/${name}.mp3`, import.meta.env?.BASE_URL)); if (!answer.ok || (answer.headers.get("content-type") || "").includes("text/html")) throw new Error(`no ${name}`); return answer.arrayBuffer(); },
    read: () => ({ music: musicEnabled() ? musicVolume() / 100 : 0, effects: effectsVolume() }),
  });
  globalThis.window?.addEventListener("mapSettings:updated", () => shared.sync());
  globalThis.document?.addEventListener("visibilitychange", () => shared.hide(document.visibilityState === "hidden"));
  return shared;
};
