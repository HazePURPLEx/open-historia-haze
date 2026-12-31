/*! Open Historia — London: the night over it, and the fireworks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { AdditiveBlending, BoxGeometry, Color, InstancedBufferAttribute, InstancedBufferGeometry, BufferAttribute, Mesh, ShaderMaterial, Vector3 } from "three";
import { HEAD } from "./look.js";

/** Low cloud with the city's light on it. */
export const createSky = (all) => {
  const mesh = new Mesh(new BoxGeometry(2, 2, 2), new ShaderMaterial({ side: 1, depthWrite: false, toneMapped: false, uniforms: all, vertexShader: "varying vec3 vWay;void main(){vWay=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position*50.,1.);gl_Position=p.xyww;gl_Position.z=p.w*.99999;}",
    fragmentShader: `${HEAD}varying vec3 vWay;void main(){vec3 w=normalize(vWay);float y=max(w.y,0.),k=1./(y+.13);vec2 p=w.xz*k;vec4 a=texture2D(grain,p*.055+seconds*.0004),b=texture2D(grain,p*.17+a.rg*.10+seconds*.0009),d=texture2D(grain,p*.46+b.ba*.08);float f=a.r*.55+b.g*.30+d.b*.15;
float low=exp(-y*3.6);vec3 c=mix(vec3(.0125,.0150,.0235),vec3(.062,.052,.050),low)*(.40+1.2*f);c+=vec3(.075,.036,.014)*exp(-y*11.)*(.6+.8*f);for(int i=0;i<3;i++){float t=max(dot(w,fireWay[i]),0.);c+=fireHue[i]*(.050*pow(t,18.)*(.4+1.2*f)+.012*pow(t,3.)*f);}gl_FragColor=vec4(press(c),1.);}` })); mesh.frustumCulled = false; mesh.renderOrder = -10; return mesh;
};

const STEPS = 9;
/** `bursts`: [{ at: [x, y, z], hue, tip, born, life, many, fast, drop, tail, wide, kind }] in seconds of the show. Every spark flies by itself, held back by the air, and leaves its way glowing. */
export const createFireworks = (all, bursts) => {
  let seed = 5; const go = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }, from = [], way = [], hue = [], tip = [], more = [], less = [], puff = [], glow = [];
  for (const { at, hue: h, tip: t = "#fff3da", born, life = 2.6, many = 260, fast = 62, drop = 1, tail = .5, wide = .55, kind = "ball", flat = 0 } of bursts) {
    const c = new Color(h), d = new Color(t);
    for (let i = 0; i < many; i += 1) {
      const y = 1 - (2 * (i + .5)) / many, a = i * 2.399963 + go() * .5, r = Math.sqrt(1 - y * y), v = new Vector3(Math.cos(a) * r, y + (go() - .5) * .12, Math.sin(a) * r).normalize().multiplyScalar(fast * (kind === "ring" ? 1 : .86 + .16 * go())); if (kind === "ring") { const b = (i / many) * Math.PI * 2; v.set(Math.cos(b), Math.sin(b) * .35, Math.sin(b)).multiplyScalar(fast); } if (flat) v.y = Math.abs(v.y) * flat;
      from.push(...at); way.push(v.x, v.y, v.z); hue.push(c.r, c.g, c.b); tip.push(d.r, d.g, d.b); more.push(born + go() * .06, life * (.72 + .36 * go()), tail * (.7 + .6 * go()), wide * (.7 + .6 * go())); less.push(drop, go());
    }
    if (kind !== "small") for (let i = 0; i < 16; i += 1) { const v = new Vector3(go() - .5, go() - .5, go() - .5).normalize().multiplyScalar(fast * .42 * (.35 + .65 * go())); puff.push(at[0] + v.x, at[1] + v.y - 6, at[2] + v.z, 20 + 22 * go()); glow.push(c.r, c.g, c.b, born + go()); }
  }
  const g = new InstancedBufferGeometry(), strip = [], index = []; for (let i = 0; i <= STEPS; i += 1) { strip.push(i / STEPS, -1, 0, i / STEPS, 1, 0); if (i < STEPS) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  g.setAttribute("position", new BufferAttribute(new Float32Array(strip), 3)); g.setIndex(index); const put = (name, data, size) => g.setAttribute(name, new InstancedBufferAttribute(new Float32Array(data), size)); put("from", from, 3); put("way", way, 3); put("hue", hue, 3); put("tip", tip, 3); put("more", more, 4); put("less", less, 2); g.instanceCount = more.length / 4;
  const u = { ...all, show: { value: 0 }, high: { value: 720 }, bright: { value: 1 } }, sparks = new Mesh(g, new ShaderMaterial({ side: 2, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false, uniforms: u, vertexShader: `attribute vec3 from,way,hue,tip;attribute vec4 more;attribute vec2 less;uniform float show,high,seconds;varying vec3 vHue;varying float vSide,vMuch;
vec3 on(float t){float k=1.9;return from+way*(1.-exp(-k*t))/k-vec3(0.,4.6*less.x*t*t*.5,0.);}
void main(){float age=show-more.x,k=age/more.y;if(age<=0.||k>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}float s=position.x,t=max(0.,age-more.z*(1.-s)*min(1.,age*1.2));vec3 p=on(t),q=on(t+.02);vec4 a=projectionMatrix*viewMatrix*vec4(p,1.),b=projectionMatrix*viewMatrix*vec4(q,1.);vec2 d=normalize((b.xy/b.w-a.xy/a.w)*vec2(projectionMatrix[1][1]/projectionMatrix[0][0],1.)+1e-6),n=vec2(-d.y,d.x);
float px=projectionMatrix[1][1]*high*.5/a.w,w=more.w*(.35+.65*s)*px,thin=min(1.,w/1.1);w=max(w,1.1);a.xy+=n*position.y*w*2./high*a.w*vec2(projectionMatrix[0][0]/projectionMatrix[1][1],1.);gl_Position=a;vSide=position.y;float fade=pow(1.-k,1.3),flick=.55+.45*sin(show*(30.+40.*less.y)+less.y*90.);vMuch=thin*fade*mix(1.,flick,smoothstep(.35,.8,k))*pow(s,1.6)*(1.+3.*smoothstep(.9,1.,s));vHue=mix(hue,tip,smoothstep(.82,1.,s)*(1.-.5*k));}`,
    fragmentShader: "precision highp float;varying vec3 vHue;varying float vSide,vMuch;uniform float bright,raw;void main(){vec3 c=vHue*vMuch*exp(-vSide*vSide*2.5)*5.*bright;gl_FragColor=vec4(raw>.5?c:c/(1.+.4*max(c.r,max(c.g,c.b))),1.);}" }));
  sparks.frustumCulled = false; sparks.renderOrder = 6;
  const s = new InstancedBufferGeometry(); s.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); s.setIndex([0, 1, 2, 0, 2, 3]); s.setAttribute("at", new InstancedBufferAttribute(new Float32Array(puff), 4)); s.setAttribute("glow", new InstancedBufferAttribute(new Float32Array(glow), 4)); s.instanceCount = puff.length / 4;
  const smoke = new Mesh(s, new ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: u, vertexShader: "attribute vec4 at,glow;uniform float show;varying vec2 vOn;varying vec4 vGlow;varying float vMuch;void main(){vMuch=smoothstep(.3,2.2,show-glow.w);vec4 p=viewMatrix*vec4(at.xyz+vec3(4.,-1.,0.)*max(show-glow.w,0.)*.25,1.);p.xy+=position.xy*at.w*(1.+.5*vMuch);vOn=position.xy;vGlow=glow;gl_Position=projectionMatrix*p;}",
    fragmentShader: `${HEAD}varying vec2 vOn;varying vec4 vGlow;varying float vMuch;void main(){float d=length(vOn);vec4 a=texture2D(grain,vOn*.13+vGlow.w*.37),b=texture2D(grain,vOn*.34+vGlow.w*.11);float k=smoothstep(1.,.15,d+(a.r-.5)*.9+(b.g-.5)*.4)*.30*vMuch;vec3 c=vec3(.035,.030,.028)+vGlow.rgb*.17*(.5+a.g);gl_FragColor=vec4(press(c),k);}` })); smoke.frustumCulled = false; smoke.renderOrder = 5;
  return { sparks, smoke, uniforms: u, bursts };
};
