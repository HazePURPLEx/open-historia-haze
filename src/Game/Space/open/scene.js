/*! Open Historia — the ground of a whole world, drawn round him wherever he goes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The pieces of tiles.js that are to be seen from where he is, made beside the picture (crew.js) and let go once they are far behind. They are kept in the globe's own measure, so when the place
// everything is counted from moves along with him (land/way.js siteOn), they only have to be set down anew. Between a piece and the finer ones it is cut into, the ground goes over
// little by little with how far off it is, so nothing jumps.
import { BufferAttribute, BufferGeometry, Group, Mesh, MeshStandardMaterial, Vector3 } from "three";
import { FAR, GLINT, SKY } from "../walk/air.js";
import { stillStuff } from "../walk/pools.js";
import { groundStuff } from "../walk/groundLook.js";
import { OVER } from "../walk/stuff.js";
import { changed } from "./changed.js";
import { RILLS, RIVERS_FAR } from "./lines.js";
import { withTidemarks } from "./skerries.js";
import { choose, cutsOf, leftBehind, netOf, sheetOf } from "./tiles.js";

const KEEP = 900;
// The ground itself is walk/groundLook.js, as he sees it close up. Here it is told where on the globe each point lies (so that its grain stays where it is, whatever everything is counted from),
// where anything grows, and further off it takes the colour the picture from space has there. (White without a colour is snow, smooth and without grain; pale sand isn't.)
export { changed } from "./changed.js";
// From how far off a drowned land's pools are no longer drawn one by one, but as wide wet patches: about where the ground's points lie further apart than a pool is wide.
const FROM_HIGH = "smoothstep(1800.,5200.,length(vAt-cameraPosition))";
export const openStuff = (all, look, globe, bog = false, lava = false, tide = false) => {
  const m = groundStuff(all, look, { key: tide ? "-tide" : "-open", bog, lava, uniforms: { globe }, head: `${lava ? "attribute vec2 broad;attribute vec3 near;attribute vec3 from;varying vec3 vNear;varying vec2 vRill;flat varying vec3 vFrom;" : bog ? "attribute vec2 broad;varying vec2 vPatch;" : ""}attribute vec3 hue;attribute vec2 spot;attribute vec2 low;uniform float globe;varying vec3 vHue,vAlong,vAcross;varying vec2 vSpot;`,
    vertex: `${lava ? "vRill=broad;vNear=near;vFrom=from;" : bog ? "vPatch=broad;" : ""}{vec3 w=(modelMatrix*vec4(position,1.)).xyz,u=normalize(w+vec3(0.,globe,0.));float k=smoothstep(.78*low.y,.96*low.y,length(w-cameraPosition));transformed-=(u*(low.x*k))*mat3(modelMatrix);}vOut=mat3(modelMatrix)*normal;vHue=hue;vSpot=spot;{vec3 p=normalize((modelMatrix*vec4(position,1.)).xyz+vec3(0.,globe,0.))*mat3(modelMatrix),b=abs(p),r,u;if(b.z>=b.x&&b.z>=b.y){r=vec3(sign(p.z),0.,0.);u=vec3(0.,1.,0.);}else if(b.x>=b.y){r=vec3(0.,0.,-sign(p.x));u=vec3(0.,1.,0.);}else{r=vec3(1.,0.,0.);u=vec3(0.,0.,-sign(p.y));}vAlong=mat3(modelMatrix)*normalize(r-p*dot(p,r));vAcross=mat3(modelMatrix)*normalize(u-p*dot(p,u));}` }), own = m.onBeforeCompile;
  m.onBeforeCompile = (s, renderer) => {
    own(s, renderer); s.fragmentShader = changed(s.fragmentShader, [...(bog ? [["varying float vDry;", `varying float vDry;${lava ? RILLS : "varying vec2 vPatch;"}`], ["float up_=vDry+", `float up_=${lava ? "vDry" : "mix(vDry,vPatch.x,high_)"}+`], ["vec3 N=normalize(vOut);", `vec3 N=normalize(vOut);float high_=${FROM_HIGH};`], ["c=mix(c,rock_,bare);", `${lava ? RIVERS_FAR : "lit_*=1.-high_;"}c=mix(c,rock_,bare);`]] : []), ["varying vec3 vAt,vOut;", "varying vec3 vAt,vOut,vHue,vAlong,vAcross;varying vec2 vSpot;uniform float globe;"], ["vec2 g=vAt.xz;", "vec2 g=vSpot;float afar=smoothstep(150.,5000.,length(vAt-cameraPosition)),green_=smoothstep("+(bog?".0,.05":"-.09,.03")+",vHue.g-max(vHue.r,vHue.b)*1.02),white=smoothstep(.38,.62,min(vHue.r,min(vHue.g,vHue.b)))*smoothstep(.74,.88,min(vHue.r,min(vHue.g,vHue.b))/max(.01,max(vHue.r,max(vHue.g,vHue.b))));"], ["along=vec3(1.,0.,0.),across=vec3(0.,0.,1.);", "along=vAlong,across=vAcross;"], ["1.-N.y,loose", "1.-dot(N,normalize(vAt+vec3(0.,globe,0.))),loose"], ["*step(.02,life)*", bog ? "*step(.02,life)*" : "*step(.02,life)*green_*"],
      // (Without air no wind made ripples, and no sky lights the far side of a hollow.)
      ["cos(ph)*loose*", "cos(ph)*loose*step(1e-6,airy.z)*smoothstep(1.6,.5,fwidth(ph))*"], ["(mid.ba-.5)*1.0", "(mid.ba-.5)*mix(.35,.8,step(1e-6,airy.z))"],
      ["(fine.ba-.5)*(1.5-.9*loose)", "(fine.ba-.5)*(1.5-.9*loose)*mix(.4,1.,step(1e-6,airy.z))"],
      // (Nor is it spotted there: dust of one grey lies over all of it.)
      ["diffuseColor.rgb=c;", "float even=mix(.35,1.,step(1e-6,airy.z));c=mix(mix(dust,sand,.45)*vec3(.97,1.,1.04)*(.88+.3*(fine.r*.5+tiny.r*.5*afield+.25*(1.-afield)))*mix(1.,grit.z,.85),c,even*even);vec3 seen=vHue*mix(1.,grit.z,.8*(1.-.7*white))*mix(vec3(1.42,1.46,1.52),vec3(.62+.42*fine.r*(1.-afar)+.34*mid.r+.30*wide.r+.21*afar),even)*mix(1.,mix(.55,1.3,smoothstep(.36,.62,wide.r*.35+mid.r*.35+vast.r*.3)),green_);c=mix(c,mix(seen,c,bare*(.25+.35*(1.-afar))*(1.-.5*white)),max(mix(.6,.15,step(1e-6,airy.z))+mix(.4,.85,step(1e-6,airy.z))*afar,white));diffuseColor.rgb=c;"],
      // (From high up: dark water in wide uneven shapes, brighter land between.)
      ...(bog && !lava ? [["diffuseColor.rgb=c;", "{float land_=smoothstep(-.10,.55,vPatch.x+.7*(vast.r-.5)+.6*(wide.r-.5));c*=mix(vec3(1.),mix(vec3(.16,.20,.30),vec3(1.45,1.6,1.5),land_),high_);}diffuseColor.rgb=c;"]] : [])]);
    if (tide) s.fragmentShader = withTidemarks(s.fragmentShader);
  }; return m;
};
// Where the sea breaks: lines of foam that run in towards the rock, and lace that is left behind them.
const SURF = `float foam_=0.;if(vOver<5.&&off<2600.){vec4 f1=texture2D(grain,g*.23+vec2(seconds*.006,0.)),f2=texture2D(grain,g*.9-vec2(0.,seconds*.01)),f3=texture2D(grain,g*.031),f4=texture2D(grain,g*3.3+vec2(seconds*.01,0.));float lace=smoothstep(.50,.64,f1.r*.5+f2.g*.5),run=.5+.5*sin(vOver*3.1+seconds*.9+(f3.r-.5)*26.);foam_=smoothstep(.20,.0,abs(vOver)+.22*(f1.g-.5))*(.15+.6*lace)+smoothstep(3.6,1.2,vOver)*smoothstep(.45,1.2,vOver)*pow(run,5.)*lace*.75;foam_*=mix(1.,.25+.9*smoothstep(.40,.62,f4.r*.6+f2.b*.4),smoothstep(60.,8.,off));foam_=clamp(foam_,0.,1.)*smoothstep(.42,.56,f3.g*.6+f1.b*.4+.12)*smoothstep(2600.,900.,off)*step(-.4,vOver);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.82,.80),foam_);diffuseColor.a=max(diffuseColor.a,foam_*.92);leans*=1.-foam_;if(off<400.){vec4 e1=texture2D(grain,g*.11),e2=texture2D(grain,g*.61);float edge=.20*(e1.r*.6+e2.g*.4)-.02;diffuseColor.a*=mix(smoothstep(edge-.015,edge+.05,vOver),1.,smoothstep(200.,400.,off));}}`;
// Water: how deep it is under each point says how much of the ground shows through.
// `clear`: how far down one sees through it, in metres, and white where it breaks on rock (a theme's `surf`).
const waterStuff = (all, tint, clear = 0) => {
  const m = new MeshStandardMaterial({ roughness: 0.09, metalness: 0, transparent: true, ...OVER });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all, { sea: { value: new Vector3(...tint) } }); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float over;varying vec3 vAt;varying float vOver;").replace("#include <project_vertex>", "#include <project_vertex>\nvAt=(modelMatrix*vec4(transformed,1.)).xyz;vOver=over;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt;varying float vOver;uniform sampler2D grain;uniform vec3 sea;${SKY}${FAR}${clear ? GLINT.replace(",.3,400.", ",.04,400.") : GLINT}`)
      .replace("#include <color_fragment>", `float off=length(vAt-cameraPosition);vec2 g=vAt.xz;vec3 shallow=vec3(.045,.30,.33)*sea,deep=vec3(.008,.075,.15)*sea;diffuseColor.rgb=mix(shallow,deep,smoothstep(1.,45.,vOver));float hold=smoothstep(-.05,3.5,vOver)*.35+.62;${clear ? `hold=mix(.22,.97,1.-exp(-max(0.,vOver)/${clear.toFixed(1)}));` : ""}diffuseColor.a=vOver<-.4?0.:hold;
        vec2 a=texture2D(grain,g*.031+vec2(seconds*.012,seconds*.007)).ba+texture2D(grain,g*.083-vec2(seconds*.017,-seconds*.011)).ba-1.,b=texture2D(grain,g*.0043+seconds*.0009).ba-.5;vec2 lean=a*.16*smoothstep(1800.,60.,off)+b*.10*smoothstep(30000.,900.,off);vec3 leans=(viewMatrix*vec4(-lean.x,0.,-lean.y,0.)).xyz;${clear ? SURF : ""}`)
      .replace("#include <normal_fragment_maps>", "normal=normalize(normal+leans);").replace("#include <roughnessmap_fragment>", clear ? "float roughnessFactor=mix(roughness,.95,foam_);" : "#include <roughnessmap_fragment>").replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
{vec3 sun_=directionalLights[0].color;float lies=max(dot(geometryNormal,directionalLights[0].direction),.001),open_=clamp(reflectedLight.directDiffuse.g/max(1e-6,sun_.g*lies*RECIPROCAL_PI*material.diffuseColor.g),0.,1.);reflectedLight.directSpecular=sun_*glint(normalize(cameraPosition-vAt),g)*open_;}
#endif`).replace("#include <opaque_fragment>", "outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>");
  }; m.customProgramCacheKey = () => `open-water-${clear}`; return m;
};

/** `crew`: crew.js; `radius`: half across the world, in metres; `all`: what the picture of a place shares (walk/scene.js); `look`: groundLook.js lookOf; `seaTint`; `theme`: worldThemes.js, or null. */
export const createOpen = ({ crew, radius, all, look, seaTint = [1, 1, 1], theme = null }) => {
  const group = new Group(), pieces = new Map(), cuts = cutsOf(radius), globe = { value: radius }, stuff = openStuff(all, look, globe, theme?.bog ? theme.colours.light : false, theme?.bog?.lava, Boolean(theme?.skerries)), wet = theme?.bog ? stillStuff(all, theme) : waterStuff(all, seaTint, theme?.surf), net = new BufferAttribute(netOf(), 1), sheet = new BufferAttribute(sheetOf(), 1), up = new Vector3(0, 1, 0), level = new Vector3(); let site = null, base = 0, last = null, count = 0, still = 0;
  const set = (one) => { for (const mesh of one.meshes) { mesh.quaternion.copy(site.turn).invert(); level.set(...one.middle).applyQuaternion(mesh.quaternion); mesh.position.set(level.x, level.y - radius - base, level.z); mesh.updateMatrix(); mesh.updateMatrixWorld(true); } };
  const take = (made) => {
    if (pieces.has(made.name)) return; const shape = new BufferGeometry(), put = (to, name, data, n) => to.setAttribute(name, new BufferAttribute(data, n)); put(shape, "position", made.position, 3); put(shape, "normal", made.normal, 3); put(shape, "hue", made.hue, 3); put(shape, "spot", made.spot, 2); put(shape, "low", made.low, 2); if (theme?.bog) { put(shape, "dry", made.dry, 1); put(shape, "broad", made.patch, 2); } if (made.near) { put(shape, "near", made.near, 3); put(shape, "from", made.from, 3); } shape.setIndex(net); shape.computeBoundingSphere();
    const ground = new Mesh(shape, stuff), meshes = [ground]; ground.receiveShadow = true; ground.renderOrder = 5;
    if (made.water) { const { position, over } = made.water, flat = new BufferGeometry(), normal = new Float32Array(position.length), u = new Vector3(...made.middle).normalize(); for (let n = 0; n < normal.length; n += 3) { normal[n] = u.x; normal[n + 1] = u.y; normal[n + 2] = u.z; } put(flat, "position", position, 3); put(flat, "normal", normal, 3); put(flat, "over", over, 1); flat.setIndex(sheet); flat.computeBoundingSphere(); const water = new Mesh(flat, wet); water.receiveShadow = true; water.renderOrder = -4; meshes.push(water); }
    const one = { name: made.name, middle: made.middle, meshes, used: count }; for (const mesh of meshes) { mesh.matrixAutoUpdate = false; mesh.visible = false; group.add(mesh); } pieces.set(made.name, one); if (site) set(one);
  };
  const drop = (one) => { for (const mesh of one.meshes) { mesh.geometry.index = null; mesh.geometry.dispose(); group.remove(mesh); } pieces.delete(one.name); };
  return {
    group, radius, stuff, wet,
    /** Everything is counted from here now: `site` of land/way.js, and how high its zero lies over the world's own. */
    from(to, high) { site = to; base = high; for (const one of pieces.values()) set(one); last = null; },
    /** The pieces round `eye` (metres from the site), `over` metres above the ground. At most `most` new ones are taken in at a time. Gives how many are still wanted. */
    round(eye, over, most = 3) {
      let fresh = 0; for (let one; fresh < most && (one = crew.take()); fresh += 1) take(one);
      if (!fresh && last && Math.hypot(eye.x - last.x, eye.z - last.z) < 0.6 + over * 0.02 && Math.abs(over - last.over) < 0.3 + over * 0.03) return still;
      last = { x: eye.x, z: eye.z, over }; count += 1; const at = level.set(eye.x, eye.y + base + radius, eye.z).applyQuaternion(site.turn), { show, want, under } = choose({ eye: [at.x, at.y, at.z], over: Math.max(0, over), radius, cuts, has: (name) => pieces.has(name) });
      for (const one of pieces.values()) for (const mesh of one.meshes) mesh.visible = false; for (const name of under) pieces.get(name).used = count; for (const name of show) { const one = pieces.get(name); one.used = count; for (const mesh of one.meshes) mesh.visible = true; }
      want.sort((a, b) => b[1] - a[1]); crew.ask(want.map(([name]) => name)); still = want.length;
      if (pieces.size > KEEP) for (const name of leftBehind([...pieces.values()].map((one) => [one.name, one.used]), count, KEEP)) drop(pieces.get(name));
      return still;
    },
    get size() { return pieces.size; }, get wanted() { return still; }, up,
    dispose() { for (const one of [...pieces.values()]) drop(one); stuff.dispose(); wet.dispose(); crew.dispose(); },
  };
};
