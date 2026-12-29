/*! Open Historia — steam over hot springs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Low wisps creep over the pools round him, and further off tall ones stand over the hottest of them and lean with the wind. Each is a soft sheet that turns towards him, and the graphics card alone
// lets the steam in it rise; none is so near that he would see it is one. What stands where comes from strewn.js's squares, so it is the same each time.
import { Group, InstancedBufferAttribute, InstancedMesh, Matrix4, PlaneGeometry, ShaderMaterial } from "three";
import { hash } from "../ground/land.js";
import { FAR, SKY } from "./air.js";
import { createField } from "./strewn.js";
import { OVER } from "./stuff.js";

const LOW = 200, HIGH = 90, WIND = [0.86, 0.51], put = new Matrix4();
/** `all`: what the rest of the picture is drawn with (scene.js). Put `group` in the scene, say whose ground it is with `from({ height, sea, seed })` and call `near(x, z)` before each picture. */
export const createSteam = (all) => {
  // (`how`: which one it is, and whether it is a tall one.)
  const group = new Group(), sheet = new PlaneGeometry(1, 1), stuff = new ShaderMaterial({ transparent: true, depthWrite: false, ...OVER, uniforms: { ...all },
    vertexShader: `varying vec2 q;varying vec3 vAt;varying float own,tall_;varying vec2 size;attribute vec2 how;void main(){q=uv;own=how.x;tall_=how.y;size=vec2(instanceMatrix[0].x,instanceMatrix[1].y);vec3 at=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz;vec2 to=normalize(cameraPosition.xz-at.xz+1e-4);float up=position.y+.5;
      vec3 p=at+vec3(to.y,0.,-to.x)*position.x*size.x+vec3(0.,up*size.y,0.)+vec3(${WIND[0]},0.,${WIND[1]})*up*up*size.y*mix(.25,.45,tall_);vAt=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `precision highp float;varying vec2 q;varying vec3 vAt;varying float own,tall_;varying vec2 size;uniform sampler2D grain;${SKY}${FAR}void main(){vec3 v=vAt-cameraPosition;float off=length(v);v/=off;float up=q.y,x=(q.x-.5)*2.;
      // (It goes up and comes apart: heaps that roll over each other, larger the higher they are.)
      float rise=seconds*mix(.55,2.6,tall_),k=mix(.055,.014,tall_);vec2 g=vec2(x*size.x*.5,up*size.y-rise)*k+own*vec2(7.,3.);vec4 bend=texture2D(grain,g*.6+vec2(seconds*.002,0.));g+=(bend.ba-.5)*.22;float n=textureLod(grain,g*.55,1.).r*.45+textureLod(grain,g*1.3+.3,1.5).r*.35+textureLod(grain,g*3.1-seconds*.004,2.).r*.20;
      float wide=mix(mix(.75,.30,tall_),mix(.95,.92,tall_),sqrt(up)),body=smoothstep(wide,wide*.15,abs(x+.35*(bend.r-.5))),ends=smoothstep(0.,mix(.10,.03,tall_),up)*pow(1.-up,mix(1.6,1.25,tall_));
      float a=body*ends*smoothstep(mix(.24,.30,tall_),mix(.56,.58,tall_),n+.12*body)*(1.-thins.y);a*=tall_>.5?smoothstep(35.,130.,off)*.95:smoothstep(5.,20.,off)*smoothstep(270.,150.,off)*smoothstep(.55,.2,-v.y)*1.05;if(a<.004)discard;
      float s=clamp(dot(v,toSun),0.,1.),day=smoothstep(-.08,.2,toSun.y);vec3 sky_=skyBare(normalize(vec3(v.x,.12,v.z))),c=mix(sky_*1.1,mix(vec3(dot(sunTint,vec3(.33))),sunTint,.3)*(.86+.5*s*s*s),.62*day)*(.84+.26*smoothstep(.35,.65,n));gl_FragColor=vec4(mix(c,skyBare(normalize(vec3(v.x,.03,v.z))),hazeTo(off,cameraPosition.y,vAt.y))*a,a);}` });
  const sheets = new InstancedMesh(sheet, stuff, LOW + HIGH), how = new InstancedBufferAttribute(new Float32Array((LOW + HIGH) * 2), 2); sheet.setAttribute("how", how); sheets.frustumCulled = false; sheets.renderOrder = 8; sheets.count = 0; group.add(sheets);
  let fields = [], last = null, busy = true;
  // (The furthest is drawn first, or a near one would cut a hole into what stands behind it.)
  const draw = (x, z) => {
    const rows = [...fields[0].round(x, z).slice(0, LOW), ...fields[1].round(x, z).slice(0, HIGH)].sort((a, b) => Math.hypot(b.x - x, b.z - z) - Math.hypot(a.x - x, a.z - z)); sheets.count = rows.length;
    rows.forEach((one, n) => { sheets.setMatrixAt(n, put.makeScale(one.wide, one.tall, 1).setPosition(one.x, one.y, one.z)); how.setXY(n, one.id, one.high ? 1 : 0); }); sheets.instanceMatrix.needsUpdate = how.needsUpdate = true;
  };
  return {
    group,
    from({ height, sea, seed = 0 }) {
      const water = typeof sea === "function" ? sea : () => sea; last = null; busy = true;
      fields = [createField({ cell: 19, reach: 270, seed: 810 + (seed % 97), make(x, z, i, j) { if (hash(i, j, 811) > 0.6) return null; const over = water(x, z); if (height(x, z) > over) return null; return { x, z, y: over - 0.05, wide: 13 + 15 * hash(i, j, 812), tall: 2.4 + 5.5 * hash(i, j, 813) ** 2, id: hash(i, j, 814) }; } }),
        createField({ cell: 120, reach: 1700, seed: 820 + (seed % 97), make(x, z, i, j) { if (hash(i, j, 821) > 0.42) return null; const over = water(x, z), y = height(x, z); if (y > over + 0.4) return null; return { x, z, y: Math.max(y, over) - 0.3, wide: 30 + 46 * hash(i, j, 822), tall: 40 + 95 * hash(i, j, 823) ** 1.6, id: hash(i, j, 824), high: true }; } })];
    },
    /** He is at x, z. `now`: everything at once. */
    near(x, z, now = false) { if (!fields.length) return; const was = busy, until = now ? Infinity : performance.now() + 1; busy = false; for (const one of fields) if (!one.work(x, z, until, () => performance.now())) { busy = true; break; } if (now || !last || (was && !busy) || Math.hypot(x - last.x, z - last.z) > 5) { last = { x, z }; draw(x, z); } },
    dispose() { for (const one of [sheet, stuff, sheets]) one.dispose(); },
  };
};
