/*! Open Historia — water that falls over cliffs of columns © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `columns` (runtime/space/age/worldThemes.js). Rain sinks in between the columns and comes out again at the edge of a cliff, where it falls: a few white threads beside each other, and spray at their foot. Which cliffs have one goes by the place on the globe alone. Each thread is a ribbon that hangs free of the wall, the spray some soft clouds that turn to him.
import { BufferAttribute, BufferGeometry, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial, Vector3 } from "three";
import { spotOf } from "../open/sulphur.js";
import { FAR, SKY } from "./air.js";
import { OVER } from "./stuff.js";

/** How far apart the places for them lie, how large a share of those is tried, how far off they are seen, all in metres; how high a cliff has to be for one, and how many are drawn at most. */
export const APART = 900, SHARE = 0.85, SEEN = 5200, LEAST = 24, MOST = 26;
const ROWS = 15, ACROSS = 4, CLOUDS = 5, WAYS = 12, V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), smooth = (from, to, v) => { const t = Math.max(0, Math.min(1, (v - from) / (to - from))); return t * t * (3 - 2 * t); };
const luck = (n, m) => { let k = (Math.imul(n | 0, 374761393) + Math.imul(m, 668265263)) | 0; k = Math.imul(k ^ (k >>> 13), 1274126177); return ((k ^ (k >>> 16)) >>> 0) / 4294967296; };
/** The fall in a cell of the grid, or null. `heights`: open/height.js. Gives { x, y, z: where its cliff's edge is, in metres from the world's middle, out: the way it falls, side: along the cliff, threads: [{ across, lip: how far out the edge is there, top, foot: how high over the world's zero, wide, own }] }. */
export const fallIn = (i, j, k, heights) => {
  const R = heights.radius, one = spotOf(i, j, k, APART, SHARE, R); if (!one) return null; const u = [one.x / R, one.y / R, one.z / R]; if (heights.level(u[0], u[1], u[2]) - heights.sea > 420) return null; const high = (x, y, z, fine) => { const l = Math.hypot(x, y, z), it = heights.at(x / l, y / l, z / l, fine, false); return it.free < 1 ? NaN : Math.max(it.high, it.water); };
  // From a place on the land the nearest edge, whichever way it is.
  const here = high(one.x, one.y, one.z, 8), a = [one.ax, one.ay, one.az], b = [one.bx, one.by, one.bz]; if (!(here - heights.sea > LEAST)) return null; let found = null;
  for (let off = 14; off < 330 && !found; off += 14) for (let n = 0; n < WAYS; n += 1) { const w = (n * 6.2832) / WAYS, c = Math.cos(w), s = Math.sin(w), at = (m) => high(one.x + (a[0] * c + b[0] * s) * m, one.y + (a[1] * c + b[1] * s) * m, one.z + (a[2] * c + b[2] * s) * m, 4), drop = at(off - 14) - at(off); if (drop > LEAST && (!found || drop > found.drop)) found = { drop, w, off: off - 7 }; } if (!found) return null;
  const c = Math.cos(found.w), s = Math.sin(found.w), put = (m) => [0, 1, 2].map((n) => [one.x, one.y, one.z][n] + (a[n] * c + b[n] * s) * m), P = put(found.off); let gx = 0, gy = 0; for (let n = 0; n < 8; n += 1) { const w = (n * 6.2832) / 8, p = [0, 1, 2].map((m) => P[m] + (a[m] * Math.cos(w) + b[m] * Math.sin(w)) * 13), h = high(p[0], p[1], p[2], 4); gx -= h * Math.cos(w); gy -= h * Math.sin(w); } const l = Math.hypot(gx, gy); if (!(l > 1)) return null;
  const out = [0, 1, 2].map((n) => (a[n] * gx + b[n] * gy) / l), side = [0, 1, 2].map((n) => (b[n] * gx - a[n] * gy) / l), seed = (Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ Math.imul(k, 83492791)) | 0, threads = [], many = 2 + Math.floor(luck(seed, 1) * 3.4); let across = 0;
  for (let n = 0; n < many; n += 1) {
    const wide = (n ? 0.5 + 1.1 * luck(seed, 10 + n) : 1.5 + 1.8 * luck(seed, 2)), to = n ? across + (n % 2 ? 1 : -1) * n * (2.4 + 3.2 * luck(seed, 20 + n)) : 0, line = []; for (let m = -13; m <= 13; m += 1) line.push(high(...[0, 1, 2].map((q) => P[q] + side[q] * to + out[q] * m), 1.25));
    let best = 0, at = 0; for (let m = 0; m + 3 < line.length; m += 1) if (line[m] - line[m + 3] > best) { best = line[m] - line[m + 3]; at = m; } if (best < LEAST * 0.7) continue; let foot = Infinity; for (let m = at + 3; m < Math.min(line.length, at + 7); m += 1) foot = Math.min(foot, line[m]); const lip = at - 13 + 1.6; if (threads.length && Math.abs(lip - threads[0].lip) > 7) continue; threads.push({ across: to, lip, top: line[at] - 0.6 - 3 * luck(seed, 30 + n) * (n ? 1 : 0.2), foot, wide, own: luck(seed, 40 + n) }); across = 0;
  } return threads.length ? { x: P[0], y: P[1], z: P[2], out, side, threads } : null;
};
const LIGHT = "vec3 lit_(vec3 way,float in_){float day=smoothstep(-.05,.14,toSun.y),on=mix(.30,1.,smoothstep(-.25,.30,dot(way,toSun)));return skyBare(normalize(vec3(way.x,.9,way.z)))*.95+sunTint*day*on*(.62+in_);}";
/** `all`: what the rest of the picture is drawn with (scene.js); `heights`: open/height.js. Put `group` in the scene and say with `from({ site })` where everything is counted from (land/way.js siteOn), with `near(x, z)` where he is. */
export const createFalls = (all, heights) => {
  const group = new Group(), known = new Map(), R = heights.radius; let site = null, last = null, todo = [], shown = [];
  const water = new ShaderMaterial({ transparent: true, depthWrite: false, side: 2, ...OVER, uniforms: { ...all }, vertexShader: "attribute vec4 how;attribute vec3 way;varying vec4 vHow;varying vec3 vAt,vWay;void main(){vHow=how;vWay=mat3(modelMatrix)*way;vec4 p=modelMatrix*vec4(position,1.);vAt=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}",
    // (`how`: across the thread, -1 to 1; how far it has fallen, in metres; how wide it is there; its own throw, and with it 2 for each tenth of the way down.)
    fragmentShader: `precision highp float;varying vec4 vHow;varying vec3 vAt,vWay;uniform sampler2D grain;${SKY}${FAR}${LIGHT}
      void main(){float own=fract(vHow.w),down=floor(vHow.w)/100.,x=vHow.x*vHow.z,y=vHow.y,off=length(vAt-cameraPosition),run=seconds*(.075+.02*own);
        // Threads of water, drawn out more the further they have fallen, and torn into drops towards the foot.
        float a=texture2D(grain,vec2(x*.085+own*7.,y*.0032-run*.42)).r,b=texture2D(grain,vec2(x*.31+own*3.,y*.0105-run)).g,c=texture2D(grain,vec2(x*.92+own,y*.047-run*2.6)).b,fine=smoothstep(90.,20.,off);
        float veil=a*.42+b*.40+mix(.5,c,fine)*.18,edge=smoothstep(1.,.35,abs(vHow.x)+.75*(b-.5)),k=edge*smoothstep(mix(.30,.43,down),mix(.52,.70,down),veil)*smoothstep(0.,.8,y)*mix(1.,.72,down);if(k<.01)discard;
        vec3 col=vec3(.80,.86,.88)*lit_(vWay,0.)*(.62+.55*smoothstep(.40,.66,b*.6+c*.4));k*=.94;gl_FragColor=vec4(seenFar(col,vAt,cameraPosition)*k,k);}` });
  const spray = new ShaderMaterial({ transparent: true, depthWrite: false, ...OVER, uniforms: { ...all }, vertexShader: "attribute vec4 cloud;attribute vec4 way;varying vec2 vU;varying vec3 vAt,vWay;varying float vOwn;void main(){vU=position.xy;vOwn=way.w;vWay=mat3(modelMatrix)*way.xyz;vec3 o=(modelMatrix*vec4(cloud.xyz,1.)).xyz,to=normalize(cameraPosition-o),r=normalize(cross(vec3(0.,1.,0.),to)),u=cross(to,r);vAt=o+(r*position.x+u*position.y*.8)*cloud.w+to*cloud.w*.35;gl_Position=projectionMatrix*viewMatrix*vec4(vAt,1.);}",
    fragmentShader: `precision highp float;varying vec2 vU;varying vec3 vAt,vWay;varying float vOwn;uniform sampler2D grain;${SKY}${FAR}${LIGHT}
      void main(){float r=length(vU);if(r>1.)discard;vec2 q=vU*.11+vOwn*9.;float a=texture2D(grain,q+vec2(0.,-seconds*.0031)).r*.55+texture2D(grain,q*2.7+vec2(seconds*.0017,-seconds*.0072)).g*.45,k=pow(1.-r,1.5)*smoothstep(.30,.68,a+.16*(1.-r))*smoothstep(3.,22.,length(vAt-cameraPosition));vec3 v=normalize(vAt-cameraPosition);k*=.62;if(k<.004)discard;gl_FragColor=vec4(seenFar(vec3(.86,.88,.87)*lit_(vWay,.55*pow(max(dot(v,toSun),0.),4.)),vAt,cameraPosition)*k,k);}` });
  const make = (one) => {
    // Everything of a fall is counted from its own edge, along the globe's axes.
    const at = [], how = [], ways = [], index = [], clouds = [], cloudWays = [], l = Math.hypot(one.x, one.y, one.z), up = [one.x / l, one.y / l, one.z / l], base = one.threads[0].top, put = (across, off, high) => [0, 1, 2].map((n) => one.side[n] * across + one.out[n] * off + up[n] * (high - base)); let count = 0;
    for (const it of one.threads) { const tall = it.top - it.foot; for (let r = 0; r <= ROWS; r += 1) { const t = (r / ROWS) ** 1.5, fell = tall * t, off = it.lip - 1.1 + 1.9 * smooth(0, 0.06, t) + 0.9 * Math.sqrt(t), wide = it.wide * (0.62 + 0.75 * Math.sqrt(t)) + 0.3 * t; for (let c = 0; c <= ACROSS; c += 1) { const x = (c / ACROSS) * 2 - 1; at.push(...put(it.across + x * wide, off + 0.4 * (1 - x * x), it.top - fell)); how.push(x, fell, wide, Math.floor(t * 100) + it.own * 0.98 + 0.01); ways.push(...one.out); if (r < ROWS && c < ACROSS) { const p = count + r * (ACROSS + 1) + c, q = p + ACROSS + 1; index.push(p, q, p + 1, p + 1, q, q + 1); } } } count += (ROWS + 1) * (ACROSS + 1);
      for (let n = 0; n < CLOUDS; n += 1) { const size = (3.2 + tall * 0.085 + it.wide * 1.6) * (0.65 + 0.7 * luck(it.own * 1e6, n)); clouds.push(...put(it.across + (luck(it.own * 1e6, 10 + n) - 0.5) * size * 1.3, it.lip + 1.5 + size * 0.75 * luck(it.own * 1e6, 20 + n), it.foot + size * (0.18 + 0.42 * luck(it.own * 1e6, 30 + n))), size); cloudWays.push(...one.out, luck(it.own * 1e6, 40 + n)); } }
    const sheet = new BufferGeometry(); for (const [name, rows, n] of [["position", at, 3], ["how", how, 4], ["way", ways, 3]]) sheet.setAttribute(name, new BufferAttribute(new Float32Array(rows), n)); sheet.setIndex(index);
    const puffs = new InstancedBufferGeometry(); puffs.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); puffs.setIndex([0, 1, 2, 0, 2, 3]); puffs.setAttribute("cloud", new InstancedBufferAttribute(new Float32Array(clouds), 4)); puffs.setAttribute("way", new InstancedBufferAttribute(new Float32Array(cloudWays), 4)); puffs.instanceCount = clouds.length / 4;
    const meshes = [new Mesh(sheet, water), new Mesh(puffs, spray)]; meshes[0].renderOrder = 6; meshes[1].renderOrder = 7; for (const mesh of meshes) { mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; } return { ...one, up, base, meshes };
  };
  const set = (one) => { for (const mesh of one.meshes) { mesh.quaternion.copy(site.turn).invert(); mesh.position.set(...one.up).multiplyScalar(R + one.base).applyQuaternion(mesh.quaternion); mesh.position.y -= site.radius; mesh.updateMatrix(); mesh.updateMatrixWorld(true); } };
  const drop = (one) => { for (const mesh of one.meshes) { group.remove(mesh); mesh.geometry.dispose(); } };
  return {
    group, get falls() { return shown; },
    from(to) { site = to.site; last = null; for (const one of shown) set(one); },
    /** Looks for them a few cells at a time, so that no picture waits for it. */
    near(x, z, ms = 1.5) {
      if (!last || Math.hypot(x - last.x, z - last.z) > SEEN * 0.12) {
        last = { x, z }; const p = V(x, site.radius, z).applyQuaternion(site.turn).setLength(R), n = Math.ceil(SEEN / APART), [i, j, k] = [p.x, p.y, p.z].map((v) => Math.floor(v / APART)); todo = [];
        for (let c = -n; c <= n; c += 1) for (let b = -n; b <= n; b += 1) for (let a = -n; a <= n; a += 1) { const q = [(i + a + 0.5) * APART, (j + b + 0.5) * APART, (k + c + 0.5) * APART]; if (Math.abs(Math.hypot(...q) - R) > APART * 1.4) continue; const off = Math.hypot(q[0] - p.x, q[1] - p.y, q[2] - p.z); if (off < SEEN) todo.push([off, i + a, j + b, k + c]); }
        todo.sort((a, b) => a[0] - b[0]); const far = shown.filter((one) => Math.hypot(one.x - p.x, one.y - p.y, one.z - p.z) > SEEN * 1.2); for (const one of far) drop(one); shown = shown.filter((one) => !far.includes(one)); if (known.size > 6000) known.clear();
      }
      const until = performance.now() + ms; while (todo.length && performance.now() < until) { const [, a, b, c] = todo.shift(), key = `${a}/${b}/${c}`; let one = known.get(key); if (one === undefined) { one = fallIn(a, b, c, heights); known.set(key, one); } if (!one || shown.length >= MOST || shown.some((its) => its.key === key)) continue; const made = { ...make(one), key }; set(made); group.add(...made.meshes); shown.push(made); }
      return todo.length;
    },
    dispose() { for (const one of shown) drop(one); water.dispose(); spray.dispose(); },
  };
};
