/*! Open Historia — made worlds: the rings and foam that whatever moves in water leaves on it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A square of water round him, worked out on the graphics card: waves run through it, run through each other and die away. It is laid over the sea as it is (look.js `seaLook`) and only adds what the rings change of its mirror,
// so no world has to be drawn otherwise for it. `drop` is all that anything has to do: his legs, his hands, an animal, what falls in. No loops in the shaders; asleep while the water lies still.
import { BufferAttribute, BufferGeometry, Camera, HalfFloatType, LinearFilter, Mesh, PlaneGeometry, Points, RGBAFormat, Scene, ShaderMaterial, Vector2, Vector4, WebGLRenderTarget } from "three";
import { AIR, noted } from "../look.js";

/** How many metres of water it covers, and in how many points each way. */
export const WIDE = 25.6; const MANY = 256, CELL = WIDE / MANY, TICK = 1 / 60, MOST = 160, STILL = 9;
const FLAT = "varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}";
// r: how high the water stands there, g: how fast it rises, b: foam.
const RUNS = "precision highp float;varying vec2 q;uniform sampler2D was;uniform vec2 moved;const float E=1./256.;void main(){vec2 p=q+moved;if(p.x<0.||p.y<0.||p.x>1.||p.y>1.){gl_FragColor=vec4(0.);return;}vec4 c=texture2D(was,p),a=texture2D(was,p+vec2(E,0.)),b=texture2D(was,p-vec2(E,0.)),d=texture2D(was,p+vec2(0.,E)),e=texture2D(was,p-vec2(0.,E));float mean=(a.r+b.r+d.r+e.r)*.25,v=(c.g+(mean-c.r)*.30)*.988,h=(c.r+v)*.997;vec2 m=min(q,1.-q);float k=smoothstep(0.,.10,min(m.x,m.y));float foam=mix(c.b,(a.b+b.b+d.b+e.b)*.25,.05)*.990-.0006;gl_FragColor=vec4(clamp(h*mix(.9,1.,k),-.3,.3),v*mix(.9,1.,k),min(1.,max(0.,foam))*mix(.95,1.,k),1.);}";
const over = (all, into) => noted(new ShaderMaterial({
  uniforms: { ...all, ...into }, side: 2, transparent: true, depthWrite: false, premultipliedAlpha: true, blending: 5, blendSrc: 201, blendDst: 205,
  // (It goes up and down with the sea's own long waves, as seaLook has them.)
  vertexShader: "varying vec3 vAt;uniform float waterAt,seconds,swell;void main(){vec3 p=(modelMatrix*vec4(position.x,0.,position.y,1.)).xyz;p.y=waterAt+.004+(sin(p.x*.21+seconds*.9)+sin(p.z*.27-seconds*1.1+p.x*.07))*.045*swell;vAt=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}",
  fragmentShader: `precision highp float;varying vec3 vAt;uniform sampler2D rings;uniform vec4 lies;${AIR}
#ifdef FINE
uniform sampler2D mfMirror;uniform vec2 mfDots;uniform float mfFlat;vec3 mfOpen(vec3 c){return c/max(1.-.4*max(c.r,max(c.g,c.b)),.02);}
#endif
vec3 seen(vec3 n,vec3 v){vec3 r=reflect(v,n);r.y=abs(r.y);
#ifdef FINE
if(abs(mfFlat-waterAt)<.5)return mfOpen(texture2D(mfMirror,clamp(gl_FragCoord.xy/mfDots+n.xz*vec2(.30,-.55),.002,.998)).rgb);
#endif
return skyAt(r);}
void main(){if(eye.y<waterAt)discard;vec2 q=(vAt.xz-lies.xy)*lies.z;const float E=1./256.;vec4 c=texture2D(rings,q);vec2 s=vec2(texture2D(rings,q-vec2(E,0.)).r-texture2D(rings,q+vec2(E,0.)).r,texture2D(rings,q-vec2(0.,E)).r-texture2D(rings,q+vec2(0.,E)).r)*lies.w;float much=length(s);if(much+c.b<.004)discard;s*=min(1.,1.1/max(much,.001));
vec3 v=vAt-eye;float off=length(v);v/=off;vec2 w=vec2(seconds*.012,seconds*.008);vec4 a=texture2D(grain,vAt.xz*.083-w*1.7),b=texture2D(grain,vAt.xz*.37+w*3.3),t=texture2D(grain,vAt.xz*1.13-w*2.);vec2 s0=(a.ba-.5)*.17+(b.ba-.5)*.10+(t.ba-.5)*.09;vec3 n0=normalize(vec3(s0.x*-1.,1.,-s0.y)),n=normalize(vec3(s.x-s0.x,1.,s.y-s0.y));
float f0=min(.8,.03+.97*pow(1.-max(dot(n0,-v),0.),5.)),f=min(.8,.03+.97*pow(1.-max(dot(n,-v),0.),5.));vec3 h=normalize(toSun-v);float up_=step(0.,toSun.y),g0=pow(max(dot(n0,h),0.),300.),g1=pow(max(dot(n,h),0.),300.);
/* (The sun itself is not taken out of the sea where it stood: that leaves a hole.) */vec3 was=min(seen(n0,v),vec3(1.3))*f0,now=min(seen(n,v),vec3(1.7))*f+sunlit*(g1-g0)*1.6*up_;vec3 more=max(now-was,0.)+skyAt(vec3(0.,1.,0.))*.10*max(0.,c.r)*lies.w*.25;float less=clamp(dot(max(was-now,0.),vec3(.45))/(dot(was,vec3(.333))+.06),0.,.18);/* (Looked at from above there is no mirror in it: what one sees of a ring there is the light it bends.) */float bend=clamp(dot(s,normalize(toSun.xz+1e-4))*2.6,-1.,1.)*(1.-f)*up_;more+=sunlit*max(bend,0.)*.17;less=min(.5,less+max(-bend,0.)*.30);
/* (Foam tears into lace as it goes: the less there is of it, the larger the holes.) */vec4 lace=texture2D(grain,vAt.xz*2.9+s*.05);float rag=clamp((lace.r*.42+t.g*.34+b.r*.24-.5)*2.1+.5,0.,1.),thick_=clamp(c.b,0.,1.),k=smoothstep(1.02-thick_*.82,1.34-thick_*.82,rag)*.88+.10*thick_;vec3 white=foam*(sunlit*.95+rim*.45);
vec3 out_=more*(1.-k)+white*k;float solid=clamp(less*(1.-k)+k,0.,1.),w_=clamp(max(solid,max(out_.r,max(out_.g,out_.b))),1e-3,1.);gl_FragColor=vec4(shown(hazed(out_/w_,vAt)),1.);
#include <colorspace_fragment>
gl_FragColor=vec4(gl_FragColor.rgb*w_,solid);}`,
}), all);

/** `made`: scene.js's world. */
export const createRipples = ({ made }) => {
  const { renderer, scene, all } = made, target = () => new WebGLRenderTarget(MANY, MANY, { type: HalfFloatType, format: RGBAFormat, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false, stencilBuffer: false, generateMipmaps: false }), lens = new Camera(), sheet = new PlaneGeometry(2, 2); let now = target(), next = target();
  const runs = new ShaderMaterial({ uniforms: { was: { value: null }, moved: { value: new Vector2() } }, vertexShader: FLAT, fragmentShader: RUNS, depthTest: false, depthWrite: false, blending: 0 }), pass = new Scene(), square = new Mesh(sheet, runs); square.frustumCulled = false; pass.add(square);
  const at = new Float32Array(MOST * 3), how = new Float32Array(MOST * 3), dots = new BufferGeometry(); dots.setAttribute("position", new BufferAttribute(at, 3)); dots.setAttribute("how", new BufferAttribute(how, 3)); dots.setDrawRange(0, 0);
  const falls = new ShaderMaterial({ uniforms: {}, transparent: true, depthTest: false, depthWrite: false, blending: 5, blendSrc: 201, blendDst: 201, vertexShader: "attribute vec3 how;varying vec3 h;void main(){h=how;gl_Position=vec4(position.xy*2.-1.,0.,1.);gl_PointSize=how.x;}", fragmentShader: "precision highp float;varying vec3 h;void main(){float r=length(gl_PointCoord*2.-1.);if(r>1.)discard;float k=1.-r*r;k*=k;gl_FragColor=vec4(h.y*k,0.,h.z*k,0.);}" }), drops = new Scene(), cloud = new Points(dots, falls); cloud.frustumCulled = false; drops.add(cloud);
  const rings = { value: now.texture }, lies = { value: new Vector4(0, 0, 1 / WIDE, 1 / (2 * CELL)) }, swell = { value: 0 }, look = over(all, { rings, lies, swell }), mesh = new Mesh(new PlaneGeometry(WIDE * 0.94, WIDE * 0.94, 40, 40), look); mesh.frustumCulled = false; mesh.renderOrder = 11; mesh.userData.dry = mesh.userData.unshot = true; mesh.visible = false; scene.add(mesh);
  const waits = []; let x0 = null, z0 = null, owed = 0, still = STILL, movedX = 0, movedZ = 0;
  const draws = (one, into) => { renderer.setRenderTarget(into); renderer.render(one, lens); };
  const clean = () => { const was = renderer.getRenderTarget(), { autoClear } = renderer; renderer.autoClear = false; for (const one of [now, next]) { renderer.setRenderTarget(one); renderer.clear(); } renderer.setRenderTarget(was); renderer.autoClear = autoClear; }; 
  return {
    mesh, /** Whether anything moves on it. */ get awake() { return still < STILL; },
    /** Something touches the water at x, z: `wide` metres across it pushes the surface `high` metres up (below 0: down) and leaves so much `foam` (0 to 1). */
    drop(x, z, wide, high, foam = 0) { if (waits.length < MOST - 1) { waits.push([x, z, Math.max(wide, CELL * 4), high, 0]); /* (Foam lies wider than what made it.) */ if (foam > 0) waits.push([x, z, wide * 2.2 + 0.2, 0, foam]); } still = 0; },
    /** One picture. `x`, `z`: where he is; `deep`: how deep the water is there (the sea's long waves die out towards the shore). */
    step(dt, x, z, deep = 1) {
      const px = Math.round(x / CELL) * CELL, pz = Math.round(z / CELL) * CELL; if (x0 === null || Math.hypot(px - x0, pz - z0) > WIDE * 0.4) { x0 = px; z0 = pz; movedX = movedZ = 0; if (still < STILL) clean(); } movedX += px - x0; movedZ += pz - z0; x0 = px; z0 = pz; still += dt; mesh.visible = still < STILL; if (!mesh.visible) { waits.length = 0; owed = 0; movedX = movedZ = 0; return; }
      const t = Math.max(0, Math.min(1, (deep - 0.1) / 1.5)); swell.value = t * t * (3 - 2 * t); owed = Math.min(owed + dt, TICK * 3); const ticks = Math.floor(owed / TICK + 1e-6); if (!ticks && !waits.length) { /* (The square has gone on under what is drawn on it, by less than a tick.) */ lies.value.x = x0 - movedX - WIDE / 2; lies.value.y = z0 - movedZ - WIDE / 2; mesh.position.set(x0 - movedX, 0, z0 - movedZ); return; } owed -= ticks * TICK;
      const was = renderer.getRenderTarget(), { autoClear } = renderer; renderer.autoClear = false;
      for (let n = 0; n < Math.max(1, ticks); n += 1) { runs.uniforms.was.value = now.texture; runs.uniforms.moved.value.set(movedX / WIDE, movedZ / WIDE); movedX = movedZ = 0; draws(pass, next); [now, next] = [next, now]; }
      if (waits.length) { let k = 0; for (const [a, b, wide, high, foam] of waits) { const u = (a - x0) / WIDE + 0.5, v = (b - z0) / WIDE + 0.5; if (u < 0 || v < 0 || u > 1 || v > 1) continue; at.set([u, v, 0], k * 3); how.set([Math.max(2.5, wide / CELL), high, foam], k * 3); k += 1; } waits.length = 0; dots.attributes.position.needsUpdate = dots.attributes.how.needsUpdate = true; dots.setDrawRange(0, k); if (k) draws(drops, now); }
      renderer.setRenderTarget(was); renderer.autoClear = autoClear; rings.value = now.texture; lies.value.x = x0 - WIDE / 2; lies.value.y = z0 - WIDE / 2; mesh.position.set(x0, 0, z0);
    },
    dispose() { mesh.removeFromParent(); mesh.geometry.dispose(); look.dispose(); for (const one of [now, next, runs, falls, sheet, dots]) one.dispose(); },
  };
};
