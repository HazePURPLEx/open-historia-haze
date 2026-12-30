/*! Open Historia — dust that the wind drives over the ground, and off the edges of cliffs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `sky.blown` (runtime/space/age/worldThemes.js), 0 to 1. Low streamers run along the ground with the wind, and where the land falls away before it, long plumes stand off the edge. Both are wide soft
// sheets that turn towards him, moved by the graphics card alone; none is so near that he would see it is one. What blows where comes from strewn.js's squares, so it is the same each time. The wind is the one that made the ripples in the sand (groundLook.js).
import { Group, InstancedBufferAttribute, InstancedMesh, Matrix4, PlaneGeometry, ShaderMaterial } from "three";
import { hash } from "../ground/land.js";
import { FAR, SKY } from "./air.js";
import { createField } from "./strewn.js";
import { OVER } from "./stuff.js";

const LOW = 260, HIGH = 150, WIND = [0.86, 0.51], put = new Matrix4();
/** `all`: what the rest of the picture is drawn with (scene.js); `theme`. Put `group` in the scene, say whose ground it is with `from({ height, seed })` and call `near(x, z)` before each picture. */
export const createDust = (all, theme) => {
  // (A sheet: how wide, how tall, and how far it goes with the wind before it begins anew. `how`: which one it is, how fast it goes, and how thick it is.)
  const group = new Group(), sheet = new PlaneGeometry(1, 1), stuff = new ShaderMaterial({ transparent: true, depthWrite: false, ...OVER, uniforms: { ...all, much: { value: theme.sky.blown } },
    vertexShader: `varying vec2 q;varying vec3 vAt;varying float own,fades,far_;attribute vec3 how;uniform float seconds;void main(){q=uv;own=how.x;far_=how.z;vec3 at=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz;float goes=instanceMatrix[2].z,t=fract(seconds*how.y/goes+own);vec2 wind=vec2(${WIND.join(",")});at.xz+=wind*goes*(t-.5);fades=smoothstep(0.,.25,t)*smoothstep(1.,.7,t);
      // (It lies along the wind as far as he can see that from the side, and is never seen edge on.)
      vec2 to=normalize(cameraPosition.xz-at.xz+1e-4),side=vec2(to.y,-to.x);side=normalize(side+wind*sign(dot(side,wind))*.7);vec3 p=at+vec3(side.x,0.,side.y)*position.x*instanceMatrix[0].x+vec3(0.,(position.y+.5)*instanceMatrix[1].y,0.);vAt=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `precision highp float;varying vec2 q;varying vec3 vAt;varying float own,fades,far_;uniform sampler2D grain;uniform float much;${SKY}${FAR}void main(){vec3 v=vAt-cameraPosition;float off=length(v);v/=off;vec2 g=vec2(q.x*.42+own*7.,q.y*.11+own*3.);float n=texture2D(grain,g-vec2(seconds*.006,0.)).r*.55+texture2D(grain,g*vec2(2.6,3.1)-vec2(seconds*.021,seconds*.002)).r*.45;
      // (Seen from high above it would lie over the ground in stripes: there nothing of it is left.)
      float side=smoothstep(0.,.30,q.x)*smoothstep(1.,.70,q.x),up=smoothstep(0.,.10,q.y)*smoothstep(1.,.12,q.y),a=side*up*smoothstep(.36,.66,n)*fades*much*(1.-thins.y);a*=far_>.5?smoothstep(60.,180.,off)*smoothstep(.42,.16,-v.y)*.62:smoothstep(7.,26.,off)*smoothstep(300.,170.,off)*smoothstep(.30,.10,-v.y)*.60;if(a<.004)discard;
      float s=clamp(dot(v,toSun),0.,1.);vec3 c=skyBare(normalize(vec3(v.x,.03,v.z)))*vec3(1.10,.98,.84)*(1.02+.5*s*s*s);gl_FragColor=vec4(mix(c,skyBare(normalize(vec3(v.x,.03,v.z))),hazeTo(off,cameraPosition.y,vAt.y))*a,a);}` });
  const sheets = new InstancedMesh(sheet, stuff, LOW + HIGH), how = new InstancedBufferAttribute(new Float32Array((LOW + HIGH) * 3), 3); sheet.setAttribute("how", how); sheets.frustumCulled = false; sheets.renderOrder = 8; sheets.count = 0; group.add(sheets);
  let fields = [], last = null, busy = true; const lay = new Matrix4();
  const draw = (x, z) => {
    const rows = [...fields[0].round(x, z).slice(0, LOW), ...fields[1].round(x, z).slice(0, HIGH)]; sheets.count = rows.length;
    rows.forEach((one, n) => { sheets.setMatrixAt(n, lay.copy(put.makeScale(one.wide, one.tall, one.goes)).setPosition(one.x, one.y, one.z)); how.setXYZ(n, one.id, one.fast, one.high ? 1 : 0); }); sheets.instanceMatrix.needsUpdate = how.needsUpdate = true;
  };
  return {
    group,
    from({ height, seed = 0 }) {
      last = null; busy = true;
      fields = [createField({ cell: 23, reach: 300, seed: 710 + (seed % 97), make(x, z, i, j) { if (hash(i, j, 711) > 0.55) return null; const y = height(x, z), [a, b] = WIND; if (Math.abs(height(x + a * 14, z + b * 14) - y) > 1.6) return null; return { x, z, y: y - 0.25, wide: 26 + 40 * hash(i, j, 712), tall: 0.9 + 3.2 * hash(i, j, 713) ** 2, goes: 34, fast: 5 + 5 * hash(i, j, 714), id: hash(i, j, 715) }; } }),
        createField({ cell: 84, reach: 1700, seed: 720 + (seed % 97), make(x, z, i, j) { const y = height(x, z), [a, b] = WIND, down = y - height(x + a * 70, z + b * 70); if (down < 34 || y < height(x - a * 70, z - b * 70) - 12) return null; return { x: x + a * 45, z: z + b * 45, y: y - 26, wide: 150 + 170 * hash(i, j, 722), tall: 34 + 46 * hash(i, j, 723), goes: 120, fast: 7 + 5 * hash(i, j, 724), id: hash(i, j, 725), high: true }; } })];
    },
    /** He is at x, z. `now`: everything at once. */
    near(x, z, now = false) { if (!fields.length) return; const was = busy, until = now ? Infinity : performance.now() + 1; busy = false; for (const one of fields) if (!one.work(x, z, until, () => performance.now())) { busy = true; break; } if (now || !last || (was && !busy) || Math.hypot(x - last.x, z - last.z) > 6) { last = { x, z }; draw(x, z); } },
    dispose() { for (const one of [sheet, stuff, sheets]) one.dispose(); },
  };
};
