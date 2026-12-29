/*! Open Historia — towers of salt © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `brine` (runtime/space/age/worldThemes.js). A spring came up through the brine and left its salt, layer upon layer: fluted walls, a ragged top, lumps on lumps, several on one foot. Where they
// stand is open/brine.js. Near by they are drawn whole, further off plainer. The mirror of the brine shows them as well (brine.js).
import { BufferAttribute, BufferGeometry, Group, InstancedMesh, Matrix4, MeshStandardMaterial, Quaternion, Vector3 } from "three";
import { SIZES } from "../open/brine.js";
import { ripple } from "../open/height.js";
import { FAR, SKY } from "./air.js";

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), smooth = (from, to, v) => { const t = Math.max(0, Math.min(1, (v - from) / (to - from))); return t * t * (3 - 2 * t); };
/** How many shapes there are; how far off a tower is drawn whole, plainer, and very plain, counted in its own half width; how far off the great and the small ones are seen at all, in metres. */
export const SHAPES = 6, FULL = 7, SOME = 24, LEAST = 75, SEEN = [9000, 1500];
const NETS = [[150, 64], [46, 22], [16, 9], [9, 5]], ROOMS = [26, 150, 700, 1500], SUNK = 0.02;
/** One tower, one wide across half and one high: from its foot up its walls and over its top. `hollow` of a point: how deep it lies in a groove, 0 to 1. */
const build = (seed, [round, up]) => {
  const at = [], hollow = [], index = [], n = (x, y, z, f, s) => ripple(x * f + s * 7.1, y * f + s * 3.3, z * f + s), row = round + 1;
  for (let j = 0; j <= up; j += 1) for (let i = 0; i <= round; i += 1) {
    // (Its points lie closest where it is steepest: near its edge.)
    const t = j / up, e = 1 - t ** 1.7, a = ((i % round) / round) * 6.28318, c = Math.cos(a), s = Math.sin(a), tall = t < 1 ? Math.max(0, 1 - e * e) ** 0.62 * (0.80 + 0.20 * (1 - e)) : 1;
    // Its outline, broad bays, then the flutes, which run all the way up, and the ledges where one layer ran out over the next.
    const bay = n(c, seed, s, 1.15, 1) * 0.62 + n(c, tall * 0.5 + seed, s, 2.6, 2) * 0.30, flute = Math.abs(n(c, tall * 0.35 + seed, s, 5.2, 3)) * 2, fine = Math.abs(n(c, tall * 0.8 + seed, s, 12.5, 4)) * 2, ledge = n(c * 0.6, tall * 7 + seed, s * 0.6, 1.6, 5), lump = n(c * e, tall * 2.6 + seed, s * e, 5.5, 6);
    const wall = smooth(0, 0.10, tall) * smooth(0, 0.12, e), r = e * (1 + bay * (0.5 + 0.5 * e)) + wall * (0.19 * (flute - 0.28) + 0.085 * (fine - 0.3) + 0.075 * ledge + 0.09 * lump) + 0.10 * smooth(0.10, 0, tall) * (0.5 + flute);
    const lean = 0.10 * n(seed, 1, 2, 1.7, 8), top = smooth(0.45, 1, tall); at.push(c * Math.max(0, r) + lean * tall, tall * (1 + top * (0.42 * n(c * e, seed, s * e, 2.3, 9) + 0.30 * n(c * e, seed, s * e, 6.5, 10) + 0.14 * n(c * e, seed, s * e, 15, 11))) - (j ? 0 : SUNK), s * Math.max(0, r) + lean * tall); hollow.push(Math.max(0, Math.min(1, wall * (1.25 * (0.34 - flute) + 0.7 * (0.3 - fine) - 0.9 * ledge) + 0.35 * smooth(0.16, 0, tall))));
    if (i < round && j < up) { const p = j * row + i; index.push(p, p + row, p + 1, p + 1, p + row, p + row + 1); }
  }
  const shape = new BufferGeometry(); shape.setAttribute("position", new BufferAttribute(new Float32Array(at), 3)); shape.setAttribute("hollow", new BufferAttribute(new Float32Array(hollow), 1)); shape.setIndex(index); shape.computeVertexNormals();
  // (Where it closes round, both ends of a ring lean the same way; its top is one point.)
  const own = shape.attributes.normal; for (let j = 0; j <= up; j += 1) { const a = j * row, b = a + round, x = own.getX(a) + own.getX(b), y = own.getY(a) + own.getY(b), z = own.getZ(a) + own.getZ(b), l = Math.hypot(x, y, z) || 1; own.setXYZ(a, x / l, y / l, z / l); own.setXYZ(b, x / l, y / l, z / l); } return shape;
};
/** What they are made of: white salt, rose where the brine stood higher once, and the light of a low sun comes a little way through it. */
const saltStuff = (all) => {
  const m = new MeshStandardMaterial({ roughness: 0.78, metalness: 0 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float hollow;varying vec3 vAt,vOwn,vOut;varying float vHollow,vLuck,vWide;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvAt=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;{mat3 m_=mat3(instanceMatrix);vec3 k_=vec3(length(m_[0]),length(m_[1]),length(m_[2]));vOwn=position*k_;vWide=k_.x;vOut=normalize(mat3(modelMatrix)*(m_*(normal/(k_*k_))));vHollow=hollow;vLuck=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*43758.5);}");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt,vOwn,vOut;varying float vHollow,vLuck,vWide;uniform sampler2D grain;${SKY}${FAR}
vec4 sides_(vec3 p,vec3 w,float k,float drawn){return texture2D(grain,vec2(p.z*k,p.y*k*drawn+vLuck))*w.x+texture2D(grain,vec2(p.x*k+.37,p.y*k*drawn))*w.z+texture2D(grain,p.xz*k)*w.y;}`)
      .replace("#include <color_fragment>", `vec3 N=normalize(vOut),w3=pow(abs(N),vec3(3.));w3/=w3.x+w3.y+w3.z;float off=length(vAt-cameraPosition),px=length(fwidth(vOwn)),big_=smoothstep(12.,40.,vWide),up_=vOwn.y;
        // (Each grain only from as near as it is wider than a point of the picture.)
        vec4 a=sides_(vOwn,w3,.013,.35),b=sides_(vOwn+9.,w3,.052,.30),d=sides_(vOwn+4.,w3,.21,.45),e=sides_(vOwn,w3,.83,1.),h=sides_(vOwn+2.,w3,3.1,1.);float s1=smoothstep(9.,2.5,px*2.),s2=smoothstep(2.2,.6,px*2.),s3=smoothstep(.55,.15,px*2.),s4=smoothstep(.14,.04,px*2.);
        vec3 c=mix(vec3(.72,.675,.645),vec3(.88,.86,.84),smoothstep(.34,.64,a.r*.35+b.g*.35+mix(.5,d.r,s2)*.30));
        // Its layers, cream and rose by turns, each as the brine was that laid it down.
        float y_=up_+vWide*.10*(a.g-.5)+2.6*(b.r-.5)+.5*(d.g-.5),l1=texture2D(grain,vec2(y_*mix(.055,.021,big_),vLuck)).r,l2=texture2D(grain,vec2(y_*mix(.23,.083,big_),vLuck+.4)).g,flat_=smoothstep(.55,.9,N.y);c=mix(c,vec3(.80,.60,.55),.34*smoothstep(.54,.66,l1*.65+l2*.35)*(1.-flat_));c=mix(c,vec3(.66,.56,.50),.20*smoothstep(.55,.70,l2*.6+b.b*.4)*(1.-flat_));
        // The foot is stained up to where the brine once stood.
        float foot_=smoothstep(mix(1.2,4.6,big_),.1,up_+mix(.6,2.4,big_)*(b.g-.5)+.5*(d.b-.5));c=mix(c,vec3(.74,.36,.34),foot_*.62);
        c*=(1.-.74*vHollow)*(.70+.40*mix(.5,d.g,s2)+.26*mix(.5,e.r,s3));
        vec2 l_=(b.ba-.5)*2.4*s1+(d.ba-.5)*2.1*s2+(e.ba-.5)*1.5*s3+(h.ba-.5)*.7*s4;vec3 juts_=vec3(N.z,0.,-N.x)*l_.x+vec3(0.,1.,0.)*l_.y*.6;juts_=mix(juts_,vec3(l_.x,0.,l_.y),flat_);diffuseColor.rgb=c;vec3 leans=(viewMatrix*vec4(-juts_,0.)).xyz;`)
      .replace("#include <normal_fragment_maps>", "normal=normalize(normal+leans);")
      .replace("#include <opaque_fragment>", `{vec3 to=normalize(vAt-cameraPosition);float in_=pow(max(dot(to,toSun),0.),5.)*(1.-.7*vHollow);outgoingLight+=diffuseColor.rgb*sunTint*vec3(1.,.52,.38)*in_*.42*airy.y*smoothstep(-.02,.06,toSun.y);
        // (The brine throws rose light up at its foot.)
        outgoingLight+=diffuseColor.rgb*sunTint*vec3(.34,.10,.11)*airy.y*max(0.,toSun.y+.12)*exp(-max(0.,up_)/(vWide*.5))*(.6-.4*N.y);}outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => "salt-towers"; return m;
};
/** `all`: what the rest of the picture is drawn with (scene.js); `heights`: open/height.js of a world with brine. Put `group` in the scene and say with `from({ site })` where everything is counted from (land/way.js siteOn). The same things can be asked of it as of the ribs of masts.js. */
export const createTowers = (all, heights) => {
  const group = new Group(), stuff = saltStuff(all), shapes = Array.from({ length: SHAPES }, (_, k) => NETS.map((net) => build(k * 1.7 + 0.4, net))), made = shapes.map((row) => row.map((shape, level) => { const mesh = new InstancedMesh(shape, stuff, ROOMS[level]); mesh.castShadow = level < 2; mesh.receiveShadow = level < 2; mesh.frustumCulled = false; mesh.count = 0; group.add(mesh); return mesh; }));
  const UP = V(0, 1, 0), turn = new Quaternion(), own = new Quaternion(), up = V(), p = V(), size = V(), here = V(); let site = null, back = null, down = null, rows = [[], []], round = [null, null], last = null;
  const lay = (n, x, z) => {
    here.set(x, 0, z).add(down).applyQuaternion(site.turn).normalize(); round[n] = { x, z };
    rows[n] = heights.towers(n, here.x, here.y, here.z, SEEN[n] * 1.25).flatMap((one) => {
      const l = Math.hypot(one.x, one.y, one.z), it = heights.at(one.x / l, one.y / l, one.z / l, 30, false); if (it.free < 0.95 || it.patch[1] > 0.02 || heights.level(one.x / l, one.y / l, one.z / l) - heights.sea > 60) return []; const level = it.water;
      return one.towers.map((its) => { p.set(one.x + one.ax * its.a + one.bx * its.b, one.y + one.ay * its.a + one.by * its.b, one.z + one.az * its.a + one.bz * its.b).normalize().multiplyScalar(heights.radius + level - 0.5 - its.high * SUNK).applyQuaternion(back).sub(down); up.copy(p).add(down).normalize(); turn.setFromUnitVectors(UP, up).multiply(own.setFromAxisAngle(UP, its.turn)); return { x: p.x, y: p.y, z: p.z, wide: its.wide, high: its.high, kind: its.kind % SHAPES, put: new Matrix4().compose(p, turn, size.set(its.wide, its.high, its.wide)) }; });
    });
  };
  const close = (x, z, more) => { const got = []; for (const row of rows) for (const one of row) if (Math.abs(one.x - x) < one.wide * 1.3 + more && Math.abs(one.z - z) < one.wide * 1.3 + more) got.push(one); return got; };
  return {
    group, /** He sees them from where he is himself, not from where his ship is. */ close: true, get rows() { return rows; }, faces: shapes.map((row) => row.map((shape) => shape.index.count / 3)),
    from(to) { site = to.site; back = site.turn.clone().invert(); down = V(0, site.radius, 0); last = null; round = [null, null]; },
    near(x, z) {
      let fresh = false; for (let n = 0; n < SIZES.length; n += 1) if (!round[n] || Math.hypot(x - round[n].x, z - round[n].z) > SEEN[n] * 0.2) { lay(n, x, z); fresh = true; } if (!fresh && last && Math.hypot(x - last.x, z - last.z) < 6) return false; last = { x, z };
      for (const row of made) for (const mesh of row) mesh.count = 0; const put = new Matrix4(), all_ = [];
      rows.forEach((row, n) => { for (const one of row) { const off = Math.hypot(one.x - x, one.z - z); if (off < SEEN[n]) all_.push([off / one.wide, off / SEEN[n], one]); } }); all_.sort((a, b) => a[0] - b[0]);
      // (What is about to go out of sight sinks into the brine first.)
      for (const [far, share, one] of all_) { const level = far < FULL ? 0 : far < SOME ? 1 : far < LEAST ? 2 : 3, mesh = made[one.kind].slice(level).find((it) => it.count < it.instanceMatrix.count); if (!mesh) continue; put.copy(one.put); const k = 1 - smooth(0.85, 1, share); if (k < 1) for (let i = 4; i < 7; i += 1) put.elements[i] *= k; mesh.setMatrixAt(mesh.count, put); mesh.count += 1; }
      for (const row of made) for (const mesh of row) mesh.instanceMatrix.needsUpdate = true; return true;
    },
    /** How high over the ground a tower stands at x, z; and where somebody `r` across can be who wants to be at x, z. */
    stands: (x, z) => close(x, z, 8).reduce((high, one) => (Math.hypot(one.x - x, one.z - z) < one.wide * 1.2 + 8 ? Math.max(high, one.high) : high), 0),
    clear(x, z, r) { for (const one of close(x, z, r)) { const dx = x - one.x, dz = z - one.z, off = Math.hypot(dx, dz), least = one.wide * 1.04 + r; if (off < least) { const k = least / Math.max(off, 1e-6); x = one.x + dx * k; z = one.z + dz * k; } } return { x, z }; },
    dispose() { for (const row of made) for (const mesh of row) mesh.dispose(); for (const row of shapes) for (const shape of row) shape.dispose(); stuff.dispose(); },
  };
};
