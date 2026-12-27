// A move of his own, brought in from a file (glb.js reads it, fit.js lays it on a body): somebody's row of numbers (rig.js) at thirty moments a second, for as
// long as it lasts. It stands in a pose like a dance does, as what one of the two goes on doing, { key: "own", who, name, clip }, so a scene has all it needs
// to be played anywhere, and taking the move off his list later takes nothing out of a scene.
//   clip: { v: 1, n: how many moments, rate: a second, round: whether its end runs into its beginning, data: the numbers, packed }
// Places are in heights of whoever does it (hips when standing), from where the hips begin and the way they face there; so it fits a tall man and a short woman.
import { mix, nearAngle } from "./math.js";
import { AF, AO, ARM, AU, BEND, CL, CS, CT, ELB, FDIR, FX, FY, FZ, HX, HY, HZ, KNEE, LEAN, LEG, LIFT, NK, NN, NT, PALM, ROLL, SIZE, TILT, WSIDE, YAW } from "./rig.js";
export const RATE = 30, LONGEST = 30;
const ANGLE = new Uint8Array(SIZE), STEP = new Float64Array(SIZE).fill(.01); for (const i of [YAW, LEAN, ROLL, TILT, CT, CL, CS, NT, NN, NK, ...ARM.flatMap((a) => [ELB, PALM, BEND, WSIDE].map((j) => a + j)), ...LEG.flatMap((l) => [FDIR, LIFT, KNEE].map((j) => l + j))]) { ANGLE[i] = 1; STEP[i] = Math.PI / 32700; } for (const i of [HX, HY, HZ, ...LEG.flatMap((l) => [FX, FY, FZ].map((j) => l + j))]) STEP[i] = 1 / 2000; for (const a of ARM) for (const j of [AO, AU, AF]) STEP[a + j] = 1 / 16000;
export const isAngle = (i) => ANGLE[i] === 1;

export const packed = (rows, round) => { const bytes = new Uint8Array(rows.length * SIZE * 2), view = new DataView(bytes.buffer); rows.forEach((x, n) => { for (let i = 0; i < SIZE; i += 1) view.setInt16((n * SIZE + i) * 2, Math.max(-32767, Math.min(32767, Math.round((ANGLE[i] ? nearAngle(x[i], 0) : x[i]) / STEP[i]))), true); }); let text = ""; for (let i = 0; i < bytes.length; i += 4096) text += String.fromCharCode(...bytes.subarray(i, i + 4096)); return { v: 1, n: rows.length, rate: RATE, round, data: btoa(text) }; };
const whole = (v, least, most) => Number.isInteger(v) && v >= least && v <= most, lengthOf = (n) => Math.ceil(n * SIZE * 2 / 3) * 4;
export const soundClip = (c) => (c && c.v === 1 && whole(c.n, 2, RATE * LONGEST + 1) && c.rate === RATE && typeof c.data === "string" && c.data.length === lengthOf(c.n) && /^[A-Za-z0-9+/]*={0,2}$/.test(c.data) ? { v: 1, n: c.n, rate: RATE, round: c.round === true, data: c.data } : null);
export const soundOwn = (a) => { const clip = soundClip(a?.clip); return clip && { key: "own", who: a.who === "him" ? "him" : "her", name: String(typeof a.name === "string" ? a.name : "").replace(/\s+/g, " ").trim().slice(0, 60) || "Move", clip }; };
export const secondsOf = (clip) => (clip.round ? clip.n : clip.n - 1) / clip.rate;

// Unpacked once, and kept while it is in use: poses are copied all the time, the text in them is the same.
const HAS = new Map(), unpacked = (clip) => { let v = HAS.get(clip.data); if (v) return v; const text = atob(clip.data), bytes = Uint8Array.from(text, (c) => c.charCodeAt(0)), view = new DataView(bytes.buffer); v = new Float32Array(clip.n * SIZE); for (let i = 0; i < v.length; i += 1) v[i] = view.getInt16(i * 2, true) * STEP[i % SIZE]; if (HAS.size > 23) HAS.delete(HAS.keys().next().value); HAS.set(clip.data, v); return v; };
// Its numbers at `t` seconds into x, as they are packed. One that goes round does so for as long as it is asked; the other stays as it ends.
export const clipAt = (clip, t, x) => { const V = unpacked(clip), { n, rate, round } = clip, f = round ? (((t * rate) % n) + n) % n : Math.min(n - 1, Math.max(0, t * rate)), i = Math.min(n - 1, Math.floor(f)), j = i + 1 < n ? i + 1 : round ? 0 : i, u = f - i; for (let c = 0; c < SIZE; c += 1) { const a = V[i * SIZE + c], b = V[j * SIZE + c]; x[c] = mix(a, ANGLE[c] ? nearAngle(b, a) : b, u); } return x; };
// From there to the room: `at`: { x, z, yaw } where the hips begin, `floor` how high it is there, `stand` how high the hips of whoever does it are.
export const inRoom = (x, at, floor, stand) => { const C = Math.cos(at.yaw), S = Math.sin(at.yaw), put = (i, j) => { const a = x[i] * stand, b = x[j] * stand; x[i] = at.x + a * C + b * S; x[j] = at.z - a * S + b * C; }; put(HX, HZ); x[HY] = floor + x[HY] * stand; x[YAW] += at.yaw; for (const l of LEG) { put(l + FX, l + FZ); x[l + FY] = floor + x[l + FY] * stand; x[l + FDIR] += at.yaw; } return x; };
