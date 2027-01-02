/*! Open Historia — what a fight on foot sounds like © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The weapons and what they strike are heard from files (public/audio/arms, made by scripts/space-age/sound/arms.py, the shots from recordings of real guns): tones made on the spot sounded like a cartoon (the owner, 31 December 2026). Which shot belongs to which weapon: sheets.js `sound`.
// What isn't a weapon (his steps, the wind, the alarm, the animals) is still made of noise and tones as it is heard.
import { musicAddress } from "../../../runtime/ambientMusic.js";
import { effectsVolume } from "../../../runtime/vaultSounds.js";

/** How many there are of each sound that a fight may need at any time, so that no two in a row are the same. */
export const COMMON = Object.freeze({ stone: 4, crumble: 3, metal: 4, ricochet: 3, flesh: 4, heavy: 3, sizzle: 3, body: 3, dirt: 4, bone: 3, lamp: 2, clang: 3, burnt: 3, crack: 3, shatter: 3, swish: 4, "tick-hit": 0, "tick-head": 0, "tick-died": 0, "mag-out": 0, "mag-in": 0, bolt: 0, shell: 0 });
/** What only some weapons need: fetched when he takes one of them. */
export const OF_SOME = Object.freeze({ burns: { sweep: 3, "sword-lit": 0, "sword-out": 0, "sword-hum": 0 }, beam: { "beam-lit": 0, "beam-out": 0 }, coil: { charge: 0 }, launcher: { burst: 3 }, nuke: { "burst-nuke": 0 }, breaker: { "breaker-charge": 0, "breaker-world": 0 }, /* (A power in his bare hand.) */ lightning: { strike: 3, "arc-hum": 0 } });
/** How many of its shot each kind has: more for one that goes off ten times a second. */
export const SHOTS = Object.freeze({ pistol: 2, shotgun: 2, rifle: 3, long: 2, coil: 2, launcher: 2, nuke: 1, breaker: 1 });
/** How loud a shot of each kind is. */
const LOUD = Object.freeze({ pistol: 0.62, shotgun: 0.95, rifle: 0.66, long: 1, coil: 0.9, launcher: 1, nuke: 1, breaker: 1.25 });
const named = (name, many) => (many ? Array.from({ length: many }, (_, n) => `${name}-${n + 1}`) : [name]);
/** Every file a weapon needs, by how it feels (sheets.js) or how it cuts. */
export const filesOf = (feel, edge) => { const list = (all) => Object.entries(all || {}).flatMap(([name, many]) => named(name, many)); if (edge) return edge.burns ? list(OF_SOME.burns) : []; if (!feel) return []; if (feel.burns) return [`beam-${feel.sound}`, ...list(OF_SOME.beam)]; return [...named(`shot-${feel.sound}`, SHOTS[feel.kind]), ...(feel.blast ? list(feel.blast.atom ? OF_SOME.nuke : OF_SOME.launcher) : []), ...(feel.kind === "coil" || feel.kind === "breaker" ? list(OF_SOME[feel.kind]) : [])]; };

const fetched = async (name) => { const answer = await fetch(musicAddress(`audio/arms/${name}.mp3`, import.meta.env?.BASE_URL)); if (!answer.ok || (answer.headers.get("content-type") || "").includes("text/html")) throw new Error(`no ${name}`); return answer.arrayBuffer(); };
/** `fetchBytes(name)`: a file of public/audio/arms; `volume()`: how loud he has set sound effects, 0 to 1. */
export const createSounds = ({ fetchBytes = fetched, volume = effectsVolume } = {}) => {
  let ctx = null, out, room, noise, humming = null, glowing = null, arcing = null, blowing = null, motor = null, nextSiren = 0, last = null, looked = -1;
  const bytes = new Map(), ready = new Map(), before = {};
  const decode = (name) => { const got = bytes.get(name); if (!ctx || ready.has(name) || !got) return; ready.set(name, null); got.then((raw) => raw && ctx?.decodeAudioData(raw)).then((buffer) => { if (buffer) { ready.set(name, buffer); bytes.set(name, Promise.resolve(null)); } }).catch((error) => console.warn("[arms] a sound could not be read", name, error)); };
  // (A file may come before he has pressed anything; it is made into sound once that is allowed.)
  const wants = (names) => { for (const name of names) { if (!bytes.has(name)) bytes.set(name, fetchBytes(name).catch((error) => { console.warn("[arms] a sound could not be fetched", error); return null; })); decode(name); } };
  const start = () => {
    ctx = new AudioContext(); const press = ctx.createDynamicsCompressor(); press.threshold.value = -9; press.knee.value = 6; press.ratio.value = 6; press.attack.value = 0.002; press.release.value = 0.14; out = ctx.createGain(); out.gain.value = volume(); out.connect(press); press.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = noise.getChannelData(0); for (let n = 0; n < d.length; n += 1) d[n] = Math.random() * 2 - 1;
    // The land answers: a long soft tail with a few hills in it.
    const tail = ctx.createBuffer(2, ctx.sampleRate * 2.6, ctx.sampleRate); for (let c = 0; c < 2; c += 1) { const t = tail.getChannelData(c); let low = 0; for (let n = 0; n < t.length; n += 1) { const s = n / ctx.sampleRate, hill = 1 + 1.6 * Math.exp(-(((s - 0.42 - c * 0.05) / 0.07) ** 2)) + 1.1 * Math.exp(-(((s - 0.9 + c * 0.08) / 0.12) ** 2)); low += (Math.random() * 2 - 1 - low) * (0.34 * Math.exp(-s * 1.3) + 0.03); t[n] = low * Math.exp(-s * 2.5) * hill; } }
    room = ctx.createConvolver(); room.buffer = tail; const wet = ctx.createGain(); wet.gain.value = 0.55; room.connect(wet); wet.connect(out); for (const name of bytes.keys()) decode(name);
  };
  /** Plays a file: `far` off it is quieter, duller and later. What isn't here yet is not heard. Gives back { s, g }, or null. */
  const play = (name, { loud = 1, far = 0, pan = 0, pitch = 1, at = 0, fades = 0.05, round = 0 } = {}) => {
    const buffer = ready.get(name); if (!buffer) return null; const t = ctx.currentTime + at + far / 340, s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buffer; s.playbackRate.value = pitch; g.gain.value = round ? 0.0001 : loud / (1 + far * fades); let end = s;
    if (far > 6) { const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = Math.max(500, 17000 / (1 + far * 0.045)); end.connect(f); end = f; } if (pan) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); end.connect(p); end = p; } end.connect(g); g.connect(out);
    if (round) { s.loop = true; s.loopStart = 0.1; s.loopEnd = 0.1 + round; } s.start(t, round ? 0.1 + Math.random() * round * 0.9 : 0); return { s, g, t };
  };
  /** One of several of its kind, never the same twice running, and never quite as high as the last. */
  const one = (name, how = {}) => { const many = how.many ?? COMMON[name]; let n = 1 + Math.floor(Math.random() * many); if (many > 1 && n === before[name]) n = (n % many) + 1; before[name] = n; return play(`${name}-${n}`, { ...how, pitch: (how.pitch || 1) * (0.96 + Math.random() * 0.08) }); };
  const hiss = ({ at = 0, long, loud, low = 60, high = 9000, q = 0.7, type = "lowpass", echo = 0, pan = 0, fade = 0.001 }) => { const t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner(), h = ctx.createBiquadFilter(); s.buffer = noise; f.type = type; f.frequency.setValueAtTime(high, t); f.frequency.exponentialRampToValueAtTime(Math.max(80, high * 0.18), t + long); f.Q.value = q; h.type = "highpass"; h.frequency.value = low; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + fade); g.gain.exponentialRampToValueAtTime(0.0001, t + long); p.pan.value = pan; s.connect(f); f.connect(h); h.connect(g); g.connect(p); p.connect(out); if (echo) { const e = ctx.createGain(); e.gain.value = echo; g.connect(e); e.connect(room); } s.start(t, Math.random() * 1.2, long + 0.05); };
  const tone = ({ at = 0, long, loud, from, to = from, type = "sine", echo = 0, pan = 0 }) => { const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner(); o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + long); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + long); p.pan.value = pan; o.connect(g); g.connect(p); p.connect(out); if (echo) { const e = ctx.createGain(); e.gain.value = echo; g.connect(e); e.connect(room); } o.start(t); o.stop(t + long + 0.02); };
  const all = {
    /** The same for a power: "lightning". */ readies(power) { wants(Object.entries(OF_SOME[power] || {}).flatMap(([name, many]) => named(name, many))); },
    /** Lightning leaves his hand. */ strikes() { one("strike", { many: OF_SOME.lightning.strike, loud: 1 }); },
    /** It waits between his fingers and crackles; `much`: 0 to 1, null: no longer. */
    arcs(much) { if (much === null) { const was = arcing; arcing = null; if (was) { was.g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05); was.s.stop(ctx.currentTime + 0.4); } return; } arcing ||= play("arc-hum", { round: 3 }); arcing?.g.gain.setTargetAtTime(0.42 * much, ctx.currentTime, 0.06); },
    /** He takes a weapon in his hands: what it needs is fetched. */ takes(feel, edge) { wants(Object.entries(COMMON).flatMap(([name, many]) => named(name, many))); wants(filesOf(feel, edge)); },
    /** One shot of the weapon that feels so (sheets.js). Shot after shot, the one before makes room, so that the street doesn't swim. */
    shot(feel) { if (!feel) return; if (last && ctx.currentTime - last.t < 0.22) last.g.gain.setTargetAtTime(last.g.gain.value * 0.32, ctx.currentTime + 0.01, 0.09); last = one(`shot-${feel.sound}`, { many: SHOTS[feel.kind], loud: LOUD[feel.kind], pitch: feel.pitch }); },
    /** Somebody else shoots, `far` off and to that side (`pan`). */ others(feel, far, pan = 0) { if (feel && ctx) one(`shot-${feel.sound}`, { many: SHOTS[feel.kind], loud: LOUD[feel.kind] * 0.8, pitch: feel.pitch, far, pan }); },
    /** He has hit somebody: "hit", "head" or "died". Quiet and close, for him alone. */ hits(how) { play(`tick-${how}`, { loud: how === "hit" ? 0.30 : 0.42 }); },
    /** A shot goes into a wall, and pieces of it come down. */ stone(far) { one("stone", { loud: 0.62, far }); },
    /** A piece of a wall comes off and falls. */ crumbles(far) { one("crumble", { loud: 0.8, far, fades: 0.045 }); },
    /** A shot glances off metal. */ glances(far) { one("ricochet", { loud: 0.34, far }); },
    /** A lamp goes out: glass, and a last crackle. */ lamp(far) { one("lamp", { loud: 0.5, far }); },
    /** A blade goes through the air. */ swing(edge) { one("swish", { loud: 0.5, pitch: edge?.pitch }); },
    /** A blade of light goes through the air. */ sweeps(edge) { one("sweep", { many: OF_SOME.burns.sweep, loud: 0.62, pitch: edge?.pitch }); },
    /** It goes through somebody: a heavy blow, and what burns. */ severs(far) { one("burnt", { loud: 0.95, far, fades: 0.07 }); },
    /** A blade of steel goes through somebody. */ slashes(far) { one("heavy", { loud: 0.95, far, fades: 0.07 }); },
    /** It strikes a wall or metal, and rings. */ clangs(far, of) { one("clang", { loud: of === "metal" ? 0.6 : 0.42, far }); if (of !== "metal") one("stone", { loud: 0.4, far }); },
    /** What it touches hisses and spits; `big`: how much. */ sears(far, big = 1) { one("sizzle", { loud: 0.42 * big, far, fades: 0.06 }); },
    /** It is lit, or goes out. */ lights(on) { play(on ? "sword-lit" : "sword-out", { loud: on ? 0.6 : 0.45 }); },
    /** A piece of somebody comes down. `hard`: 0 to 1. */ falls(hard = 0.5) { one("body", { loud: 0.75 * hard }); },
    /** The hum of it while he holds it lit; `much`: 0 at rest to 1 in a stroke. null: it is out. */
    hums(much) { if (much === null) { const was = glowing; glowing = null; if (was) { was.g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05); was.s.stop(ctx.currentTime + 0.4); } return; } glowing ||= play("sword-hum", { round: 3 }); if (!glowing) return; glowing.g.gain.setTargetAtTime(0.14 + 0.22 * much, ctx.currentTime, 0.05); glowing.s.playbackRate.setTargetAtTime(1 + 0.16 * much, ctx.currentTime, 0.05); },
    /** Its coils pull tight. */ charge(feel) { play(feel?.hums || "charge", { loud: feel?.hums ? 0.9 : 0.4 }); }, /** A world ends over his head: it comes as a long roll through the ground. */ world() { play("breaker-world", { loud: 1.3 }); },
    /** Something bursts so far off. */ boom(far, pan = 0) { if (!ready.get("burst-1")) wants(filesOf({ kind: "launcher", sound: "launcher", blast: {} })); one("burst", { many: OF_SOME.launcher.burst, loud: 0.8, far, pan, fades: 0.03 }); },
    /** A rocket bursts. */ blast(far, pan = 0) { one("burst", { many: OF_SOME.launcher.burst, loud: 1.15, far, pan, fades: 0.022 }); },
    /** A nuclear warhead bursts. */ doom(far, pan = 0) { play("burst-nuke", { loud: 1.35, far, pan: pan * 0.5, fades: 0.008 }); },
    glass(far, burst) { one(burst ? "shatter" : "crack", { loud: burst ? 0.8 : 0.5, far, fades: 0.04 }); },
    shutter() { hiss({ long: 1.5, loud: 0.25, high: 700, low: 60, echo: 0.4 }); tone({ at: 1.45, long: 0.5, loud: 0.6, from: 80, to: 38, echo: 0.5 }); hiss({ at: 1.45, long: 0.1, loud: 0.5, high: 3000, low: 200, echo: 0.6 }); }, gasp() { hiss({ long: 0.55, loud: 0.16, high: 2600, low: 500, q: 2.2, type: "bandpass", fade: 0.2 }); },
    /** Air that streams out past him, 0 to 1. */
    wind(much) { if (!blowing) { if (!much) return; const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noise; n.loop = true; f.type = "bandpass"; f.frequency.value = 500; f.Q.value = 0.8; g.gain.value = 0; n.connect(f); f.connect(g); g.connect(out); n.start(); blowing = { f, g }; } const t = ctx.currentTime, k = Math.min(1, much); blowing.g.gain.setTargetAtTime(k ** 0.7 * 0.55, t, 0.15); blowing.f.frequency.setTargetAtTime(350 + 900 * k, t, 0.2); },
    /** What he drives: { hum: how high its motors sing, loud, rolls: how loud its wheels roll, dull: no air carries it, he hears it through his seat alone }, or null. */
    engine(is) {
      const t = ctx.currentTime; if (!is) { if (motor) { const { g, all: them } = motor; motor = null; g.gain.setTargetAtTime(0.0001, t, 0.12); for (const one of them) one.stop(t + 0.8); } return; }
      if (!motor) { const g = ctx.createGain(), f = ctx.createBiquadFilter(), hums = ctx.createGain(), rolls = ctx.createGain(), low = ctx.createBiquadFilter(), n = ctx.createBufferSource(), o = [[1, "sawtooth", 0.34], [2.02, "triangle", 0.5], [5.9, "sine", 0.12]].map(([k, type, loud]) => { const one = ctx.createOscillator(), v = ctx.createGain(); one.type = type; one.frequency.value = is.hum * k; v.gain.value = loud; one.connect(v); v.connect(hums); one.start(); return [one, k]; }); n.buffer = noise; n.loop = true; low.type = "lowpass"; low.frequency.value = 420; n.connect(low); low.connect(rolls); hums.gain.value = rolls.gain.value = 0; hums.connect(f); rolls.connect(f); f.type = "lowpass"; f.connect(g); g.gain.value = 1; g.connect(out); n.start(); motor = { g, f, hums, rolls, low, o, all: [...o.map(([one]) => one), n] }; }
      const { f, hums, rolls, low, o } = motor; for (const [one, k] of o) one.frequency.setTargetAtTime(is.hum * k, t, 0.09); hums.gain.setTargetAtTime(is.loud, t, 0.08); rolls.gain.setTargetAtTime(is.rolls, t, 0.05); low.frequency.setTargetAtTime(260 + is.hum * 2.2, t, 0.1); f.frequency.setTargetAtTime(is.dull ? 380 : 2400, t, 0.2);
    },
    /** The dome's alarm: two notes, over and over. */
    siren(on) { if (!on || ctx.currentTime < nextSiren) return; nextSiren = ctx.currentTime + 1.5; tone({ long: 0.62, loud: 0.1, from: 620, type: "square", echo: 0.5 }); tone({ at: 0.7, long: 0.62, loud: 0.1, from: 465, type: "square", echo: 0.5 }); },
    loading(kind, seconds) { if (kind === "shotgun") return; play("mag-out", { loud: 0.42, at: seconds * 0.16 }); play("mag-in", { loud: 0.55, at: seconds * 0.70 }); play("bolt", { loud: 0.5, at: seconds * 0.88 }); }, /** He pulls, and nothing is in it. */ clicks() { play("bolt", { loud: 0.3, pitch: 1.7 }); }, shell() { play("shell", { loud: 0.45, pitch: 0.96 + Math.random() * 0.08 }); },
    steel(far, big = 1) { one("metal", { loud: 0.52 * big, far }); },
    ground(far, big = 1) { one("dirt", { loud: 0.55 * big, far, fades: 0.05, pitch: 1 - (big - 1) * 0.5 }); }, bone(far, big = 1) { one("bone", { loud: 0.6 * big, far, fades: 0.05 }); }, flesh(far) { one("flesh", { loud: 0.7, far, fades: 0.07 }); },
    /** The animals: a dry rattle as they come, a shriek when they die. */
    rattle(far, pan) { const loud = 0.34 / (1 + far * 0.09); for (let n = 0; n < 9; n += 1) hiss({ at: n * 0.034 + Math.random() * 0.01, long: 0.028, loud: loud * (0.5 + Math.random() * 0.5), high: 1500 + Math.random() * 500, low: 400, q: 7, type: "bandpass", pan, echo: 0.2 }); }, shriek(far, pan) { const loud = 0.42 / (1 + far * 0.06); tone({ long: 0.42, loud: loud * 0.4, from: 1250 + Math.random() * 300, to: 260, type: "sawtooth", pan, echo: 0.5 }); hiss({ long: 0.4, loud, high: 3400, low: 700, q: 5, type: "bandpass", pan, echo: 0.4 }); }, bite() { hiss({ long: 0.12, loud: 0.6, high: 1100, low: 70, q: 2 }); tone({ long: 0.18, loud: 0.7, from: 110, to: 42 }); }, step(run) { hiss({ long: 0.075, loud: run ? 0.075 : 0.04, high: 1000, low: 150 }); },
    /** A beam burns, for as long as he holds it. */
    beam(on, feel) { if (on && !humming) { play("beam-lit", { loud: 0.55 }); humming = play(`beam-${feel?.sound || "beam"}`, { round: 3, pitch: feel?.pitch }); humming?.g.gain.setTargetAtTime(0.6, ctx.currentTime, 0.03); } else if (!on && humming) { const { g, s } = humming; humming = null; play("beam-out", { loud: 0.4 }); g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.035); s.stop(ctx.currentTime + 0.3); } },
  };
  // Nine balls that land at once are one blow to the ear: of these no second one is begun in the same moment.
  const ONCE = { stone: 0.05, crumbles: 0.12, flesh: 0.05, hits: 0.04, glass: 0.05, steel: 0.03, ground: 0.05, bone: 0.05, sears: 0.12, glances: 0.1, falls: 0.05, severs: 0.05 }, said_ = {}; const twice = (name, how) => { const gap = ONCE[name]; if (!gap) return false; const key = name === "hits" ? `hits ${how}` : name, now = ctx.currentTime; if (said_[key] !== undefined && now - said_[key] < gap && now >= said_[key]) return true; said_[key] = now; return false; };
  // (Nothing is heard before he has pressed something: browsers want that. What he takes in his hands is fetched all the same. How loud he has set it is asked for again now and then.)
  return new Proxy({}, { get: (_, name) => (name === "wake" ? () => { if (!ctx) start(); ctx.resume(); } : name === "takes" || name === "readies" ? all[name] : name === "dispose" ? () => { ctx?.close(); ctx = null; ready.clear(); bytes.clear(); } : (...said) => { if (ctx?.state !== "running") return; if (ctx.currentTime - looked > 0.5) { looked = ctx.currentTime; out.gain.value = volume(); } if (!twice(name, said[0])) all[name](...said); }) });
};
