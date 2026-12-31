/*! Open Historia — down from space through glowing air and clouds, while the place below is being made © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Lies over the picture, on a canvas of its own that one can see through, and is drawn beside the page (descentWorker.js): so nothing that is made meanwhile can stop it.
// First the air glows round his ship (land/glow.js) over the flight he comes from; then clouds close round him. From there on they are all there is to see, with his ship in them, for as long as the place below needs. Then they open over it.
// The clouds are walked through a step at a time along every line of sight, as land/clouds.js does, but he is in the middle of them and they have no end.
import { CustomBlending, LinearSRGBColorSpace, Mesh, OneFactor, OneMinusSrcAlphaFactor, OrthographicCamera, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, ShaderMaterial, Vector3, WebGLRenderer, WebGLRenderTarget } from "three";
import { nextTask } from "../../../../runtime/nextTask.js";
import { craftOfDesign } from "../../fly/design.js";
import { foundReady } from "../../fly/found.js";
import { createBehind } from "../../fly/behind.js";
import { craftOf } from "../../fly/scene.js";
import { makeHeaps } from "../../land/clouds.js";
import { createGlow } from "../../land/glow.js";
import { screenReady } from "../../zoom/madeReady.js";
import { CLOSED, CLOSES, GLOWS, OPENS, THROUGH } from "./phases.js";

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
// How the clouds look at each hour: what the sun lights, what lies in their shade, the sky over them, the sea under them, and where the light comes from.
const HOURS = {
  day: { lit: [1.10, 1.075, 1.03], dim: [0.56, 0.67, 0.78], high: [0.30, 0.52, 0.80], deep: [0.10, 0.50, 0.53], sun: [0.42, 0.62, 0.66] },
  dusk: { lit: [1.0, 0.70, 0.47], dim: [0.36, 0.35, 0.49], high: [0.25, 0.29, 0.48], deep: [0.10, 0.27, 0.35], sun: [0.62, 0.20, -0.76] },
  night: { lit: [0.30, 0.42, 0.55], dim: [0.045, 0.085, 0.14], high: [0.015, 0.035, 0.08], deep: [0.03, 0.22, 0.24], sun: [-0.35, 0.60, 0.72], shade: [0.30, -0.25, -0.92] },
};
// How fast he goes through them, in metres a second, and how steeply down.
const FAST = 235, DOWN = -0.30, LENS = 60, SHARP = 0.5;

const CLOUD = `precision highp float;precision highp sampler3D;varying vec2 q;uniform sampler3D heaps;uniform vec3 tip[4],at,toSun,lit,dim,high,deep;uniform float seconds,cover,fill,much,behind;
  float dice(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  // How thick it is there. What isn't in a cloud is less than nothing: the farther from one, the less.
  float thick(vec3 p,float off){vec3 b=p+vec3(p.y*.35,0.,p.y*-.22);float a=textureLod(heaps,b*vec3(.00031,.00047,.00031),0.).r*.60+textureLod(heaps,b.zxy*vec3(.00093,.00110,.00093)+.37,0.).r*.40,n=a-(1.-cover);
    if(n>-.10&&off<2600.){float c=textureLod(heaps,b.yzx*.0036+.2,0.).r,d=off<420.?textureLod(heaps,b.zxy*.0148+.6,0.).r:.5;n-=((1.-c)*.17+(1.-d)*.075)*smoothstep(.30,.0,n);}return n;}
  void main(){vec2 k=q*.5+.5;vec3 w=normalize(mix(mix(tip[2],tip[3],k.x),mix(tip[0],tip[1],k.x),k.y));float same=dot(w,toSun),shine=.80+.55*pow(max(same,0.),5.);
    float t=3.+7.*dice(gl_FragCoord.xy),clear=1.;vec3 c=vec3(0.);
    for(int n=0;n<44;n++){vec3 p=at+w*t;float go=6.+t*.085,v=thick(p,t);if(v>0.){float s1=max(0.,thick(p+toSun*46.,1e4)),s2=max(0.,thick(p+toSun*150.,1e4)),sun=exp(-(s1*7.5+s2*9.5))*1.02+.05,up=clamp(.5+.5*w.y+v*.6,0.,1.);
        vec3 own=lit*sun*shine+dim*(.36+.50*up);own=mix(own,mix(dim*1.25,lit,.34),1.-exp(-t*.00034));float gone=1.-exp(-min(1.,v*7.)*go*.021);c+=clear*gone*own;clear*=1.-gone;if(clear<.015)break;}
      else go=max(go,min(-v*620.,260.));t+=go;if(t>5200.)break;}
    // (Behind them the sky above, and far below the sea.)
    float fall=smoothstep(.10,-.55,w.y);vec3 back=mix(mix(mix(dim*1.3,lit,.42),high,smoothstep(.02,.75,w.y)),mix(mix(dim*1.2,lit,.30),deep,.72),fall)+lit*pow(max(same,0.),26.)*.5;
    float held=(1.-clear)*much;c*=much;c+=back*clear*behind;held=mix(held,1.,behind);
    // (What closes round him: all white near by, lit from where the sun is.)
    vec3 near=mix(dim*1.05,lit,.60+.22*same+.10*w.y);float f=fill*fill*(3.-2.*fill);c=mix(c,near,f);held=mix(held,1.,f);gl_FragColor=vec4(c,held);}`;
// Shreds of it between him and his ship, torn by his flying.
const SHREDS = `precision highp float;precision highp sampler3D;varying vec2 q;uniform sampler3D heaps;uniform vec3 lit,dim;uniform float seconds,wide,shreds;
  void main(){vec2 d=(q-vec2(0.,.10))*vec2(wide,1.);float r=length(d),a=atan(d.y,d.x),deep_=log(max(r,.03));vec3 c=vec3(cos(a),sin(a),0.);float n=textureLod(heaps,vec3(c.xy*.34,deep_*.16-seconds*.52),0.).r,m=textureLod(heaps,vec3(c.yx*.90+.3,deep_*.30-seconds*.95),0.).r,k=smoothstep(.50,.86,n*.62+m*.44)*smoothstep(.10,.95,r)*shreds;gl_FragColor=vec4(mix(dim*1.2,lit,.66)*k*.72,k*.72);}`;
const FLAT = "varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,0.,1.);}", OVER = { transparent: true, depthTest: false, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor };

/** `ship`: { key } of one of his ships, or { design }, his own; `hour`: "day", "dusk" or "night"; `calm`: he asked for less motion; `keeps`: the picture stays there to be read (for tests). */
export const createDescent = ({ canvas, ship: of = { key: "kestrel" }, hour = "day", calm = false, keeps = false }) => {
  const renderer = new WebGLRenderer({ canvas, alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: keeps }); renderer.outputColorSpace = LinearSRGBColorSpace; renderer.setClearColor(0, 0); renderer.autoClear = false;
  const look = HOURS[hour] || HOURS.day, vec = (row) => V(...row), sun = vec(look.sun).normalize(), /* (By night his ship is lit from where the glow of the city comes, and dark towards him.) */ lights = vec(look.shade || look.sun).normalize(), camera = new PerspectiveCamera(LENS, 1, 0.12, 24000), eye = new OrthographicCamera(-1, 1, 1, -1, 0, 1), plate = new PlaneGeometry(2, 2), glow = createGlow(), hot = new Scene(), about = new Scene(), craft = of.design ? craftOfDesign(of.design, {}) : craftOf(of.key), behind = createBehind();
  const all = { heaps: { value: null }, tip: { value: [0, 1, 2, 3].map(() => V()) }, at: { value: V(0, 900, 0) }, toSun: { value: sun }, lit: { value: vec(look.lit) }, dim: { value: vec(look.dim) }, high: { value: vec(look.high) }, deep: { value: vec(look.deep) }, seconds: { value: 0 }, cover: { value: 0.56 }, fill: { value: 0 }, much: { value: 0 }, behind: { value: 0 }, wide: { value: 1 }, shreds: { value: 0 } };
  const cloud = new ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: all, vertexShader: FLAT, fragmentShader: CLOUD }), small = new WebGLRenderTarget(8, 8), laid = new ShaderMaterial({ ...OVER, uniforms: { map: { value: small.texture } }, vertexShader: FLAT, fragmentShader: "varying vec2 q;uniform sampler2D map;void main(){gl_FragColor=texture2D(map,q*.5+.5);}" }), torn = new ShaderMaterial({ ...OVER, uniforms: all, vertexShader: FLAT, fragmentShader: SHREDS });
  const alone = [cloud, laid, torn].map((material) => { const scene = new Scene(), mesh = new Mesh(plate, material); mesh.frustumCulled = false; scene.add(mesh); return scene; }), [clouds, over, shreds] = alone; hot.add(glow.group);
  let gone = false, ship = null, t = 0, seconds = 0, stage = "glows", since = 0, sway = 0, bank = 0, lift = 0, from = 0, told = ""; const way = V(0, DOWN, -1).normalize(), nose = new Quaternion().setFromUnitVectors(V(0, 0, -1), way), lean = new Quaternion(), below = V(0.16, 0.32, 0.40), at = V(), side = V(), size_ = [1, 1, 1];
  const stands = () => {
    const long = ship?.long || 3; at.set(sway * 0.42, lift, 0); side.copy(behind.from(long)); camera.quaternion.copy(nose); camera.position.copy(side).applyQuaternion(nose); camera.rotateX(-0.03); if (!calm) { const shake = 0.010 * glow.much_ + 0.0035 * all.much.value; camera.rotateX(Math.sin(seconds * 37) * shake); camera.rotateY(Math.sin(seconds * 43 + 1) * shake); camera.rotateZ(Math.sin(seconds * 0.7) * 0.02 - bank * 0.12); } camera.updateMatrixWorld(true);
    for (const [n, [x, y]] of [[-1, 1], [1, 1], [-1, -1], [1, -1]].entries()) all.tip.value[n].set(x, y, 0.5).unproject(camera).sub(camera.position).normalize();
    if (!ship) return; ship.group.position.copy(at); ship.group.quaternion.copy(nose).multiply(lean.setFromAxisAngle(V(0, 0, 1), bank)); ship.set({ burn: 0.55, far: 1, aim: null, open: 0, charge: 0, sun: lights, eye: camera.position, earth: V(0, -1, 0), below, seconds, camera });
  };
  const paint = (withShip) => {
    renderer.setRenderTarget(null); renderer.clear(); const { value: thick } = all.much, white = all.fill.value;
    if (thick > 0.001 || white > 0.001 || all.behind.value) { renderer.setRenderTarget(small); renderer.clear(); renderer.render(clouds, eye); renderer.setRenderTarget(null); renderer.render(over, eye); }
    if (withShip) { ship.shade(renderer); renderer.setRenderTarget(null); renderer.clearDepth(); renderer.render(about, camera); if (all.shreds.value > 0.001) renderer.render(shreds, eye); if (white > 0.001) { const { much, behind: b } = all, had = [much.value, b.value]; much.value = b.value = 0; renderer.setRenderTarget(small); renderer.clear(); renderer.render(clouds, eye); renderer.setRenderTarget(null); renderer.render(over, eye); [much.value, b.value] = had; } }
    if (glow.much_ > 0.003) { renderer.clearDepth(); renderer.render(hot, camera); glow.over(renderer); }
  };
  glow.much_ = 0;
  const heat = (much) => { glow.much_ = much; glow.set({ much, seconds, camera, at, way, long: ship?.long || 3, calm }); };
  return {
    camera, all, get stage() { return stage; }, get over() { return stage === "over"; },
    size(w, h, ratio) { size_.splice(0, 3, w, h, ratio); renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); small.setSize(Math.max(8, Math.round(w * ratio * SHARP)), Math.max(8, Math.round(h * ratio * SHARP))); camera.aspect = w / h; camera.updateProjectionMatrix(); all.wide.value = w / h; },
    async ready() {
      const heaps = makeHeaps(); for (;;) { const until = performance.now() + 12; let next; do next = heaps.next(); while (!next.done && performance.now() < until); if (next.done) { all.heaps.value = next.value; break; } await nextTask(); if (gone) return; }
      await foundReady([craft.key]); if (gone) return; ship = craft.make(); about.add(ship.group); stands(); heat(0.5); await Promise.all([ship.shadeReady?.(renderer, () => gone), ...[clouds, over, shreds, about, hot].map((one) => screenReady(renderer, one, one === about || one === hot ? camera : eye, { pictures: true, gone: () => gone })), screenReady(renderer, glow.alone, glow.eye, { gone: () => gone })]); if (gone) return;
      // (Each of it once, so that nothing is made as it is first seen.)
      Object.assign(all.much, { value: 1 }); all.behind.value = 1; all.shreds.value = 1; all.fill.value = 0.5; paint(true); all.much.value = all.behind.value = all.shreds.value = all.fill.value = 0; heat(0); renderer.setRenderTarget(null); renderer.clear();
    },
    /** `held`: { left, right }: he leans his ship to a side. Gives what has just come about: "closed", nothing of what lies under it is seen any more; "white", it is ready to open; "over"; or "". */
    step(dt, held = {}) {
      if (gone || dt <= 0) return ""; seconds += dt; t += dt; const to = (held.right ? 1 : 0) - (held.left ? 1 : 0); sway += (to * 2.2 - sway) * (1 - Math.exp(-dt * 1.1)); bank += (-to * 0.55 + (calm ? 0 : 0.06 * Math.sin(seconds * 0.9)) - bank) * (1 - Math.exp(-dt * 2)); lift = calm ? 0 : 0.10 * Math.sin(seconds * 1.7) + 0.05 * Math.sin(seconds * 2.9); all.seconds.value = seconds; all.at.value.addScaledVector(way, FAST * dt); all.at.value.x += sway * 26 * dt; told = "";
      if (stage === "glows") { all.much.value = smooth(CLOSES, CLOSED - 0.5, t); all.fill.value = smooth(CLOSED - 1.5, CLOSED, t); heat(smooth(0.1, GLOWS, t) * (1 - smooth(CLOSES + 0.4, CLOSED + 0.7, t))); if (t >= CLOSED) { stage = "through"; since = 0; all.behind.value = 1; all.shreds.value = 1; told = "closed"; } }
      else if (stage === "through" || stage === "closes") { since += dt; heat(1 - smooth(CLOSED - 0.5, CLOSED + 0.7, t) > 0.003 ? (1 - smooth(CLOSES + 0.4, CLOSED + 0.7, t)) : 0); /* (Thick and thin by turns, and now and then a hole with the sea far under it.) */ all.cover.value = 0.505 + 0.060 * Math.sin(seconds * 0.83) + 0.03 * Math.sin(seconds * 1.9 + 1); if (stage === "through") all.fill.value = 1 - smooth(0, 1.9, since); else { all.fill.value = Math.max(from, smooth(0, THROUGH, since)); if (since >= THROUGH) { stage = "white"; told = "white"; } } }
      else if (stage === "opens") { since += dt; all.fill.value = 1 - smooth(0, OPENS * 0.62, since); all.much.value = 1 - smooth(OPENS * 0.55, OPENS, since); all.cover.value = 0.54 - 0.20 * smooth(OPENS * 0.1, OPENS, since); if (since >= OPENS) { stage = "over"; told = "over"; } }
      return told;
    },
    draw() { if (gone) return; stands(); paint(Boolean(ship) && ["through", "closes", "white"].includes(stage)); },
    /** What lies below is ready: the clouds close once more. */ ends() { if (stage !== "through") return; stage = "closes"; since = 0; from = all.fill.value; },
    /** And open over it. */ opens() { if (stage !== "white") return; stage = "opens"; since = 0; all.behind.value = 0; },
    dispose() { gone = true; glow.dispose(); ship?.dispose(); all.heaps.value?.dispose(); small.dispose(); plate.dispose(); for (const one of [cloud, laid, torn]) one.dispose(); renderer.dispose(); renderer.forceContextLoss?.(); },
  };
};
