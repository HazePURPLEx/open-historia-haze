/*! Open Historia — the ground of a colony in 3D © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "visible terraforming" (HazePURPLEx, 2026-12-26). The land, the sea, the woods and the city on their plots, drawn by the graphics card from the
// numbers of the colony alone: createGround(canvas, …) and then show({ plots, bars, … }) as often as they change. What stands still is worked out
// once (the land, the shadows); only the water and the clouds' shade move. Fetched only when somebody opens it, and flat.js draws the same place
// where there is no 3D.
import {
  AmbientLight, BufferAttribute, BufferGeometry, Color, CustomToneMapping, DataTexture, DirectionalLight, DoubleSide, DynamicDrawUsage, Group, HalfFloatType, HemisphereLight, IcosahedronGeometry, InstancedBufferAttribute, InstancedMesh, LinearFilter, LinearMipmapLinearFilter,
  Matrix4, Mesh, MeshLambertMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Points, Quaternion, Raycaster, RedFormat, RepeatWrapping, RGFormat, Scene, ShaderChunk, ShaderMaterial, SphereGeometry, Vector2, Vector3, WebGLRenderer, DataUtils,
} from "three";
import { themeOf } from "../../../runtime/space/age/worldThemes.js";
import { cellOf, middleOf, plotNear, PLOTS_MOST } from "../../../runtime/space/age/plots.js";
import { districtGeometry, parkTrees } from "./buildings.js";
import { flagOn } from "./flag.js";
import { DOMED, DUG } from "./kinds.js";
import { treesOnGreen } from "./greenTown.js";
import { isGreen, quartersOf } from "./houses.js";
import { coldOf, domeOf, EDGE, hash, heightOn, landNet, MIDDLE, mix, PAD, seaOf, SIZE, step, tallOf, treeNow, treeSpots } from "./land.js";
import { laidOut } from "./laidOut.js";
import { markShape } from "./marks.js";
import { SHORES } from "./novaLand.js";
import { coldAt, iceAt, iceLeft, LOOKS } from "./near.js";
import { NOISE, REACH, spotRows, WIDE } from "./numbers.js";
import { claysOf, pavingOf } from "../human/tones.js";
import { soilOf } from "./soils.js";
import { bandsPicture, GLASS_PLAN } from "../walk/glass.js";
import { createLevel, fromAbove, seenThere } from "../made/join/fromAbove.js";

const rgb = (hex) => new Color(hex);
// (Bare ground of a strong colour is held back a little, so that from up here it looks as it does to somebody standing on it: walk/groundLook.js. A world with a theme of its own has its colours just as they should be.)
const HAZY = Object.freeze({ saturn: [1, 0.72, 0.56] }); // (Titan: all light there comes through orange haze.)
const calm = (hex) => { const c = rgb(hex), most = Math.max(c.r, c.g, c.b), strong = (most - Math.min(c.r, c.g, c.b)) / Math.max(most, 1e-4), grey = 0.3 * c.r + 0.5 * c.g + 0.2 * c.b; return `#${c.lerp(new Color(grey * 1.08, grey, grey * 0.96), 0.44 * strong).multiplyScalar(1 - 0.16 * strong).getHexString()}`; };
const calmed = (soil) => ({ ...soil, ...Object.fromEntries(["dust", "sand", "rust", "cliff"].map((name) => [name, calm(soil[name])])) });
const BARE = Object.freeze({ air: 0, warmth: 0, water: 0, life: 0 });
const LOOK = Object.freeze({ yaw: -10, tilt: 38, far: 21 }), NEAR = 7, FAR = 54;
// What a slower card is spared, a step at a time: how fine the picture, how many trees.
const STEPS = [{ dpr: 0.75, trees: 2500 }, { dpr: 1, trees: 5000 }, { dpr: 1, trees: 9000 }, { dpr: 1.5, trees: 12000 }, { dpr: 2, trees: 12000 }];
const SLOW_MS = 24, QUICK_MS = 9, HOPELESS_MS = 125;

// The light of the plan's pictures: three.js's own tone curves grey these colours.
ShaderChunk.tonemapping_pars_fragment = ShaderChunk.tonemapping_pars_fragment.replace("vec3 CustomToneMapping( vec3 color ) { return color; }", "vec3 CustomToneMapping( vec3 color ) { vec3 c = max( color, 0. ) * .896 * toneMappingExposure; return clamp( c * ( 2.51 * c + .03 ) / ( c * ( 2.43 * c + .59 ) + .14 ), 0., 1. ); }");

// (The same for every ground, and so worked out once: numbers.js.)
let grainOf = null;
const noisePicture = () => {
  const t = new DataTexture(grainOf, NOISE, NOISE, RGFormat); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
};

// Everything far away takes the colour of the air, and the end of the land is never seen.
const AIR = `uniform vec3 haze;uniform vec2 thick;uniform float shift;
vec3 inAir(vec3 c,float d){float t=d-shift;return mix(c,haze,max(smoothstep(20.,36.,t)*thick.x,smoothstep(30.,52.,t)));}`;
const CLOUD = `uniform sampler2D grain;uniform float time;uniform float overcast;
float shade(vec2 p){return 1.-.42*overcast*smoothstep(.54,.68,texture2D(grain,p*.0175+vec2(time*.0011,time*.0004)).g);}`;
// A material of three's own (light and shadows are its), with `colour` worked out here, the clouds' shade on the sunlight, and the air between.
const material = (shared, { own = {}, vertex = "", place = "", head = "", colour = "", key, ...rest }) => {
  const m = new MeshLambertMaterial(rest);
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, shared, own);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt;varying vec3 vUp;varying float vFar;${vertex}`)
      .replace("#include <project_vertex>", `#include <project_vertex>\n{vec4 q=vec4(transformed,1.);vec3 n=objectNormal;\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;n=mat3(instanceMatrix)*n;\n#endif\nvAt=(modelMatrix*q).xyz;vUp=normalize(mat3(modelMatrix)*n);vFar=length(mvPosition.xyz);}${place}`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt;varying vec3 vUp;varying float vFar;${AIR}${CLOUD}${head}`)
      .replace("#include <color_fragment>", `#include <color_fragment>\nfloat dim=1.;${colour}`)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nreflectedLight.directDiffuse*=shade(vAt.xz);reflectedLight.indirectDiffuse*=dim;")
      .replace("#include <opaque_fragment>", "outgoingLight=inAir(outgoingLight,vFar);\n#include <opaque_fragment>");
  };
  m.customProgramCacheKey = () => `ground-${key}`; return m;
};
const SOIL = `uniform float sea,cold,thaw,wet,life,thin;uniform vec3 dust,sand,rust,cliff,moss,olive,leaf,beach,rime;varying float vHollow,vFrost;`;
const LAND = `{float n1=texture2D(grain,vAt.xz*.1875).r,n2=texture2D(grain,vAt.zx*1.0625+.3).g,n3=texture2D(grain,vAt.xz*.05+.6).r;n1=mix(n1,texture2D(grain,vAt.zx*.071+.1).g,.35);
float h=vAt.y,ny=normalize(vUp).y,near=smoothstep(1.5,-.1,h-sea-(n3-.5)*1.6),temp=cold-(h>.6?(h-.6)*7.:0.),slope=smoothstep(.93,.72,ny);
vec3 c=mix(dust,sand,smoothstep(.25,.75,n1));c=mix(c,rust,smoothstep(.52,.72,n3)*.6);c*=.72+.56*n2;float n4=texture2D(grain,vAt.xz*4.3+.7).r,close=smoothstep(30.,8.,vFar);c*=1.+(n4-.5)*(.30+.45*close);c=mix(c,cliff*(.7+.6*n2),slope*.75);c*=mix(1.,.62,near*smoothstep(.10,.4,wet));
float g=smoothstep(.0,.46,life*1.35+(n1-.5)*.55+(n3-.5)*.5-(1.-near)*.52)*smoothstep(-6.,4.,temp-thaw)*(1.-slope*.75);vec3 k=mix(moss,mix(olive,leaf,clamp(n1*1.2-.1,0.,1.)),smoothstep(.1,.55,g));c=mix(c,k*(.72+.55*n2)*(1.+(n4-.5)*(.2+.5*close)),g);
if(wet>.12)c=mix(c,beach*(.8+.4*n2),smoothstep(.075,.03,h-sea+(n1-.5)*.05));
float snow=smoothstep(-9.,-19.,temp+(n1-.5)*12.+(n3-.5)*8.+6.*smoothstep(.86,.74,ny))*smoothstep(.10,.28,thin)*smoothstep(.06,.22,wet);snow=max(snow,vFrost*smoothstep(9.,-3.,cold)*(.86+.28*n2)*(1.-slope*.35));c=mix(c,rime,min(1.,snow));diffuseColor.rgb=c;dim=1.-.55*vHollow;}`;
// Windows on the walls that have them, a few of them lit.
const WALLS = `if(vLit>0.&&abs(normalize(vUp).y)<.4){vec3 q=abs(vUp);float a=q.x>q.z?vAt.z:vAt.x;vec2 f=vec2(a/.052,(vAt.y-${PAD.toFixed(2)})/.062),i=floor(f);f-=i;float seen=smoothstep(26.,14.,vFar-shift)*.8+.2,r=fract(sin(dot(i,vec2(12.9,78.2))+floor(q.x>q.z?vAt.x*4.:vAt.z*4.)*3.7)*43758.5);if(f.x>.24&&f.x<.78&&f.y>.25&&f.y<.74)diffuseColor.rgb=mix(diffuseColor.rgb,r>.8?vec3(1.,.74,.34):vec3(.025,.047,.069),.78*vLit*seen);}`;

const DOME_V = "varying vec3 vN;varying vec3 vP;varying vec3 vW;void main(){vN=normalize(position);vP=position;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}";
const DOME_F = `uniform vec3 sky,sun,toSun;${AIR}varying vec3 vN;varying vec3 vP;varying vec3 vW;
void main(){vec3 n=normalize(vec3(vN.x,vN.y*1.2,vN.z)),d=normalize(vW-cameraPosition);float f=abs(dot(n,d)),fr=.05+.75*pow(1.-f,2.6),an=atan(vN.z,vN.x)/.5236,el=asin(clamp(vN.y,0.,1.))/.4488;an-=floor(an+.5);el-=floor(el+.5);
float w=max(1.,fwidth(vP.y)*26.),rib=max(smoothstep(.050*w,.02,abs(an)*sqrt(max(0.,1.-vN.y*vN.y))),smoothstep(.045*w,.02,abs(el)))*(gl_FrontFacing?.42:.16),glint=pow(max(0.,dot(n,normalize(toSun-d))),900.)*2.6;
float a=gl_FrontFacing?fr*.62+.06:.03;vec3 c=mix(sky*.75,vec3(.75,.86,.88),.45);float all=a+rib*(1.-a);c=(c*a*(1.-rib)+vec3(.78,.82,.84)*rib)/max(all,.001);
gl_FragColor=vec4(inAir(c+sun*glint/max(all,.05),length(vW-cameraPosition)),clamp(all+glint*.3,0.,1.));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
const SEA_V = "varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}";
const SEA_F = `uniform vec3 sky,sun,toSun,shoal,deep,soil;uniform sampler2D ground;uniform float cold,reach;${AIR}${CLOUD}varying vec3 vW;
void main(){float dep=vW.y-texture2D(ground,vW.xz/(2.*reach)+.5).r;vec3 d=normalize(vW-cameraPosition);float still=length(vW-cameraPosition)-shift;
vec2 p=vW.xz;float a=texture2D(grain,p*vec2(.42,.7)+time*vec2(.011,.006)).r-.5,b=texture2D(grain,p.yx*vec2(.8,.5)-time*vec2(.008,.012)).g-.5,n1=texture2D(grain,p*.1875).r;
float calm=smoothstep(34.,12.,still);vec3 n=normalize(vec3((a+b)*.34*(.35+.65*calm),1.,(a-b)*.34*(.35+.65*calm)));
vec3 c=mix(shoal,deep,smoothstep(.02,.85,dep));c=mix(mix(soil,shoal,.45),c,smoothstep(0.,.16,dep));float ice=smoothstep(-4.,-12.,cold+(n1-.5)*12.),foam=smoothstep(.024,.0,dep+a*.03)*(1.-ice);c=mix(c,vec3(.80,.88,.93),ice);c=mix(c,vec3(.9,.94,.95),foam*.6);
float s=shade(p);vec3 o=c*(sun*toSun.y*s*.9+sky*.30);o+=sun*pow(max(0.,dot(n,normalize(toSun-d))),120.)*s*(1.-ice);o=mix(o,sky*.95,(.03+.5*pow(1.-max(0.,-dot(d,n)),5.))*(1.-ice));
gl_FragColor=vec4(inAir(o,length(vW-cameraPosition)),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
const RING_F = `uniform vec3 paint;uniform float power;varying vec3 vW;void main(){gl_FragColor=vec4(paint,power);
#include <colorspace_fragment>
}`;
// The outline of a free plot, lying on whatever ground is there, and a plus on the one he has picked.
const hexLine = (r0, r1) => { const pos = [], index = []; for (let n = 0; n <= 6; n += 1) for (const r of [r0, r1]) pos.push(Math.cos((n * Math.PI) / 3) * r * SIZE, 0, Math.sin((n * Math.PI) / 3) * r * SIZE); for (let n = 0; n < 6; n += 1) index.push(n * 2, n * 2 + 1, n * 2 + 2, n * 2 + 1, n * 2 + 3, n * 2 + 2); return flat(pos, index); };
const flat = (pos, index) => { const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(Float32Array.from(pos), 3)); g.setIndex(index); return g; };
const plus = () => { const a = 0.03 * SIZE, b = 0.17 * SIZE, bar = (w, d) => [-w, 0, d, w, 0, d, w, 0, -d, -w, 0, -d]; return flat([...bar(b, a), ...bar(a, b)], [0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]); };
const hexFill = () => { const pos = [0, 0, 0], index = []; for (let n = 0; n < 6; n += 1) { pos.push(Math.cos((n * Math.PI) / 3) * 0.94 * SIZE, 0, Math.sin((n * Math.PI) / 3) * 0.94 * SIZE); index.push(0, ((n + 1) % 6) + 1, n + 1); } return flat(pos, index); };

// A tree from above: five crowns that grow into each other, none as large as the next, darker underneath, round as seen from the middle: of so many trees each can only have a hundred sides.
const CROWNS = [[0, 0.3, 0, 0.72], [0.46, -0.08, 0.2, 0.58], [-0.4, 0.02, 0.32, 0.54], [-0.18, -0.16, -0.46, 0.6], [0.3, 0.12, -0.36, 0.48]];
const crown = () => {
  const at = [], out = [], c = [];
  CROWNS.forEach(([x, y, z, r], k) => { const g = new IcosahedronGeometry(r, 0).rotateY(k * 1.3).rotateX(k * 0.7), p = g.attributes.position; for (let n = 0; n < p.count; n += 1) { const v = [p.getX(n), p.getY(n), p.getZ(n)], q = 0.84 + 0.32 * hash(Math.round(v[0] * 40) + k, Math.round(v[1] * 40), Math.round(v[2] * 40)), w = [x + v[0] * q, y + v[1] * q * 0.9, z + v[2] * q], l = Math.hypot(v[0] / r + w[0] * 0.5, v[1] / r + w[1] * 0.5, v[2] / r + w[2] * 0.5) || 1; at.push(...w); out.push((v[0] / r + w[0] * 0.5) / l, (v[1] / r + w[1] * 0.5) / l, (v[2] / r + w[2] * 0.5) / l); const light = (0.5 + 0.5 * step(-0.6, 0.75, w[1])) * (0.92 + 0.16 * hash(k, 5)); c.push(light, light, light); } g.dispose(); });
  return new BufferGeometry().setAttribute("position", new BufferAttribute(Float32Array.from(at), 3)).setAttribute("normal", new BufferAttribute(Float32Array.from(out), 3)).setAttribute("color", new BufferAttribute(Float32Array.from(c), 3));
};

/** `place`: whose soil it is (soils.js), with `home` as it is as the home of some people; `seed`: which piece of it; `near`: what lies beside it (near.js); `rings`: how many rings of plots it is levelled for (land.js ringsOf); `shore`: one of the three of Nova Prime (novaLand.js), with nothing to build; `still()`: Reduce motion; `onPick(at)`: a plot pressed, free or built on; `onPace({ fps, … })`: once a second, and with fps 0 when nothing moves and so nothing is drawn; `onSlow()`: this computer can't; `made`: { place, bars, lng, lat } where its world is made from a description (made/join/which.js), and null elsewhere; `wanted()`: no once he has gone on,
    and then it gives null.
    Rejects where the browser has no WebGL 2. */
export const createGround = async (canvas, { place = "mars", seed = 0, near = "", still = () => false, onPick, onPace, onSlow, fine = true, shore = "", rings = 2, home = "", made = null, wanted = () => true } = {}) => {
  const there = made && (await seenThere(made)); if (!wanted()) return null; const net = await laidOut({ ...(there ? { made: there } : {}), many: fine ? 512 : 320, place, seed, near, shore, rings, noise: !grainOf }, wanted); if (!net || !wanted()) return null; if (net.noise) grainOf = net.noise;
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); renderer.toneMapping = CustomToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.type = PCFShadowMap; renderer.info.autoReset = false;
  let gone = false, resting = false, drawn = false; const breathe = () => new Promise((done) => { setTimeout(done); });
  await breathe();
  const spots = spotRows(net.spots), soil = themeOf(place) || HAZY[place] ? soilOf(place, home) : calmed(soilOf(place, home)), clays = claysOf(soil), paving = pavingOf(soil), scene = new Scene(), camera = new PerspectiveCamera(24, 1, 1, 160), sun = new DirectionalLight(0xffffff, Math.PI), dome = new HemisphereLight(0xffffff, 0xffffff, Math.PI), fill = new AmbientLight(0xffffff, Math.PI);
  const toSun = new Vector3(Math.cos((143 * Math.PI) / 180) * Math.cos((37 * Math.PI) / 180), Math.sin((37 * Math.PI) / 180), Math.sin((143 * Math.PI) / 180) * Math.cos((37 * Math.PI) / 180));
  sun.position.copy(toSun).multiplyScalar(40); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 13, bottom: -13, near: 10, far: 70 }); sun.shadow.mapSize.set(fine ? 4096 : 2048, fine ? 4096 : 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.018; sun.shadow.intensity = 0.94;
  scene.add(sun, sun.target, dome, fill);

  // How high the ground is, as a picture for the sea to read its depth from.
  const deepness = new DataTexture(Uint16Array.from(net.deep, DataUtils.toHalfFloat), WIDE, WIDE, RedFormat, HalfFloatType); deepness.magFilter = deepness.minFilter = LinearFilter; deepness.needsUpdate = true;
  const u = {
    haze: { value: new Color() }, thick: { value: new Vector2(0.3, 0) }, shift: { value: 0 }, grain: { value: noisePicture() }, time: { value: 0 }, overcast: { value: 0 }, sky: { value: new Color() }, sun: { value: new Color() }, toSun: { value: toSun },
    sea: { value: -9 }, cold: { value: -40 }, /** How much warmer that is than it really is: moss goes by the real cold. */ thaw: { value: 0 }, wet: { value: 0 }, life: { value: 0 }, thin: { value: 0 }, ground: { value: deepness }, reach: { value: REACH },
    ...Object.fromEntries(Object.entries(soil).filter(([, hex]) => typeof hex === "string").map(([key, hex]) => [key, { value: rgb(hex) }])), soil: { value: rgb(soil.sand) },
  };

  if (there?.tint) for (const one of [u.shoal, u.deep]) one.value.multiply(new Color(...there.tint)); // (Its sea has the colour it has when he stands by it.)

  // --- The land
  const side = net.many + 1, own = net.height, { pos } = net;
  await breathe();
  const landShape = new BufferGeometry(); landShape.setAttribute("position", new BufferAttribute(pos, 3).setUsage(DynamicDrawUsage)); landShape.setAttribute("normal", new BufferAttribute(net.normal, 3)); landShape.setAttribute("hollow", new BufferAttribute(net.hollow, 1)); landShape.setAttribute("frost", new BufferAttribute(net.frost, 1)); landShape.setIndex(new BufferAttribute(net.index, 1));
  const its = net.made || null, level = its && createLevel(net, landShape); if (its) landShape.setAttribute("dye", new BufferAttribute(its.dye, 4, true));
  let bands = null; if (themeOf(place)?.glass) await new Promise((done) => { bands = bandsPicture(done); }); // (A world of glass has it as its land.)
  const land = new Mesh(landShape, material(u, { key: its ? `land-made${there.say.whole ? "-whole" : ""}` : bands ? "land-glass" : "land", vertex: `attribute float hollow,frost;varying float vHollow,vFrost;${its ? "attribute vec4 dye;varying vec3 vDye;" : ""}`, place: `vHollow=hollow;vFrost=frost;${its ? "vDye=dye.rgb;" : ""}`, head: bands ? SOIL + GLASS_PLAN.head : its ? `${SOIL}varying vec3 vDye;uniform vec3 hueThere,toneThere;` : SOIL, colour: its ? fromAbove(there.say.whole) : bands ? LAND.replace("c*=mix(1.,.62,near*", `${GLASS_PLAN.colour}c*=mix(1.,.62,near*`) : LAND, own: its ? { hueThere: { value: new Vector3(...its.hue) }, toneThere: { value: new Vector3(...its.tone) } } : bands ? { bands: { value: bands } } : {} })); land.castShadow = land.receiveShadow = true; scene.add(land);
  await breathe();

  // --- The sea
  const water = new Mesh(new PlaneGeometry(2 * EDGE, 2 * EDGE).rotateX(-Math.PI / 2), new ShaderMaterial({ uniforms: u, vertexShader: SEA_V, fragmentShader: SEA_F })); water.visible = false; scene.add(water);
  // Where there is no air the sky is black by day too, and the stars stand in it. They go as air comes.
  const lights = [], STARS = 9000; for (let n = 0; n < STARS; n += 1) { const y = hash(n, 3) * 0.8 - 0.2, a = hash(n, 7) * Math.PI * 2, r = Math.sqrt(1 - y * y); lights.push(Math.cos(a) * r * 140, y * 140, Math.sin(a) * r * 140); }
  const stars = new Points(new BufferGeometry().setAttribute("position", new BufferAttribute(new Float32Array(lights), 3)).setAttribute("big", new BufferAttribute(Float32Array.from({ length: STARS }, (_, n) => hash(n, 1) ** 5), 1)), new ShaderMaterial({ uniforms: { how: { value: 0 }, dpr: { value: 1 } }, transparent: true, depthWrite: false, vertexShader: "attribute float big;varying float vBig;uniform float dpr;void main(){vBig=big;gl_PointSize=(1.3+big*1.5)*dpr;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform float how;varying float vBig;void main(){gl_FragColor=vec4(.92,.94,1.,how*(.28+.72*vBig));}" })); stars.frustumCulled = false; stars.visible = false; scene.add(stars);

  // --- Trees: one crown drawn thousands of times
  const TREES = 12000 + 61 * 46, woods = new InstancedMesh(crown(), material(u, { key: "tree", vertexColors: true, colour: "diffuseColor.rgb*=.75+.5*texture2D(grain,vAt.xz*1.9).g;" }), TREES); woods.castShadow = woods.receiveShadow = true; woods.count = 0; woods.frustumCulled = false; woods.instanceColor = new InstancedBufferAttribute(new Float32Array(TREES * 3), 3); scene.add(woods);

  // --- Stones lying about, until the grass is over most of them
  const STONES = 1500, stones = new InstancedMesh(new IcosahedronGeometry(1, 0), material(u, { key: "stone", colour: "diffuseColor.rgb*=.7+.6*texture2D(grain,vAt.xz*1.3).g;" }), STONES); stones.material.color.copy(rgb(soil.cliff)).lerp(rgb(soil.dust), 0.45); stones.castShadow = stones.receiveShadow = true; stones.frustumCulled = false; scene.add(stones);
  const rocks = Array.from({ length: STONES }, (_, n) => { const x = (hash(n, 1, 31) - 0.5) * 25, y = (hash(n, 2, 31) - 0.5) * 22, r = 0.022 + 0.085 * hash(n, 3, 31) ** 5; return { x, y, r, ground: heightOn(net, x, y), turn: hash(n, 4, 31) * 6.3, luck: hash(n, 5, 31), wide: 0.7 + 0.6 * hash(n, 6, 31), ice: iceAt(near, x, -y, seed) }; });

  // --- What he left there, in another life (novaLand.js)
  if (SHORES[shore]) { const [x, z] = SHORES[shore].mark, mark = new Mesh(markShape(shore), material(u, { key: "mark", vertexColors: true, colour: "diffuseColor.rgb*=.8+.4*texture2D(grain,vAt.xz*2.3+vAt.y).g;" })); mark.position.set(x, heightOn(net, x, z) - 0.03, z); mark.castShadow = mark.receiveShadow = true; scene.add(mark); }

  // --- The city
  const city = new Group(), walls = material(u, { key: "walls", vertexColors: true, vertex: "attribute float lit;varying float vLit;", place: "vLit=lit;", head: "varying float vLit;", colour: `diffuseColor.rgb*=.86+.28*texture2D(grain,vAt.xz*.9).g;${WALLS}`, side: DoubleSide }), built = new Map(); scene.add(city);
  walls.shadowSide = DoubleSide;
  const glass = new InstancedMesh(new SphereGeometry(1, 36, 12, 0, Math.PI * 2, 0, Math.PI / 2), new ShaderMaterial({ uniforms: u, vertexShader: DOME_V, fragmentShader: DOME_F, transparent: true, depthWrite: false, side: DoubleSide }), PLOTS_MOST); glass.count = 0; glass.frustumCulled = false; glass.renderOrder = 3; scene.add(glass);
  const gold = (power, extra = {}) => new ShaderMaterial({ uniforms: { paint: { value: rgb("#ffd98a") }, power: { value: power } }, vertexShader: SEA_V, fragmentShader: RING_F, transparent: true, depthWrite: false, side: DoubleSide, ...extra });
  const free = new Group(), edge = hexLine(0.97, 0.925), line = gold(0.5, { depthTest: false }), chosen = new Group(); chosen.add(new Mesh(hexFill(), gold(0.16, { depthTest: false })), new Mesh(hexLine(0.99, 0.92), gold(1, { depthTest: false })), new Mesh(plus(), gold(1, { depthTest: false }))); chosen.visible = false; chosen.traverse((one) => { one.renderOrder = 5; }); scene.add(free, chosen);
  const spotOf = (at) => { const mid = middleOf(at, SIZE); return { x: mid.x + MIDDLE.x, z: mid.y + MIDDLE.y }; };

  let shown = { plots: [], bars: BARE, free: [], pick: -1, towers: false }, bars = { ...BARE }, stepNow = fine ? 3 : 1, W = 0, H = 0, changed = true, raf = 0, last = 0, spent = [], frames = 0, second = 0, moving = null, rising = [], calls = { tris: 0, draws: 0 };
  const matrix = new Matrix4(), turn = new Quaternion(), where = new Vector3(), big = new Vector3(), UP = new Vector3(0, 1, 0), leafy = new Color(), ours = themeOf(place)?.grows && [soil.leaf, soil.olive, soil.moss], /** (What grows on a world with a theme is in its colours.) */ LEAF = (ours || ["#3d6330", "#5c7f3c", "#2b4f30"]).map(rgb);

  const plant = () => {
    const sea = seaOf(bars), most = STEPS[stepNow].trees, taken = new Set(shown.plots.map((one) => one.at)); let n = 0;
    const put = (x, y, z, r, high, kind, mixed) => { matrix.compose(where.set(x, y, z), turn.setFromAxisAngle(UP, mixed * 6.3), big.set(r, high, r)); woods.setMatrixAt(n, matrix); if (kind > 0.35) leafy.copy(LEAF[0]).lerp(LEAF[1], mixed); else leafy.copy(LEAF[2]); woods.setColorAt(n, leafy); n += 1; };
    for (const { at, up, green } of built.values()) if (green && up) { const mid = spotOf(at); for (const { x, z, r } of treesOnGreen(at)) { if (n >= most) break; put(mid.x + (x / 70) * SIZE, PAD + (r / 70) * SIZE * 1.2, mid.z + (z / 70) * SIZE, (r / 70) * SIZE * 0.95, (r / 70) * SIZE * 1.2, hash(at, Math.round(x), 4), hash(at, Math.round(z), 5)); } }
    if (bars.life > 0.02) for (const spot of spots) { if (n >= most) break; const grown = treeNow(spot, bars.life, sea); if (!grown || taken.has(plotNear(spot.x - MIDDLE.x, spot.y - MIDDLE.y, SIZE))) continue; const r = spot.r * grown, high = r * (0.72 + 0.6 * spot.tall); put(spot.x, spot.ground + high * 0.7, spot.y, r, high, spot.kind, spot.tall); }
    for (const one of shown.plots) if (one.what === "park" && built.get(one.at)?.up) { const mid = spotOf(one.at); for (const [x, z, r] of parkTrees(one.at)) put(mid.x + x * SIZE, PAD + r * SIZE * 0.8, mid.z + z * SIZE, r * SIZE, r * SIZE * 1.1, hash(one.at, Math.round(x * 90), 4), hash(one.at, Math.round(z * 90), 5)); }
    woods.count = n; woods.instanceMatrix.needsUpdate = true; woods.instanceColor.needsUpdate = true;
  };
  const strew = () => { const sea = seaOf(bars), left = iceLeft(coldAt(place, bars)), taken = new Set(shown.plots.map((one) => one.at)); let n = 0; for (const one of bands ? [] : rocks) { if (level) one.ground = heightOn(net, one.x, one.y); if (one.ground < sea - 0.05 || one.ice * left > 0.4 || one.luck < bars.life * 0.7 || taken.has(plotNear(one.x - MIDDLE.x, one.y - MIDDLE.y, SIZE))) continue; matrix.compose(where.set(one.x, one.ground + one.r * 0.15, one.y), turn.setFromAxisAngle(UP, one.turn), big.set(one.r * one.wide, one.r * 0.75, one.r)); stones.setMatrixAt(n, matrix); n += 1; } stones.count = n; stones.instanceMatrix.needsUpdate = true; };
  const glaze = () => {
    const left = domeOf(bars); let n = 0; if (left > 0.01) for (const one of shown.plots) { const it = built.get(one.at); if (!DOMED.includes(one.what) || !it) continue; const mid = spotOf(one.at), k = left * it.size; if (k < 0.02) continue; matrix.compose(where.set(mid.x, PAD - 0.01, mid.z), turn.identity(), big.set(SIZE * 0.8, SIZE * 0.66 * k, SIZE * 0.8)); glass.setMatrixAt(n, matrix); n += 1; }
    glass.count = n; glass.instanceMatrix.needsUpdate = true;
  };
  // The land makes way under a pit and under a pool.
  const dig = () => {
    level?.(shown.plots); const open = new Set(shown.plots.filter((one) => DUG.includes(one.what)).map((one) => one.at)); let any = false;
    for (let j = 0; j < side; j += 1) { const z = net.line[j]; if (Math.abs(z) > 7) continue; for (let i = 0; i < side; i += 1) { const x = net.line[i]; if (Math.abs(x) > 7) continue; const n = j * side + i, at = plotNear(x - MIDDLE.x, z - MIDDLE.y, SIZE); let to = own[n]; if (open.has(at)) { const mid = spotOf(at); if (Math.hypot(x - mid.x, z - mid.z) < SIZE * 0.8) to = -0.5; } if (pos[n * 3 + 1] !== to) { pos[n * 3 + 1] = to; any = true; } } }
    if (any) landShape.attributes.position.needsUpdate = true;
  };
  const build = (fresh) => {
    const want = new Map(shown.plots.filter((one) => cellOf(one.at)).map((one) => [one.at, one])), tall = Math.round(tallOf(bars) * 20) / 20, quarters = quartersOf(shown.plots, { towers: shown.towers, tall, life: bars.life }), windy = isGreen(tall, bars.life), keyOf = (one) => `${one.what}:${one.what === "homes" ? JSON.stringify([tall, quarters.get(one.at)]) : one.what === "power" ? `${windy}${shown.towers}` : ""}`;
    for (const [at, it] of built) { const one = want.get(at), key = one && keyOf(one); if (key === it.key) { want.delete(at); continue; } it.mesh.geometry.dispose(); city.remove(it.mesh); built.delete(at); if (one) one.known = it.what === one.what; }
    for (const [at, one] of want) {
      const mesh = new Mesh(districtGeometry(one.what, at, { tall, clays, paving, windy, grown: Boolean(shown.towers), ...quarters.get(at) }), walls), mid = spotOf(at); mesh.position.set(mid.x, PAD, mid.z); mesh.castShadow = mesh.receiveShadow = true; city.add(mesh);
      const it = { mesh, at, green: Boolean(quarters.get(at)?.green), what: one.what, key: keyOf(one), size: 1, up: true }; built.set(at, it); if (!fresh && !one.known && !still()) { it.size = 0.02; mesh.scale.y = 0.02; rising.push(it); } delete one.known;
    }
  };
  // Whose a base is, where it is a country's: its flag beside the houses.
  let flown = [], flownAs = "";
  const fly = () => {
    const as = JSON.stringify(shown.flags || []); if (as === flownAs) return; flownAs = as; for (const one of flown) { scene.remove(one.all); one.drop(); }
    flown = (shown.flags || []).map((flag) => { const one = flagOn(flag, () => { changed = true; }), { x, z } = spotOf(flag.at); one.all.position.set(x, heightOn(net, x, z) - 0.02, z); one.all.rotation.y = -0.35; scene.add(one.all); return one; });
  };
  const mark = () => {
    for (const one of [...free.children]) free.remove(one); const taken = new Set(shown.plots.map((one) => one.at)), high = (x, z) => Math.max(PAD, seaOf(bars) + 0.02, heightOn(net, x, z) + 0.03);
    for (const at of shown.free || []) { if (taken.has(at) || !cellOf(at) || at === shown.pick) continue; const m = new Mesh(edge, line), mid = spotOf(at); m.position.set(mid.x, high(mid.x, mid.z), mid.z); m.renderOrder = 4; free.add(m); }
    const at = shown.pick; chosen.visible = Boolean(cellOf(at)); if (chosen.visible) { const mid = spotOf(at), on = taken.has(at); chosen.position.set(mid.x, high(mid.x, mid.z) + 0.01, mid.z); chosen.children[2].visible = chosen.children[0].visible = !on; }
  };
  // (Thin air is full of its dust, so the sky is the colour of the ground: Mars is orange, and a tan world tan.)
  const DUSK = [1, 3, 5].map((from) => parseInt(soil.dust.slice(from, from + 2), 16) / 255);
  const paint = () => {
    const airy = step(0.12, 0.62, bars.air); stars.material.uniforms.how.value = soil.airless ? 1 - airy : 0; stars.visible = Boolean(soil.airless) && airy < 1; u.sky.value.setRGB(mix(DUSK[0] * 1.28, 0.34, airy), mix(DUSK[1] * 1.6, 0.56, airy), mix(DUSK[2] * 1.76, 1, airy)); if (soil.airless) u.sky.value.lerp(new Color(0.5, 0.52, 0.56), 1 - airy);
    u.haze.value.setRGB(mix(DUSK[0] * 0.92, 0.44, airy), mix(DUSK[1] * 1.07, 0.62, airy), mix(DUSK[2] * 1.15, 0.86, airy)); if (soil.airless) u.haze.value.lerp(new Color(0.0022, 0.0025, 0.0035), 1 - airy); u.sun.value.setRGB(mix(1.45, 1.75, airy), mix(1.12, 1.56, airy), mix(0.86, 1.26, airy)); if (soil.airless) u.sun.value.lerp(new Color(1.7, 1.66, 1.58), 1 - airy);
    if (HAZY[place]) { const [, g, b] = HAZY[place]; for (const it of [u.sky, u.haze, u.sun]) it.value.multiply(new Color(1, mix(1, g, airy), mix(1, b, airy))); }
    // (A world with a theme of its own has that sky here too: its light, its shadows and its haze are in its colours, as bright as any.)
    const air = themeOf(place, bars)?.sky; if (air) for (const [to, from] of [[u.sky.value, air.high], [u.haze.value, air.low]]) { const own = new Color(...[1, 3, 5].map((at) => parseInt(from.slice(at, at + 2), 16) / 255)), light = (c) => c.r * 0.3 + c.g * 0.59 + c.b * 0.11; to.lerp(own.multiplyScalar(light(to) / Math.max(0.05, light(own))), 0.8 * bars.air); }
    u.thick.value.x = mix(0.3, 0.42, bars.air); u.sea.value = seaOf(bars); u.cold.value = coldAt(place, bars); u.thaw.value = u.cold.value - coldOf(bars); u.wet.value = bars.water; u.life.value = bars.life; u.thin.value = bars.air; u.overcast.value = step(0.25, 0.7, bars.air) * step(0.1, 0.5, bars.water);
    sun.color.copy(u.sun.value); dome.color.copy(u.sky.value).multiplyScalar(0.34); dome.groundColor.copy(u.sky.value).multiplyScalar(0.034); fill.color.setRGB(0.06, 0.045, 0.035); scene.background = u.haze.value; water.visible = u.sea.value > -4; water.position.y = u.sea.value;
  };
  const draw = (fresh = false) => { paint(); build(fresh); dig(); plant(); strew(); glaze(); mark(); fly(); renderer.shadowMap.needsUpdate = true; changed = true; };

  // --- Looking round
  const START = { ...LOOK, x: 0.25, z: -0.42, side: 0, ...LOOKS[near], ...SHORES[shore]?.look }, view = { ...START }, aim = { ...view };
  const eye = () => {
    const yaw = (view.yaw * Math.PI) / 180, tilt = (view.tilt * Math.PI) / 180; camera.position.set(view.x - Math.sin(yaw) * Math.cos(tilt) * view.far, 0.1 + Math.sin(tilt) * view.far, view.z + Math.cos(yaw) * Math.cos(tilt) * view.far); const floor = heightOn(net, camera.position.x, camera.position.z) + 0.8; if (camera.position.y < floor) camera.position.y = floor; camera.lookAt(view.x, 0.1, view.z); stars.position.copy(camera.position); u.shift.value = view.far - LOOK.far;
    // (The picture is as wide as the plan's however broad the window: only a tall one shows more above and below.)
    const wide = 2 * Math.atan(1 / 2.72); camera.aspect = W / Math.max(1, H); camera.fov = (2 * Math.atan(Math.max(Math.tan(wide / 2) / camera.aspect, 0.2)) * 180) / Math.PI; camera.near = Math.max(0.3, view.far * 0.08);
    // (`side`: how far to the right its middle is, in points of the window, where something lies over its left.)
    if (Math.abs(view.side) > 0.5) camera.setViewOffset(W, H, -view.side, 0, W, H); else if (camera.view?.enabled) camera.clearViewOffset();
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  };
  const within = () => { aim.tilt = Math.min(82, Math.max(7, aim.tilt)); aim.far = Math.min(FAR, Math.max(NEAR, aim.far)); const off = Math.hypot(aim.x, aim.z); if (off > 6) { aim.x *= 6 / off; aim.z *= 6 / off; } changed = true; };
  const look = (to = {}) => { Object.assign(aim, to); within(); if (still()) Object.assign(view, aim); };
  const ray = new Raycaster(), point = new Vector2();
  const pressed = (at) => at >= 0 && (built.has(at) ? !shown.plots.find((one) => one.at === at)?.theirs : (shown.free || []).includes(at));
  const plotAt = (right, below) => { point.set(right * 2 - 1, 1 - below * 2); ray.setFromCamera(point, camera); const d = ray.ray.direction, o = ray.ray.origin; if (d.y > -0.01) return -1; const t = (PAD - o.y) / d.y; return plotNear(o.x + d.x * t - MIDDLE.x, o.z + d.z * t - MIDDLE.y, SIZE); };
  const plotUnder = (event) => { const box = canvas.getBoundingClientRect(); return plotAt((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height); };
  const down = (event) => { canvas.setPointerCapture?.(event.pointerId); moving = { x: event.clientX, y: event.clientY, far: 0, slide: event.button === 2 || event.button === 1 || event.shiftKey }; };
  const move = (event) => {
    if (!moving) { const at = plotUnder(event); canvas.style.cursor = pressed(at) ? "pointer" : "grab"; return; }
    const dx = event.clientX - moving.x, dy = event.clientY - moving.y; moving.x = event.clientX; moving.y = event.clientY; moving.far += Math.abs(dx) + Math.abs(dy); if (moving.far < 5) return; canvas.style.cursor = "grabbing";
    if (moving.slide) { const k = (aim.far * 0.73) / Math.max(1, W), yaw = (aim.yaw * Math.PI) / 180, a = -dx * k, b = (-dy * k) / Math.sin((aim.tilt * Math.PI) / 180); aim.x += a * Math.cos(yaw) - b * Math.sin(yaw); aim.z += a * Math.sin(yaw) + b * Math.cos(yaw); } else { aim.yaw -= dx * 0.22; aim.tilt += dy * 0.16; }
    within(); Object.assign(view, aim);
  };
  const lift = (event) => { const was = moving; moving = null; if (was && was.far < 5 && !was.slide) { const at = plotUnder(event); if (pressed(at)) onPick?.(at); } };
  const drop = () => { moving = null; }, wheel = (event) => { event.preventDefault(); look({ far: aim.far * Math.exp(Math.sign(event.deltaY) * Math.min(0.25, Math.abs(event.deltaY) * 0.0016)) }); }, menu = (event) => event.preventDefault();
  const KEYS = { ArrowLeft: { yaw: -8 }, ArrowRight: { yaw: 8 }, ArrowUp: { tilt: 5 }, ArrowDown: { tilt: -5 }, "+": { far: -2 }, "=": { far: -2 }, "-": { far: 2 } };
  const press = (event) => { const by = KEYS[event.key]; if (!by) return; event.preventDefault(); look(Object.fromEntries(Object.entries(by).map(([key, v]) => [key, aim[key] + v]))); };
  const lost = (event) => { event.preventDefault(); cancelAnimationFrame(raf); };
  canvas.tabIndex = 0; const heard = [["pointerdown", down], ["pointermove", move], ["pointerup", lift], ["pointercancel", drop], ["contextmenu", menu], ["keydown", press], ["webglcontextlost", lost]]; for (const [name, f] of heard) canvas.addEventListener(name, f); canvas.addEventListener("wheel", wheel, { passive: false });

  // --- Drawing
  const fit = () => { if (!W || !H) return; renderer.setPixelRatio(Math.min(STEPS[stepNow].dpr, globalThis.devicePixelRatio || 1)); renderer.setSize(W, H, false); stars.material.uniforms.dpr.value = renderer.getPixelRatio(); changed = true; };
  const render = () => { eye(); renderer.info.reset(); renderer.render(scene, camera); calls = { tris: renderer.info.render.triangles, draws: renderer.info.render.calls }; };
  // Slower than it should be for a second or two: one step less. Quick for a good while: one more, once. Too slow with the least of everything (a
  // computer with no graphics card to speak of): onSlow, and the page shows it from above.
  let calm = 0, sum = 0;
  const pace = (ms) => {
    spent.push(ms); sum += ms; if (spent.length < 60 && (sum < 2500 || spent.length < 3)) return; spent.sort((a, b) => a - b); const mid = spent[spent.length >> 1]; spent = []; sum = 0; const was = stepNow;
    if (mid > SLOW_MS) { if (stepNow > 0) { stepNow = Math.max(0, stepNow - (mid > 100 ? 4 : 1)); calm = -1e9; } else if (mid > HOPELESS_MS) onSlow?.(); } else if (mid < QUICK_MS && (calm += 1) > 4 && stepNow < STEPS.length - 1) { stepNow += 1; calm = 0; }
    if (stepNow !== was) { fit(); plant(); renderer.shadowMap.needsUpdate = true; }
  };
  const told = () => ({ ...calls, trees: woods.count, dpr: renderer.getPixelRatio(), step: stepNow });
  const lively = () => water.visible || u.overcast.value > 0;
  const tick = (now) => {
    if (gone || (resting && drawn)) { raf = 0; return; } raf = requestAnimationFrame(tick); if (document.hidden || !W) { last = 0; return; } const ms = last ? now - last : 16; last = now;
    let turned = false; for (const key of ["yaw", "tilt", "far", "x", "z", "side"]) { const off = aim[key] - view[key]; if (Math.abs(off) > 1e-3) { view[key] += off * Math.min(1, ms * 0.012); turned = true; } else view[key] = aim[key]; }
    if (rising.length) { for (const it of rising) { it.size = Math.min(1, it.size + ms / 700); it.mesh.scale.y = Math.max(0.02, step(0, 1, it.size)); } rising = rising.filter((it) => it.size < 1); glaze(); renderer.shadowMap.needsUpdate = true; changed = true; }
    const go = lively() && !still(); if (go) u.time.value += Math.min(50, ms) / 1000; if (!(changed || turned || go)) { last = 0; if (second) { second = frames = 0; onPace?.({ ...told(), fps: 0 }); } return; } if (!second) second = now; changed = false; render(); drawn = true; if (ms < 4000) pace(ms);
    frames += 1; if (now - second > 1000) { onPace?.({ ...told(), fps: Math.round((frames * 1000) / (now - second)) }); frames = 0; second = now; }
  };
  let first = true;
  // (The card's own programs are made ready beside the page, so that the first picture doesn't wait for them.)
  paint(); await breathe(); await renderer.compileAsync(scene, camera).catch(() => {});
  return {
    /** `plots`: [{ at, what }], `bars`: { air, warmth, water, life }, `free`: plots he may build on, `pick`: the one he has pressed or -1, `towers`: a city, `flags`: [{ at, colour, src }] of the countries that have a base there (their plots have `theirs`, and cannot be pressed). Anything left out stays as it is. */
    show(next) { shown = { ...shown, ...next }; if (next.bars) bars = { ...BARE, ...next.bars }; draw(first); first = false; if (!raf) raf = requestAnimationFrame(tick); },
    /** Where a point `up` over a plot is on the canvas, { x, y }; with -1 one over the far side of the whole town. */
    where(at, up = at < 0 ? 0.3 : 0.4) {
      const rings = Math.max(1, ...shown.plots.filter((one) => !one.theirs).map((one) => cellOf(one.at)?.ring || 0)), yaw = (view.yaw * Math.PI) / 180, back = rings * SIZE * 1.73 + SIZE, mid = at < 0 ? { x: MIDDLE.x + Math.sin(yaw) * back, z: MIDDLE.y - Math.cos(yaw) * back } : spotOf(at);
      where.set(mid.x, PAD + up, mid.z).project(camera); return { x: (where.x + 1) * W / 2, y: (1 - where.y) * H / 2 };
    },
    /** The plot at `x`, `y` of the canvas that he can press, or -1; and a press on it, for a map that lies under his hand itself (zoom/zoomView.js). */
    plot(x, y) { const at = plotAt(x / W, y / H); return pressed(at) ? at : -1; }, press: (at) => onPick?.(at),
    resize(w, h) { W = Math.round(w); H = Math.round(h); fit(); if (!first) render(); }, look, get view() { return { ...view }; },
    /** Turned by his hand, by so many points of the window: it goes with the hand, not after it. */
    turn(dx, dy) { aim.yaw -= dx * 0.22; aim.tilt += dy * 0.16; within(); view.yaw = aim.yaw; view.tilt = aim.tilt; }, home: () => look({ ...START }),
    /** What a window there looks out on: a picture `w` by `h`, `wide` degrees across, from `high` over the ground at `x`, `z`, turned `yaw` and `tilt` degrees down. Gives the canvas it is on, whole till the next picture. */
    through({ w, h, wide = 110, x = 0, z = 0, high = 0.5, yaw = 0, tilt = 0 }) {
      this.snap(); renderer.setPixelRatio(1); renderer.setSize(w, h, false); stars.material.uniforms.dpr.value = 1; u.shift.value = 0;
      const own_ = new PerspectiveCamera((2 * Math.atan((Math.tan((wide * Math.PI) / 360) * h) / w) * 180) / Math.PI, w / h, 0.03, 160), a = (yaw * Math.PI) / 180, down_ = (tilt * Math.PI) / 180;
      own_.position.set(x, Math.max(PAD, heightOn(net, x, z)) + high, z); own_.lookAt(x + Math.sin(a), own_.position.y - Math.tan(down_), z - Math.cos(a)); own_.updateMatrixWorld(); stars.position.copy(own_.position); renderer.render(scene, own_); return canvas;
    },
    /** Nobody sees it (`on`): once there is a picture of it no more are drawn, until it is wanted again. */
    rest(on) { if (on === resting) return; resting = on; if (on) return; changed = true; last = 0; if (!raf && !first) raf = requestAnimationFrame(tick); },
    // For a test and for a picture: one frame, as it stands.
    snap(at = 0) { u.time.value = at; Object.assign(view, aim); for (const it of rising) { it.size = 1; it.mesh.scale.y = 1; } rising = []; glaze(); renderer.shadowMap.needsUpdate = true; render(); return calls; },
    step(n) { stepNow = Math.max(0, Math.min(STEPS.length - 1, n)); fit(); plant(); renderer.shadowMap.needsUpdate = true; },
    destroy() { gone = true; for (const one of flown) one.drop(); cancelAnimationFrame(raf); for (const [name, f] of heard) canvas.removeEventListener(name, f); canvas.removeEventListener("wheel", wheel); scene.traverse((one) => { one.geometry?.dispose(); for (const m of [one.material].flat()) m?.dispose?.(); }); deepness.dispose(); bands?.dispose(); u.grain.value.dispose(); sun.shadow.map?.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
};
