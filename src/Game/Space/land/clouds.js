/*! Open Historia — the clouds he comes down through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A layer with a real top and bottom over the city, walked through a step at a time along every line of sight, so that it can be seen from above, from within and from below. It is
// drawn with the city's own light and sky (walk/air.js) and only where the sky holds clouds at all. Low down it gives way to the clouds the city's sky is painted with.
import { Color, CustomBlending, Data3DTexture, LinearFilter, Mesh, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, RedFormat, RepeatWrapping, ShaderMaterial, Vector3 } from "three";
import { hash } from "../ground/land.js";
import { FAR, SKY } from "../walk/air.js";

export const DECK = Object.freeze({ low: 2300, high: 3700 });
const SIDE = 64;
/** Heaps on heaps, the same again at every edge: a block of noise in all three directions, a layer at a time. */
export const makeHeaps = function* () {
  const data = new Uint8Array(SIDE ** 3), out = new Float32Array(SIDE ** 3); let most = 0;
  // (Balls round points strewn about, a point to a cell: near one it is thick.)
  const turns = [[4, 0.55], [8, 0.29], [16, 0.16]].map(([many, much], k) => { const spots = new Float32Array(many ** 3 * 3); for (let n = 0; n < many ** 3; n += 1) for (let a = 0; a < 3; a += 1) spots[n * 3 + a] = hash(n, a, 811 + k); return { many, much, spots }; });
  for (let z = 0; z < SIDE; z += 1) { for (let y = 0; y < SIDE; y += 1) for (let x = 0; x < SIDE; x += 1) { let sum = 0; for (const { many, much, spots } of turns) { const s = many / SIDE, px = x * s, py = y * s, pz = z * s, i = Math.floor(px), j = Math.floor(py), k = Math.floor(pz); let best = 9; for (let c = k - 1; c <= k + 1; c += 1) for (let b = j - 1; b <= j + 1; b += 1) for (let a = i - 1; a <= i + 1; a += 1) { const n = ((((c + many) % many) * many + ((b + many) % many)) * many + ((a + many) % many)) * 3, dx = a + spots[n] - px, dy = b + spots[n + 1] - py, dz = c + spots[n + 2] - pz, d = dx * dx + dy * dy + dz * dz; if (d < best) best = d; } sum += much * Math.max(0, 1 - Math.sqrt(best)); } out[(z * SIDE + y) * SIDE + x] = sum; if (sum > most) most = sum; } yield; }
  for (let n = 0; n < data.length; n += 1) data[n] = Math.round((out[n] / most) * 255); const made = new Data3DTexture(data, SIDE, SIDE, SIDE); made.format = RedFormat; made.minFilter = made.magFilter = LinearFilter; made.wrapS = made.wrapT = made.wrapR = RepeatWrapping; made.unpackAlignment = 1; made.needsUpdate = true; return made;
};
export const createClouds = (all, heaps) => {
  const uniforms = { ...all, soot: all.soot || { value: new Color(1, 1, 1) }, much: { value: 0 }, heaps: { value: heaps }, tip: { value: [0, 1, 2, 3].map(() => new Vector3()) } };
  const material = new ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, uniforms,
    vertexShader: "uniform vec3 tip[4];varying vec3 d;void main(){d=position.y>0.?(position.x<0.?tip[0]:tip[1]):(position.x<0.?tip[2]:tip[3]);gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: `precision highp float;varying vec3 d;precision highp sampler3D;uniform sampler2D grain;uniform sampler3D heaps;uniform float much;uniform vec3 soot;uniform float veils;${SKY}${FAR}
    const float LOW=${DECK.low.toFixed(1)},HIGH=${DECK.high.toFixed(1)};
    float dice(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
    // How thick it is there: where there are any by a wide noise, their shape by heaps on heaps, flat below and round above, frayed by the same noise finer.
    float thick(vec3 p,float fine){float h=(p.y-LOW)/(HIGH-LOW);if(h<0.||h>1.)return 0.;vec3 q=p+vec3(seconds*6.,0.,seconds*3.);if(veils>0.){q.xz=vec2(.8*q.x+.6*q.z,2.4*(.8*q.z-.6*q.x))*vec2(.30,1.);h*=2.6;if(h>1.)return 0.;}float here=texture2D(grain,q.xz*.0000167+.21).r*.72+texture2D(grain,q.zx*.000061+.4).r*.28;
      float few=mix(.62,.49,airy.w),k=smoothstep(few-.05,few+.13,here);if(k<=0.)return 0.;float body=texture(heaps,q*vec3(.000135,.00019,.000135)).r;float n=body*.95-(1.-k)*.62-.36-.30*h*h-.5*smoothstep(.10,0.,h);
      if(fine>.5&&n>-.04)n-=(1.-texture(heaps,q*.00083+.3).r)*.24*(1.-.4*h)-.02;return clamp(n*3.8,0.,1.);}
    void main(){vec3 w=normalize(d);float y=cameraPosition.y,a=(LOW-y)/w.y,b=(HIGH-y)/w.y;if(y>LOW&&y<HIGH){a=0.;b=abs(w.y)<1e-4?9000.:max(a,(w.y>0.?HIGH-y:LOW-y)/w.y);}float near=max(0.,min(a,b)),far=max(a,b);if(far<=0.||near>90000.)discard;far=min(far,near+9000.);
      float many=34.,go=(far-near)/many,t=near+go*dice(gl_FragCoord.xy),clear=1.;vec3 c=vec3(0.);vec3 lit=soot*sunTint*2.7*mix(1.,.42,late),dim=skyBare(vec3(0.,1.,0.))*.75+skyBare(normalize(vec3(-w.z,.25,w.x)))*.4;dim*=mix(vec3(1.),soot,.6);float same=dot(w,toSun);float shine=.62+.5*pow(max(same,0.),6.)+.12*same*same;
      for(float n=0.;n<many;n+=1.){vec3 p=cameraPosition+w*t;float k=thick(p,1.);if(k>.004){float to=0.;for(float m=1.;m<4.;m+=1.)to+=thick(p+toSun*m*m*70.,0.)*m;float light=exp(-to*.62)*.85+exp(-to*.16)*.24,h=(p.y-LOW)/(HIGH-LOW);vec3 own=lit*light*shine+dim*(.35+.75*h);own=mix(own,skyBare(normalize(vec3(w.x,.06,w.z))),hazeTo(t,y,p.y));float gone=exp(-k*go*.0085);c+=clear*(1.-gone)*own;clear*=gone;if(clear<.012)break;}t+=go;}
      float hold=(1.-clear)*much*smoothstep(90000.,30000.,near);gl_FragColor=vec4(c/max(1.-clear,1e-4)*hold,hold);}` });
  const mesh = new Mesh(new PlaneGeometry(2, 2), material); mesh.frustumCulled = false; mesh.renderOrder = 20;
  return {
    mesh,
    set(much, camera) { uniforms.much.value = much; mesh.visible = much > 0.004 && all.airy.value.w > 0.02; if (!mesh.visible) return; for (const [n, [x, y]] of [[-1, 1], [1, 1], [-1, -1], [1, -1]].entries()) uniforms.tip.value[n].set(x, y, 0.5).unproject(camera).sub(camera.position).normalize(); { const t = uniforms.tip.value, fore = camera.getWorldDirection(new Vector3()); for (const one of t) one.divideScalar(Math.max(1e-3, one.dot(fore))); } },
    dispose() { heaps.dispose(); mesh.geometry.dispose(); material.dispose(); },
  };
};
