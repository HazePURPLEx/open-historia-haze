/*! Open Historia — fountains of frost on the moon of sulphur © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Out of some of its lakes of lava (open/sulphur.js) what boils below is thrown up for kilometres. There is no air to hold it: every grain flies its own arc, so it opens like an umbrella, freezes on the
// way and comes down again in a curtain. Which lakes have one goes by the place on the globe alone. Each is looked through in steps, so he can fly round one, over it and into it.
import { AddEquation, BackSide, CustomBlending, CylinderGeometry, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, Vector3 } from "three";
import { SKY } from "./air.js";
import { OVER } from "./stuff.js";

/** How far apart they stand about, and how far off they are seen, in metres; how many are drawn at most. */
export const APART = 21000, SEEN = 64000, MOST = 10;
const SHARE = 0.62, NEAR = 5200, FOOT = 45, WIDE = 1.2, HIGH = 1.1, V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), dice = (x, y, z, n) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2246822519) + Math.imul(n, 3266489917)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** The fountains round a place on the globe. `at`: three numbers, one long; `heights`: open/height.js with its lakes. Gives [{ at: its lake's middle in metres from the world's, level: how high the plain lies there, tall, wide, luck }], the nearest first. */
export const fountainsRound = (at, heights, far = SEEN) => {
  const R = heights.radius, here = at.map((v) => v * R), n = Math.ceil(far / APART) + 1, [i, j, k] = here.map((v) => Math.floor(v / APART)), out = [];
  for (let c = -n; c <= n; c += 1) for (let b = -n; b <= n; b += 1) for (let a = -n; a <= n; a += 1) {
    const [x, y, z] = [i + a, j + b, k + c]; if (dice(x, y, z, 1) > SHARE) continue; const p = [x + 0.2 + 0.6 * dice(x, y, z, 2), y + 0.2 + 0.6 * dice(x, y, z, 3), z + 0.2 + 0.6 * dice(x, y, z, 4)].map((v) => v * APART), l = Math.hypot(...p); if (Math.abs(l - R) > APART / 2) continue;
    const on = p.map((v) => (v / l) * R), off = Math.hypot(on[0] - here[0], on[1] - here[1], on[2] - here[2]); if (off > far) continue;
    let lake = null, best = 1e9; for (const one of heights.lakes(on[0] / R, on[1] / R, on[2] / R, NEAR)) { const d = Math.hypot(one.x - on[0], one.y - on[1], one.z - on[2]) - one.size * 4; if (d < best) { best = d; lake = one; } } if (!lake) continue;
    const luck = dice(x, y, z, 5), tall = 2300 + 3000 * dice(x, y, z, 6) ** 1.6; out.push({ at: [lake.x, lake.y, lake.z], level: lake.level, tall, wide: tall * (0.56 + 0.2 * luck), luck, off });
  } return out.sort((a, b) => a.off - b.off);
};
const STEPS = 40;
/** `all`: what the rest of the picture is drawn with (scene.js). Put `group` in the scene and say with `from({ site })` where everything is counted from (land/way.js siteOn). */
export const createFountains = (all, heights) => {
  const group = new Group(), shape = new CylinderGeometry(WIDE, WIDE, HIGH, 20, 1).translate(0, HIGH / 2, 0), how = new InstancedBufferAttribute(new Float32Array(MOST * 3), 3); for (const one of ["uv", "normal"]) shape.deleteAttribute(one); shape.setAttribute("how", how);
  // (Drawn by its far side, so that he can be inside. `how`: how tall, how wide, its own throw.)
  const stuff = new ShaderMaterial({ transparent: true, depthWrite: false, side: BackSide, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, ...OVER, uniforms: { ...all },
    vertexShader: "attribute vec3 how;varying vec3 vTo;flat varying vec3 vEye,vHow,vSun;uniform vec3 toSun;void main(){mat4 m=modelMatrix*instanceMatrix;vec3 x=normalize(m[0].xyz),y=normalize(m[1].xyz),z=normalize(m[2].xyz),o=m[3].xyz,p=(m*vec4(position,1.)).xyz;mat3 back=transpose(mat3(x,y,z));vHow=how;vEye=back*(cameraPosition-o);vTo=back*(p-o);vSun=back*toSun;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}",
    fragmentShader: `precision highp float;varying vec3 vTo;flat varying vec3 vEye,vHow,vSun;uniform sampler2D grain;${SKY}
      float wave_(vec2 g){return textureLod(grain,g,0.).r;}
      // How much frost there is at a place: the skin of the umbrella, what falls within it, and the jet in the middle.
      float veil(vec3 q,float H,float R,float own){float r=length(q.xz)/R,y=q.y/H;if(r>1.15||y<0.||y>1.08)return 0.;float a=atan(q.z,q.x)*.1591549;vec2 s=(q.xz+q.y*vec2(.37,.61))/(H*2.3)+own;float e=1.-pow(r,2.4)-y+.24*(wave_(s-seconds*.0011)-.5)+.10*(wave_(s*2.7+.4)-.5);
        float falls=seconds*.0042,thin=wave_(vec2(a*2.+own,r*.11-falls*.6+y*.05))*.6+wave_(vec2(a*5.+own*3.,r*.17-falls+y*.08))*.4,thread=.30+1.7*smoothstep(.42,.62,mix(.5,thin,smoothstep(.03,.22,r))),torn=smoothstep(.36,.62,wave_((q.xz*vec2(.8,1.)+q.y*vec2(.53,-.29))/(H*1.5)+own*2.+vec2(0.,falls)));
        float skin=exp(-e*e/.0072)*(e>0.?1.:.30),in_=e>0.?.05+.07*r:0.,jet=exp(-r*r/pow(.032+.10*y*y,2.))*1.7*pow(max(0.,1.-y),1.3);return ((skin*.75*mix(1.,torn,.75)+in_*torn)*thread*smoothstep(1.12,.75,r)*smoothstep(-.05,.5,y)+jet*(.6+.8*thin))*smoothstep(0.,.03,y);}
      void main(){float H=vHow.x,R=vHow.y,far=length(vTo-vEye);vec3 d=(vTo-vEye)/far;float aa=dot(d.xz,d.xz),b=dot(vEye.xz,d.xz),c=dot(vEye.xz,vEye.xz)-R*R*1.32,h=b*b-aa*c;if(h<=0.)discard;h=sqrt(h);float from=max(0.,(-b-h)/aa),to=min(far,(-b+h)/aa);if(abs(d.y)>1e-4){float t0=-vEye.y/d.y,t1=(H*1.08-vEye.y)/d.y;from=max(from,min(t0,t1));to=min(to,max(t0,t1));}if(to<=from)discard;
        float st=(to-from)/${STEPS}.,jig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),sum=0.,low=0.;for(int n=0;n<${STEPS};n++){vec3 q=vEye+d*(from+(float(n)+jig)*st);float v=veil(q,H,R,vHow.z);sum+=v;low+=v*exp(-q.y/H*26.);}
        float a=1.-exp(-sum*st/R*1.05);if(a<.002)discard;/* (They stand so high that the Sun still finds them when it has gone down below.) */ float day=smoothstep(-.09,-.01,vSun.y),s=max(dot(d,vSun),0.);vec3 lit=vec3(.62,.76,1.)*(1.05+.9*s*s*s)*day+vec3(.085,.072,.20)+vec3(2.6,.72,.14)*low/max(sum,1e-4);gl_FragColor=vec4(lit*a,a*mix(.12,.72,day));}` });
  const them = new InstancedMesh(shape, stuff, MOST); them.count = 0; them.frustumCulled = false; them.renderOrder = 7; group.add(them); const x = V(), y = V(), z = V(), p = V(), size = V(), put = new Matrix4();
  return {
    group,
    from({ site }) {
      const back = site.turn.clone().invert(), rows = fountainsRound([site.up.x, site.up.y, site.up.z], heights).slice(0, MOST).reverse(); them.count = rows.length;
      rows.forEach((one, n) => { p.set(...one.at).setLength(heights.radius + one.level + FOOT).applyQuaternion(back); y.copy(p).normalize(); x.set(1, 0, 0).addScaledVector(y, -y.x).normalize(); z.crossVectors(x, y); p.y -= site.radius; them.setMatrixAt(n, put.makeBasis(x, y, z).scale(size.set(one.wide, one.tall, one.wide)).setPosition(p)); how.setXYZ(n, one.tall, one.wide, one.luck); });
      them.instanceMatrix.needsUpdate = how.needsUpdate = true;
    },
    dispose() { for (const one of [shape, stuff, them]) one.dispose(); },
  };
};
