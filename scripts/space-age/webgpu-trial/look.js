/*! Open Historia — the night street's surfaces, written once for both ways of drawing © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Written in Three's node language: WebGPURenderer turns it into WGSL, and WebGLRenderer into GLSL (through WebGLNodesHandler). So both draw the same sums.
import { BackSide, CanvasTexture, DoubleSide, SRGBColorSpace } from "three";
import { MeshBasicNodeMaterial, MeshLambertNodeMaterial, MeshStandardNodeMaterial } from "three/webgpu";
import { Fn, abs, attribute, cameraPosition, dot, exp, float, floor, fract, fwidth, max, min, mix, normalWorld, normalize, output, positionWorld, pow, roughness, screenUV, sin, smoothstep, step, texture, transformNormalToView, uniform, varying, vec2, vec3, vec4 } from "three/tsl";
import { grainOf } from "../../../src/Game/Space/made/look.js";

export const paintLeaf = () => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); x.clearRect(0, 0, 128, 128); for (let n = 0; n < 15; n += 1) { const a = n * 2.4, r = 10 + 40 * Math.sqrt(n / 15), g = 175 + (n * 37) % 80; x.save(); x.translate(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); x.rotate(a + 0.6); x.fillStyle = `rgb(${g - 20},${g},${g - 45})`; x.beginPath(); x.moveTo(-17, 0); x.quadraticCurveTo(0, -12, 19, 0); x.quadraticCurveTo(0, 12, -17, 0); x.fill(); x.strokeStyle = "rgba(60,80,40,.5)"; x.lineWidth = 1; x.beginPath(); x.moveTo(-15, 0); x.lineTo(17, 0); x.stroke(); x.restore(); } const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.generateMipmaps = true; return t; };

export const createLooks = ({ mirror, wet = false }) => {
  const seconds = uniform(0), press = uniform(0), grainT = grainOf(256), leafT = paintLeaf(), moonAt = vec3(0.055, 0.40, -0.915).normalize();
  const id2 = (p, own) => fract(sin(dot(p, vec2(12.9898, 78.233)).add(own.mul(91.7))).mul(43758.5453));
  const grain = (p) => texture(grainT, p);
  // The night's air: darker and bluer above, glowing over the city, and everything far off goes over into it.
  const airAt = Fn(([w]) => { const y = max(w.y, 0), on = max(dot(normalize(vec3(w.x, 0, w.z)), vec3(0, 0, -1)), 0); const low = exp(y.mul(-5.2)); return mix(vec3(0.0020, 0.016, 0.024), vec3(0.006, 0.078, 0.095), low).add(vec3(0.03, 0.30, 0.33).mul(exp(y.mul(-9))).mul(pow(on, 6)).mul(0.60)); });
  const hazed = Fn(([c]) => { const v = positionWorld.sub(cameraPosition), off = v.length(), w = v.div(max(off, 0.001)), k = float(1).sub(exp(pow(off.div(950), 1.35).negate().mul(exp(max(min(positionWorld.y, cameraPosition.y), 0).mul(-0.006))))); return mix(c, airAt(vec3(w.x, abs(w.y).mul(0.6), w.z)), k); });
  // (Pressed together for the picture itself, so that the edges of lights stay smooth; film.js opens it again.)
  const pressed = (c) => c.div(max(c.r, max(c.g, c.b)).mul(press).add(1)), aired = (m) => { m.outputNode = vec4(pressed(hazed(output.rgb)), output.a); return m; };

  // (What isn't smooth says so, for the reflections of WebGPU with extras: filmGpu.js.)
  const dull = (c) => Fn(() => { roughness.assign(1); return c; })();
  const wall = attribute("wall", "vec4"), dye = attribute("dye", "vec4"), out = normalize(positionWorld.sub(cameraPosition));

  // Glass. Behind each pane is a room with floor, ceiling, lamps and a back wall; how many are lit is `dye.w`. Without polygons: the look is followed into the wall.
  const rooms = Fn(([q, d, own, lit, shop]) => {
    const id = floor(q).toVar(), p = fract(q).toVar(), n = id2(id, own).toVar(), m = fract(n.mul(71.7)).toVar(), deep = m.mul(0.9).add(0.8).toVar(), row = id2(vec2(floor(id.x.div(5)), id.y), own.add(0.31)).toVar();
    const tx = mix(p.x, p.x.oneMinus(), step(0, d.x)).div(max(abs(d.x), 0.0001)), ty = mix(p.y, p.y.oneMinus(), step(0, d.y)).div(max(abs(d.y), 0.0001)), tz = deep.div(max(d.z, 0.02)), k = min(tx, min(ty, tz)).toVar(), h = vec3(p, 0).add(d.mul(k)).toVar();
    const isY = step(ty, min(tx, tz)), isZ = step(tz, min(tx, ty)).mul(isY.oneMinus()), on = step(float(1).sub(lit), n.mul(0.45).add(row.mul(0.55))).toVar();
    const hue = mix(vec3(1.0, 0.63, 0.30), vec3(0.40, 0.93, 1.0), step(0.70, fract(own.mul(7.3).add(row.mul(1.7))))), wallC = mix(vec3(0.50, 0.46, 0.40), vec3(0.22, 0.34, 0.36), step(0.6, fract(n.mul(13)))).toVar();
    const lampC = step(abs(fract(h.x.mul(2)).sub(0.5)), 0.20).mul(step(abs(fract(h.z.mul(2)).sub(0.5)), 0.32)), ceiling = wallC.mul(0.5).add(lampC.mul(3.2)), floorC = vec3(0.16, 0.14, 0.12), yC = mix(floorC, ceiling, step(0, d.y));
    const desk = step(h.y, 0.30).mul(step(0.35, fract(h.x.mul(1.5).add(n)))), shelf = step(abs(h.x.sub(0.25).sub(m.mul(0.5))), 0.12).mul(step(h.y, 0.68)), plain = wallC.mul(float(1).sub(desk.mul(0.65))).mul(float(1).sub(shelf.mul(0.55)));
    // (A shop: goods on boards along the wall, a counter before them, and a picture that shines.)
    const goodsOn = (along) => { const g = vec2(along.mul(13), h.y.mul(9)), gi = floor(g), gf = fract(g), one = id2(gi, own.add(id.x.mul(0.013))), two = fract(one.mul(37.7)), goods = step(gf.y, one.mul(0.45).add(0.30)).mul(step(0.10, gf.x)).mul(step(0.16, one)), hueG = mix(mix(vec3(0.75, 0.30, 0.16), vec3(0.16, 0.55, 0.60), step(0.35, two)), vec3(0.85, 0.80, 0.70), step(0.70, two)); return mix(wallC.mul(0.45), hueG.mul(0.95), goods).mul(step(h.y, 0.78)).add(wallC.mul(step(0.78, h.y))); };
    const counter = step(h.y, 0.24).mul(step(abs(h.x.sub(0.5)), 0.34)), screen = step(abs(h.x.sub(0.5)), 0.20).mul(step(abs(h.y.sub(0.60)), 0.13)).mul(step(0.55, m)), goodsC = mix(mix(goodsOn(h.x), vec3(0.62, 0.60, 0.55), counter), vec3(0.15, 1.3, 1.5).mul(m), screen);
    const zC = mix(plain, goodsC, shop), xC = mix(wallC.mul(0.78), goodsOn(h.z).mul(0.85), shop.mul(step(0.35, fract(id.x.mul(0.5)).add(0.1))));
    const c = mix(mix(xC, zC, isZ), yC, isY), soft = float(1).sub(h.z.div(deep).mul(0.35)).mul(smoothstep(0.0, 0.12, min(h.y, h.y.oneMinus())).mul(0.5).add(0.5)), blind = step(float(1).sub(fract(n.mul(23)).mul(0.8).mul(step(0.62, fract(n.mul(5)))).mul(shop.oneMinus())), p.y.sub(0.0001));
    return mix(c.mul(soft), wallC.mul(0.75).mul(step(0.4, fract(p.y.mul(16))).mul(0.35).add(0.65)), blind.mul(0.9)).mul(hue).mul(on.mul(m.mul(0.75).add(0.45)).add(0.012));
  });
  const glass = aired(new MeshStandardNodeMaterial());
  {
    const own = floor(wall.z.mul(200).add(0.5)).div(200), kind = floor(wall.w.add(0.5)), is = (k) => step(abs(kind.sub(k)), 0.4), shop = is(2), train = is(3), shell = is(4), all = is(1);
    const N = normalWorld, T = vec3(N.z.negate(), 0, N.x), wide = mix(mix(float(4.5), float(5.6), shop), float(1.75), train), high = mix(mix(float(3.9), float(5.0), shop), float(1.2), train), u = wall.x.div(wide), v = wall.y.sub(mix(float(0), float(1.15), train)).div(high), q = vec2(u, v), px = max(fwidth(u), 0.0001).toVar(), py = max(fwidth(v), 0.0001).toVar();
    const d = normalize(vec3(dot(out, T).div(wide), out.y.div(high), dot(out, N).negate().div(5.5))), near = smoothstep(0.55, 0.18, max(px, py)).toVar();
    const seen = rooms(q, vec3(d.x, d.y, max(d.z, 0.02)), own, dye.w, shop).mul(mix(1.0, 1.25, shop)), even = mix(vec3(0.26, 0.17, 0.085), vec3(0.10, 0.23, 0.25), step(0.62, fract(own.mul(7.3)))).mul(dye.w).mul(id2(vec2(floor(u.div(5)), floor(v)), own.add(0.31)).mul(0.9).add(0.35));
    const bars = mix(float(3), float(2), shop), t = fract(u.mul(bars)), bx = min(t, t.oneMinus()), px3 = px.mul(bars), bar = smoothstep(float(0.022).add(px3), float(0.022), bx).mul(smoothstep(0.9, 0.2, px3)), f = fract(v), sill = mix(mix(float(0.26), float(0.09), all), float(0.05), max(shop, train)), slab = smoothstep(sill.add(py), sill, f).mul(smoothstep(1.2, 0.3, py)), frame = max(bar, slab).toVar();
    const door = train.mul(smoothstep(0.03, 0.0, abs(fract(wall.x.div(7)).sub(0.5)).sub(0.10))), led = slab.mul(step(0.86, id2(vec2(floor(v), 3), own))).mul(step(0.72, f.div(max(sill, 0.01)))).mul(all).mul(1.6);
    const ns = max(dot(out, N).negate(), 0), fres = pow(ns.oneMinus(), 5).mul(0.9).add(0.10).toVar();
    // the arched roof of the station: panes with light behind them
    const ribs = max(smoothstep(0.06, 0.02, abs(fract(wall.y).sub(0.5)).sub(0.46).abs()), smoothstep(0.05, 0.02, abs(fract(wall.x.div(1.3)).sub(0.5)).sub(0.47).abs())), shellC = vec3(0.12, 0.75, 0.82).mul(grain(vec2(wall.x.mul(0.03), wall.y.mul(0.05))).r.mul(0.9).add(0.25)).mul(ribs.mul(-0.75).add(1)).mul(0.75);
    const inner = mix(even, seen, near).mul(frame.oneMinus()).mul(fres.oneMinus()).mul(door.mul(-0.9).add(1)).add(vec3(0.05, 0.85, 0.92).mul(led).mul(near)).mul(1.25);
    glass.colorNode = mix(dye.rgb.mul(0.62), vec3(0.10, 0.12, 0.125), frame.mul(near));
    glass.metalnessNode = mix(float(0.92), float(0.4), frame.mul(near)); glass.roughnessNode = mix(float(0.07), float(0.42), frame.mul(near)).add(near.oneMinus().mul(0.10));
    const lean = id2(floor(vec2(u.mul(bars), v)), own.add(0.7)).sub(0.5).mul(0.030), leanY = id2(floor(vec2(u.mul(bars), v)), own.add(0.2)).sub(0.5).mul(0.022); glass.normalNode = transformNormalToView(normalize(N.add(T.mul(lean).add(vec3(0, 1, 0).mul(leanY)).mul(near.mul(frame.oneMinus())))));
    glass.emissiveNode = mix(inner, shellC, shell);
  }

  // Stone, metal and bark: `dye.w` says how much of a metal it is. Floors are laid with slabs and are wet here and there. The long lines of light shine on them without being lamps.
  const strips = Fn(([at, n]) => { const one = (x, y, c) => { const v = vec2(x, y).sub(at.xy), dd = dot(v, v), l = v.div(max(dd.sqrt(), 0.01)); return c.mul(max(dot(l, n.xy).mul(0.7).add(0.3), 0)).div(dd.mul(1.6).add(0.5)); }; return one(float(-12.0), float(1.95), vec3(1.0, 0.76, 0.34).mul(0.95)).add(one(float(14.0), float(2.0), vec3(0.05, 0.75, 0.82).mul(0.7))).add(one(float(-19.9), float(1.7), vec3(0.05, 0.75, 0.82).mul(0.35))).add(one(float(-26.9), float(1.6), vec3(1, 0.62, 0.26).mul(0.35))); });
  const solid = aired(new MeshStandardNodeMaterial());
  {
    const at = positionWorld, N = normalWorld, up = smoothstep(0.7, 0.9, N.y), flat = up.mul(step(dye.w, 0.02)), g = vec2(at.x.div(1.2), at.z.div(2.4)), cell = vec2(g.x, g.y.add(floor(g.x).mul(0.5))), id = floor(cell), f = fract(cell), px = max(fwidth(at.x), fwidth(at.z)), n = id2(id, float(0.2)), j = min(min(f.x, f.x.oneMinus()).mul(1.2), min(f.y, f.y.oneMinus()).mul(2.4)), near = smoothstep(0.35, 0.05, px), seam = smoothstep(float(0.012).add(px), 0.006, j).mul(near).mul(flat);
    const a = grain(at.xz.mul(0.047).add(at.y.mul(0.03))), b = grain(at.xz.mul(0.61).add(at.y.mul(0.41))), c = grain(at.xz.mul(3.1).add(at.y.mul(2.3))), pool = smoothstep(0.50, 0.60, a.r.add(b.r.sub(0.5).mul(0.22))).mul(flat);
    solid.colorNode = dye.rgb.mul(mix(float(1), n.mul(0.3).add(0.85), near.mul(flat))).mul(b.r.sub(0.5).mul(0.5).add(1)).mul(c.g.sub(0.5).mul(0.35).mul(smoothstep(0.03, 0.005, px)).add(1)).mul(seam.mul(-0.65).add(1)).mul(pool.mul(-0.45).add(1));
    const r = mix(mix(b.g.mul(0.35).add(0.30), float(0.05), pool), b.g.mul(0.16).add(0.24), smoothstep(0.02, 0.2, dye.w)); solid.roughnessNode = r; solid.metalnessNode = dye.w;
    const lean = vec3(b.b.sub(0.5), 0, b.a.sub(0.5)).mul(0.10).add(vec3(c.b.sub(0.5), 0, c.a.sub(0.5)).mul(0.14).mul(smoothstep(0.03, 0.005, px))).mul(pool.oneMinus()).mul(dye.w.oneMinus()); solid.normalNode = transformNormalToView(normalize(N.add(lean)));
    solid.emissiveNode = dye.rgb.mul(strips(at, N)).mul(dye.w.mul(-0.5).add(1));

  }

  const glow = new MeshBasicNodeMaterial(); glow.colorNode = dull(vec4(pressed(hazed(dye.rgb.mul(dye.w))), 1));

  const leaf = aired(new MeshLambertNodeMaterial({ side: DoubleSide, map: leafT, alphaTest: 0.45 })); { const t = texture(leafT); leaf.normalNode = transformNormalToView(attribute("normal", "vec3")); leaf.colorNode = dull(vec4(t.rgb.mul(dye.rgb).mul(2.1), t.a)); const at = positionWorld; leaf.emissiveNode = t.rgb.mul(dye.rgb).mul(strips(at, vec3(0, -1, 0)).mul(1.4).add(vec3(0.006, 0.05, 0.055))); }

  // The canal: what stands over it, upside down, drawn out by small waves.
  const water = new MeshBasicNodeMaterial(); {
    const at = positionWorld, s = seconds, a = grain(at.xz.mul(vec2(0.055, 0.035)).add(vec2(s.mul(0.006), s.mul(0.010)))), b = grain(at.xz.mul(vec2(0.31, 0.19)).sub(vec2(s.mul(0.013), s.mul(0.021)))), off = positionWorld.sub(cameraPosition).length(), n = a.ba.sub(0.5).mul(0.55).add(b.ba.sub(0.5).mul(0.45)), k = smoothstep(260, 6, off).mul(0.050).add(0.010), look = screenUV.flipX().add(vec2(n.x.negate().mul(k.mul(0.55)), n.y.mul(k.mul(1.7)))), pull = smoothstep(200, 5, off).mul(0.010).add(0.0015);
    const take = (o, w) => texture(mirror, look.add(vec2(0, pull.mul(o)))).rgb.mul(w), seen = take(-2.4, 0.12).add(take(-1.1, 0.23)).add(take(0, 0.30)).add(take(1.1, 0.23)).add(take(2.4, 0.12)), down = max(out.y.negate(), 0), f = pow(down.oneMinus(), 4).mul(0.72).add(0.22);
    water.colorNode = dull(vec4(pressed(hazed(seen.mul(f).mul(vec3(0.86, 1, 1.02)).add(vec3(0.0012, 0.012, 0.016)))), 1));
  }

  // The sky: moon, thin clouds with the moon behind them, the city's glow from below.
  const sky = new MeshBasicNodeMaterial({ side: BackSide, depthWrite: false }); {
    const w = normalize(varying(attribute("position", "vec3"))), p = w.xz.div(max(w.y, 0.03).add(0.10)), a = grain(p.mul(0.075).add(seconds.mul(0.0006))), b = grain(p.mul(0.29).sub(seconds.mul(0.0009))), thick = smoothstep(0.42, 0.82, a.r.mul(0.72).add(b.r.mul(0.34))).mul(smoothstep(0.02, 0.22, w.y)), toMoon = dot(w, moonAt), r = float(1).sub(min(toMoon, 1)).mul(2).sqrt().div(0.034).toVar(), e = max(fwidth(r), 0.001), disc = smoothstep(float(1).add(e), float(1).sub(e), r);
    const X = normalize(vec3(moonAt.z.negate(), 0, moonAt.x)), Y = vec3(moonAt.y.mul(X.z).sub(moonAt.z.mul(X.y)), moonAt.z.mul(X.x).sub(moonAt.x.mul(X.z)), moonAt.x.mul(X.y).sub(moonAt.y.mul(X.x))), m = vec2(dot(w, X), dot(w, Y)).div(0.034), sea = grain(m.mul(0.10).add(vec2(0.13, 0.42))).r, pit = grain(m.mul(0.42).add(0.2)), face = vec3(1.0, 0.94, 0.78).mul(mix(float(0.55), float(1.25), smoothstep(0.36, 0.60, sea))).mul(pit.b.sub(0.5).mul(0.5).add(1)).mul(max(float(1).sub(r.mul(r).mul(0.35)), 0)).mul(1.15);
    const halo = exp(r.mul(-0.34)).mul(0.20).add(exp(r.mul(-0.085)).mul(0.055)), base = airAt(w), cloud = mix(vec3(0.010, 0.060, 0.072), vec3(0.62, 0.80, 0.74), exp(r.mul(-0.12)).mul(0.55)).add(vec3(0.02, 0.12, 0.13).mul(exp(max(w.y, 0).mul(-4))));
    sky.colorNode = dull(vec4(pressed(mix(base.add(face.mul(disc)).add(vec3(0.75, 0.95, 0.90).mul(halo)), cloud.mul(b.r.mul(0.7).add(0.6)), thick.mul(0.82).mul(disc.mul(-0.7).add(1)))), 1));
  }
  return { glass, solid, glow, leaf, water, sky, under: solid, aired, strips, uniforms: { seconds, press }, dispose() { for (const one of [glass, solid, glow, leaf, water, sky, grainT, leafT]) one.dispose(); } };
};
