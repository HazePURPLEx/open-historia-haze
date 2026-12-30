/*! Open Historia — evening and night in a city he walks through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The city is drawn by walk/scene.js, whose street lamps are only bright spots. Here the sun goes down, the windows are lit and the lamps nearest to him throw
// light: a graphics card can't have hundreds of them, so a few lights go along with him from lamp to lamp.
import { AdditiveBlending, BufferAttribute, BufferGeometry, CircleGeometry, Color, InstancedBufferAttribute, InstancedMesh, Matrix4, Points, PointsMaterial, PointLight, ShaderMaterial, Vector3 } from "three";
import { hash, step } from "../ground/land.js";
import { throughOf } from "../walk/heavensOn.js";

// `sky`: how bright the sky is, `around`: what comes from it, `beam`: the sun or moon, `warm`: how far the sun has gone red, `cold`: how far it is a moon, `inside`: daylight in the rooms, `lamps`: how bright lamps and lit windows are, `throws`: how much light they throw, `stars`: how far they are out.
const LOOK = Object.freeze({
  day: { sky: 1, around: 1, beam: 1, warm: 0, cold: 0, inside: 0.55, lamps: 0, throws: 0, stars: 0 },
  evening: { sky: 0.3, around: 0.5, beam: 0.6, warm: 1, cold: 0, inside: 0.16, lamps: 0.6, throws: 0.7, stars: 0 },
  night: { sky: 0.014, around: 0.15, beam: 0.05, warm: 0, cold: 1, inside: 0.012, lamps: 0.75, throws: 1, stars: 1 },
}), WARM = new Color(1, 0.52, 0.26), COLD = new Color(0.62, 0.74, 1);
// The hours at which it looks just so; between two of them it goes from the one to the other. And how high the sun is then and which way, in degrees.
const HOURS = [[0, "night"], [5, "night"], [6.6, "evening"], [8.2, "day"], [16.6, "day"], [18.6, "evening"], [21, "evening"], [22.6, "night"], [24, "night"]];
const SUN = [[5.6, -5, 78], [6.6, 6, 84], [8.2, 20, 100], [12.4, 47, 165], [16.6, 24, 228], [18.6, 9, 250], [21, 4, 262], [22, -5, 268]], MOON = [42, 160], LEAST = 2.5;
const between = (rows, hour) => { const n = Math.max(0, Math.min(rows.length - 2, rows.findIndex(([at]) => at > hour) - 1)), a = rows[n], b = rows[n + 1]; return [a, b, Math.max(0, Math.min(1, (hour - a[0]) / (b[0] - a[0])))]; }, mix = (a, b, t) => a + (b - a) * t;
const sunNow = (hour) => { if (hour <= SUN[0][0] || hour >= SUN.at(-1)[0]) return null; const [a, b, t] = between(SUN, hour); return [mix(a[1], b[1], t), mix(a[2], b[2], t)]; };
/** Which way the light comes from at an hour (11.5 is half past eleven): `sun` of createWalk. By night it is a moon. */
export const sunAt = (hour) => { const sun = sunNow(hour); return sun ? [Math.max(LEAST, sun[0]), sun[1]] : MOON; };
/** Where the sun itself is at an hour, all round the clock and below the edge of the world by night: a way, x east, y up, z south. (For whoever sees that world from space: land/inGame.js.) */
export const sunWay = (hour) => { const [from, , rises] = SUN[0], [to, , sets] = SUN.at(-1), t = ((hour < to ? hour + 24 : hour) - to) / (from + 24 - to); return wayOf(sunNow(hour) || [-5 - 35 * Math.sin(Math.PI * t), sets + (rises + 360 - sets) * t]); };
/** How it looks at an hour. */
export const lookOf = (hour) => { const [a, b, t] = between(HOURS, hour), from = LOOK[a[1]], to = LOOK[b[1]], sun = sunNow(hour); return { ...Object.fromEntries(Object.keys(from).map((key) => [key, mix(from[key], to[key], t)])), /** (Between the sun and the moon there is a moment with neither.) */ beam: mix(from.beam, to.beam, t) * (sun ? step(LEAST - 4, LEAST + 1, sun[0]) : Math.min(1, Math.min(Math.abs(hour - SUN[0][0]), Math.abs(hour - SUN.at(-1)[0])) * 3)) }; };
const wayOf = ([high, way]) => { const h = (high * Math.PI) / 180, w = (way * Math.PI) / 180; return new Vector3(Math.cos(h) * Math.sin(w), Math.sin(h), -Math.cos(h) * Math.cos(w)); };
const MANY = 10, NEAR = 26, FAR_OFF = 44, STARS = 1400;

// What each lamp throws on the ground, painted there: only the nearest few are lights (below), and beside those it is faint.
const createPools = (scene, rows, grain) => {
  const flat = new CircleGeometry(1, 28).rotateX(-Math.PI / 2), much = { value: 0 }, stuff = new ShaderMaterial({ uniforms: { much, grain }, transparent: true, depthWrite: false, blending: AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: "attribute vec3 tone;varying vec3 vTone,vAt;varying vec2 vOn;void main(){vTone=tone;vOn=position.xz;vec4 at=modelMatrix*instanceMatrix*vec4(position,1.);vAt=at.xyz;gl_Position=projectionMatrix*viewMatrix*at;}",
    fragmentShader: `uniform float much;uniform sampler2D grain;varying vec3 vTone,vAt;varying vec2 vOn;void main(){float r=length(vOn),l=pow(1./(1.+7.*r*r),1.5)*smoothstep(1.,.55,r);float own=texture2D(grain,vAt.xz*.085).r*.5+texture2D(grain,vAt.xz*.55).g*.35+.35;gl_FragColor=vec4(vTone*l*own*much*mix(.3,1.,smoothstep(${NEAR}.,${FAR_OFF}.,distance(vAt,cameraPosition))),1.);}` });
  const mesh = new InstancedMesh(flat, stuff, Math.max(1, rows.length)), put = new Matrix4(), c = new Color(), tone = new Float32Array(Math.max(1, rows.length) * 3); mesh.count = rows.length; rows.forEach(({ x, z, wide, tint, bright, up = 0.045 }, n) => { mesh.setMatrixAt(n, put.makeScale(wide, 1, wide).setPosition(x, up, z)); c.set(tint).multiplyScalar(bright).toArray(tone, n * 3); }); flat.setAttribute("tone", new InstancedBufferAttribute(tone, 3)); mesh.frustumCulled = false; mesh.renderOrder = 2; mesh.visible = false; scene.add(mesh);
  return { set much(now) { much.value = now; mesh.visible = now > 0; }, dispose() { mesh.removeFromParent(); mesh.dispose(); flat.dispose(); stuff.dispose(); } };
};

/** `walk`: walk/scene.js createWalk with `sun: sunAt(hour)`; `lamps`: [{ x, y, z }] of the streets, whose light goes along with him; `own`: false where somebody else moves the sun (land/), who says with `dark` how far it is night; `turn(lamps, on, gone)`: who lets the lamps shine or go out, once that can be done without a stop (zoom/madeReady.js lampsReady). `walk.putsOut(lamps)`: who takes them away in the same way, where the place goes on without him (land/scene.js). */
export const createNight = (walk, { hour, lamps, own = true, turn: turn_ = null }) => {
  let shine = false, gone = false; const { all, light, dim, scene, heavens } = walk, lit = [], sources = [...lamps, /** (Those round a landing pad, whose ground lies a little higher: some lie on the ground, and theirs is taken from a little over it; the others hang on masts.) */ ...(walk.lights || []).map(([x, y, z]) => (y > 2 ? { x, y, z, tint: "#ffe9cf", power: 620, reach: 60, pool: 52, bright: 0.5, up: 0.1 } : { x, y: 1.6, z, tint: "#ffd9a0", power: 26, reach: 20, pool: 7, bright: 0.2, up: 0.1 }))].map((one) => ({ tint: "#ffcf94", power: 70, reach: 17, ...one })), pools = createPools(scene, sources.map(({ x, z, tint: own_, power, pool = 9, bright = 0.0024 * power, up }) => ({ x, z, wide: pool, tint: own_, bright, up })), all.grain), base = {}, tint = new Color(); let look = LOOK.day, stars = null;
  const starsOut = () => {
    if (heavens) return; const at = new Float32Array(STARS * 3), shade = new Float32Array(STARS * 3); for (let n = 0; n < STARS; n += 1) { const a = hash(n, 1, 11) * 6.283, y = 0.03 + 0.97 * hash(n, 2, 11), r = Math.sqrt(1 - y * y), k = 0.25 + 1.1 * hash(n, 3, 11) ** 6; at.set([Math.cos(a) * r * 6000, y * 6000, Math.sin(a) * r * 6000], n * 3); shade.set([k, k * 0.96, k * 0.9], n * 3); }
    const shape = new BufferGeometry(); shape.setAttribute("position", new BufferAttribute(at, 3)); shape.setAttribute("color", new BufferAttribute(shade, 3)); stars = new Points(shape, new PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, depthWrite: false, transparent: true, blending: AdditiveBlending })); stars.frustumCulled = false; stars.renderOrder = -9; scene.add(stars);
  };
  // (What it all is by full daylight, before anything here changes it.)
  if (own) { walk.sunAt(wayOf([47, 165])); Object.assign(base, { sky: all.airy.value.y, around: scene.environmentIntensity, beam: light.intensity, tint: all.sunTint.value.clone(), dim: dim.color.clone(), space: all.skSpace?.value ?? 0, air: Math.min(1, all.airy.value.y * 1.5) }); }
  for (let n = 0; n < MANY; n += 1) { const one = new PointLight("#ffffff", 0, 1, 2); one.visible = false; scene.add(one); lit.push(one); }
  /** The light of that hour, and the sun or the moon where it stands. */
  const at = (now) => {
    look = lookOf(now); const [high, way] = sunAt(now), sun = sunNow(now); walk.sunAt(wayOf([high, way]), look.warm * base.air); tint.copy(base.tint).lerp(walk.dusk || WARM, look.warm * base.air).lerp(COLD, look.cold);
    all.airy.value.y = base.sky * look.sky; all.indoors.value = look.inside; all.lamps.value = look.lamps; scene.environmentIntensity = base.around * look.around; light.intensity = base.beam * step(0, 12, high) * look.beam; walk.thrownAt?.(); light.color.copy(tint); all.sunTint.value.copy(tint).multiplyScalar(Math.max(look.beam, 0.03)); dim.color.copy(base.dim).multiplyScalar(look.around);
    if (heavens) { all.skSpace.value = base.space + (1 - base.space) * look.stars; all.skThrough.value = throughOf(all); const true_ = all.toSun.value.clone(); all.toSun.value.copy(wayOf(sun || [-40, way])); heavens.place(); all.toSun.value.copy(true_); } else if (look.stars && !stars) starsOut(); if (stars) { stars.visible = look.stars > 0; stars.material.opacity = look.stars; }
  };
  if (own) at(hour);
  return {
    at, /** How wide his eyes are open: they get used to the dark. */ get eye() { return 1 + 0.9 * look.throws; },
    /** How far it is night, 0 to 1, where the sun is somebody else's. */ dark(much) { look = { ...LOOK.day, throws: much }; },
    add(more) { sources.push(...more); }, /** The lights that go along with him: all of them shine, or by day none. */ lights: lit,
    /** He stands at x, z and looks along `turn`: the lights nearest to him, those ahead before those behind, are the ones that shine. */
    follow(x, z, turn = 0) {
      if (stars) stars.position.set(x, 0, z); pools.much = look.throws; const wanted = look.throws > 0 && sources.length > 0; if (shine !== wanted) { shine = wanted; if (turn_) turn_(lit, shine, () => gone); else for (const one of lit) one.visible = shine; } if (!look.throws) { for (const one of lit) one.intensity = 0; return; } // (By day they cost nothing.)
      const s = Math.sin(turn), c = -Math.cos(turn), near = sources.map((one) => { const dx = one.x - x, dz = one.z - z, far = Math.hypot(dx, dz); return { one, far, by: far - (dx * s + dz * c) * 0.35 }; }).filter((row) => row.far < FAR_OFF).sort((a, b) => a.by - b.by);
      lit.forEach((shines, n) => { const row = near[n]; if (!row) { shines.intensity = 0; return; } const { one, far } = row; shines.position.set(one.x, one.y, one.z); shines.color.set(one.tint); shines.distance = one.reach; shines.intensity = one.power * look.throws * (1 - step(NEAR, FAR_OFF, far)); });
    },
    dispose() { gone = true; pools.dispose(); for (const one of lit) one.intensity = 0; if (walk.putsOut && lit[0].visible) walk.putsOut(lit); else for (const one of lit) one.removeFromParent(); if (stars) { stars.removeFromParent(); stars.geometry.dispose(); stars.material.dispose(); } },
  };
};
