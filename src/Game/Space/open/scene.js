/*! Open Historia — the ground of a whole world, drawn round him wherever he goes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The pieces of tiles.js that are to be seen from where he is, made beside the picture (crew.js) and let go once they are far behind. They are kept in the globe's own measure, so when the place
// everything is counted from moves along with him (land/way.js siteOn), they only have to be set down anew. Between a piece and the finer ones it is cut into, the ground goes over
// little by little with how far off it is, so nothing jumps.
import { BufferAttribute, BufferGeometry, Group, InstancedBufferAttribute, InstancedBufferGeometry, InterleavedBuffer, InterleavedBufferAttribute, Mesh, MeshStandardMaterial, Vector3 } from "three";
import { FAR, GLINT, SKY } from "../walk/air.js";
import { mereStuff } from "../walk/mirror.js";
import { stillStuff } from "../walk/pools.js";
import { seenThrough } from "../walk/blades.js";
import { glazed } from "../walk/glass.js";
import { brineStuff } from "../walk/brine.js";
import { seaStuff } from "../walk/clearSea.js";
import { chalked, springWater } from "../walk/springs.js";
import { groundStuff } from "../walk/groundLook.js";
import { OVER } from "../walk/stuff.js";
import { CLEAR } from "../walk/ice.js";
import { changed } from "./changed.js";
import { CRACKS_FAR, RILLS, RIVERS_FAR } from "./lines.js";
import { ownGround, ownLines, stillOf } from "./ownGround.js";
import { SEAMS } from "./plates.js";
import { DARK_SKY, withTidemarks } from "./skerries.js";
import { PLATED, TRODDEN, YARDS } from "./lost/ground.js";
import { veinsOf } from "./veins.js";
import { CLOSE } from "./columnShapes.js";
import { choose, cutsOf, lacking, leftBehind, netOf, REACH, sheetOf } from "./tiles.js";

const KEEP = 900, HEAVY = 220; // (So many pieces at most, and so many of those that are heavy: whose columns are drawn one by one.)
// The ground itself is walk/groundLook.js, as he sees it close up. Here it is told where on the globe each point lies (so that its grain stays where it is, whatever everything is counted from),
// where anything grows, and further off it takes the colour the picture from space has there. (White without a colour is snow, smooth and without grain; pale sand isn't.)
export { changed } from "./changed.js";
// From how far off a drowned land's pools are no longer drawn one by one, but as wide wet patches: about where the ground's points lie further apart than a pool is wide.
const FROM_HIGH = "smoothstep(1800.,5200.,length(vAt-cameraPosition))";
// (`real`: a world that was measured. The rock of a face has the colour of the land there.)
const OWN_ROCK = "c=mix(c,dot(c,vec3(.3,.5,.2))*vHue/max(.01,dot(vHue,vec3(.3,.5,.2))),.8*bare*smoothstep(1.15,1.7,vHue.r/max(.01,vHue.b)));";
// (There `broad` says how far the ground is the sand of a sea of sand: nothing but sand, whatever its slope, and of one colour.)
const SANDS = [["varying vec3 vAt,vOut;", "varying float vPatch;varying vec3 vAt,vOut;"], ["float luck=texture2D(grain,g*.13+.55).g,", "loose=mix(loose,1.,vPatch);float luck=texture2D(grain,g*.13+.55).g,"], ["vec4 sandy=vec4(0.,0.,1.,.5)", "patch_*=1.-vPatch;vec4 sandy=vec4(0.,0.,1.,.5)"], ["vec3 juts=vec3(0.);", "vec3 juts=vec3(0.);bare*=1.-vPatch;"], ["diffuseColor.rgb=c;", "c=mix(c,vHue*mix(1.,grit.z,.5)*(.98+.12*fine.r),vPatch);diffuseColor.rgb=c;"]];
// (Corals stand in patches with bare sand between them. From further off than those are to be told apart it is one colour, that of the picture from space.)
const BETWEEN = "seen=mix(seen,mix(dust,sand,.4)*(.80+.35*mid.r),(1.-white)*.5*smoothstep(.60,.38,wide.r*.40+vast.r*.45+mid.r*.15)*(1.-smoothstep(4000.,16000.,length(vAt-cameraPosition))));";
// (`town`: the streets of a real town, streets/ground.js.)
export const openStuff = (all, look, globe, bog = false, lava = false, ice = false, real = false, tide = false, veins = null, plated = false, own_ = null, soon = null, town = null) => {
  // (`small`: some pieces of it are packed small, columnsPacked.js. The others have no `base`, which then is 0, and their mesh is as large as they are.)
  const plates = lava || ice, small = Boolean(own_?.vertex), turn_ = small ? "turn_" : "mat3(modelMatrix)", range_ = small ? "max(low.y,base.z)" : "low.y", m = groundStuff(all, look, { key: town ? "-open-town" : `-open${real ? "-real" : tide ? "-tide" : veins ? "-veins" : plated ? "-plated" : own_ ? `-${own_.key}` : soon ? "-soon" : ""}`, bog, lava, ice, uniforms: { globe, ...(plated ? { yards: YARDS } : {}), ...own_?.uniforms }, head: `${plates ? "attribute vec2 broad;attribute vec3 near;attribute vec3 from;varying vec3 vNear;varying vec2 vRill;flat varying vec3 vFrom;" : bog ? "attribute vec2 broad;varying vec2 vPatch;" : real ? "attribute vec2 broad;varying float vPatch;" : own_?.broad ? `attribute vec2 broad;varying vec2 vOwn;${own_.above || ""}${own_.vertex ? "attribute vec4 pillar;attribute vec3 base;" : ""}${own_.varying || ""}` : ""}attribute vec3 hue;attribute vec2 spot;attribute vec2 low;uniform float globe;varying vec3 vHue,vAlong,vAcross;varying vec2 vSpot;`,
    vertex: `${plates ? "vRill=broad;vNear=near;vFrom=from;" : bog ? "vPatch=broad;" : real ? "vPatch=broad.x;" : own_?.broad ? `vOwn=broad;${own_.vertex || ""}${small ? "float size_=length(modelMatrix[0].xyz);mat3 turn_=mat3(modelMatrix)/size_;" : ""}${own_.lay || ""}` : ""}{vec3 w=(modelMatrix*vec4(position,1.)).xyz,u=normalize(w+vec3(0.,globe,0.));float k=smoothstep(${own_?.sinks || ".78"}*${range_},.96*${range_},length(w-cameraPosition));transformed-=(u*(low.x*k))*${turn_};}vOut=${turn_}*normal;vHue=hue;vSpot=${small ? "base.xy+spot*size_" : "spot"};{vec3 p=normalize((modelMatrix*vec4(position,1.)).xyz+vec3(0.,globe,0.))*${turn_},b=abs(p),r,u;if(b.z>=b.x&&b.z>=b.y){r=vec3(sign(p.z),0.,0.);u=vec3(0.,1.,0.);}else if(b.x>=b.y){r=vec3(0.,0.,-sign(p.x));u=vec3(0.,1.,0.);}else{r=vec3(1.,0.,0.);u=vec3(0.,0.,-sign(p.y));}vAlong=${turn_}*normalize(r-p*dot(p,r));vAcross=${turn_}*normalize(u-p*dot(p,u));}` }), own = m.onBeforeCompile;
  m.onBeforeCompile = (s, renderer) => {
    own(s, renderer); s.fragmentShader = changed(s.fragmentShader, [...(real ? SANDS : []), ...(bog ? [["varying float vDry;", `varying float vDry;${plates ? RILLS + (ice ? SEAMS : "") : "varying vec2 vPatch;"}`], [ice ? "float up_=vDry-" : "float up_=vDry+", `float up_=${plates ? "vDry" : "mix(vDry,vPatch.x,high_)"}${ice ? "-" : "+"}`], ["vec3 N=normalize(vOut);", `vec3 N=normalize(vOut);float high_=${FROM_HIGH};`], ["c=mix(c,rock_,bare);", `${ice ? CRACKS_FAR : lava ? RIVERS_FAR : "lit_*=1.-high_;"}c=mix(c,rock_,bare);`]] : []), ["varying vec3 vAt,vOut;", "varying vec3 vAt,vOut,vHue,vAlong,vAcross;varying vec2 vSpot;uniform float globe;"], ["vec2 g=vAt.xz;", "vec2 g=vSpot;float afar=smoothstep(" + (soon ? soon.map((one) => one.toFixed(1)).join() : "150.,5000.") + ",length(vAt-cameraPosition)),green_=smoothstep("+(bog?".0,.05":"-.09,.03")+",vHue.g-max(vHue.r,vHue.b)*1.02),white=smoothstep(.38,.62,min(vHue.r,min(vHue.g,vHue.b)))*smoothstep(.74,.88,min(vHue.r,min(vHue.g,vHue.b))/max(.01,max(vHue.r,max(vHue.g,vHue.b))));"], ["along=vec3(1.,0.,0.),across=vec3(0.,0.,1.);", "along=vAlong,across=vAcross;"], ["1.-N.y,loose", "1.-dot(N,normalize(vAt+vec3(0.,globe,0.))),loose"], ["*step(.02,life)*", bog ? "*step(.02,life)*" : "*step(.02,life)*green_*"],
      // (Without air no wind made ripples, and no sky lights the far side of a hollow.)
      ["cos(ph)*loose*", "cos(ph)*loose*step(1e-6,airy.z)*smoothstep(1.6,.5,fwidth(ph))*"], ["(mid.ba-.5)*1.0", "(mid.ba-.5)*mix(.35,.8,step(1e-6,airy.z))"],
      ["(fine.ba-.5)*(1.5-.9*loose)", "(fine.ba-.5)*(1.5-.9*loose)*mix(.4,1.,step(1e-6,airy.z))"],
      // (Nor is it spotted there: dust of one grey lies over all of it.)
      ["diffuseColor.rgb=c;", (real ? OWN_ROCK : "") + "float even=mix(.35,1.,step(1e-6,airy.z));c=mix(mix(dust,sand,.45)*vec3(.97,1.,1.04)*(.88+.3*(fine.r*.5+tiny.r*.5*afield+.25*(1.-afield)))*mix(1.,grit.z,.85),c,even*even);vec3 seen=vHue*mix(1.,grit.z,.8*(1.-.7*white))*mix(vec3(1.42,1.46,1.52),vec3(" + (real ? "mix(.62+.42*fine.r*(1.-afar)+.34*mid.r+.30*wide.r+.21*afar,1.08+.1*(fine.r-.5),vPatch)" : ".62+.42*fine.r*(1.-afar)+.34*mid.r+.30*wide.r+.21*afar") + "),even)*mix(1.,mix(.55,1.3,smoothstep(.36,.62,wide.r*.35+mid.r*.35+vast.r*.3)),green_);" + (soon ? BETWEEN : "") + "c=mix(c,mix(seen,c,bare*(.25+.35*(1.-afar))*(1.-.5*white)),max(mix(.6,.15,step(1e-6,airy.z))+mix(.4,.85,step(1e-6,airy.z))*afar,white));diffuseColor.rgb=c;"],
      // (From high up: dark water in wide uneven shapes, brighter land between.)
      ...(ice ? [["diffuseColor.rgb=c;", `${CLEAR}diffuseColor.rgb=c;`]] : []), ...(bog && !plates ? [["diffuseColor.rgb=c;", "{float land_=smoothstep(-.10,.55,vPatch.x+.7*(vast.r-.5)+.6*(wide.r-.5));c*=mix(vec3(1.),mix(vec3(.16,.20,.30),vec3(1.45,1.6,1.5),land_),high_);}diffuseColor.rgb=c;"]] : []), ...(own_ ? ownLines(own_) : []), ...(plated ? [["void main() {", `${TRODDEN}void main() {`], ["diffuseColor.rgb=c;", `${PLATED}diffuseColor.rgb=c;`], ["#include <lights_fragment_begin>", "material.roughness=mix(material.roughness,.42,wet_*.8);\n#include <lights_fragment_begin>"]] : []), ...(veins ? [["outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);", `${veinsOf(veins)}outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);`]] : [])]);
    if (tide) s.fragmentShader = withTidemarks(s.fragmentShader);
    town?.told(s, changed);
  }; return m;
};
// Where the sea breaks: lines of foam that run in towards the rock, and lace that is left behind them.
const LACE = `float foam_=0.;if(vOver<5.&&off<2600.){vec4 f1=texture2D(grain,g*.23+vec2(seconds*.006,0.)),f2=texture2D(grain,g*.9-vec2(0.,seconds*.01)),f3=texture2D(grain,g*.031),f4=texture2D(grain,g*3.3+vec2(seconds*.01,0.));float lace=smoothstep(.50,.64,f1.r*.5+f2.g*.5),run=.5+.5*sin(vOver*3.1+seconds*.9+(f3.r-.5)*26.);foam_=smoothstep(.20,.0,abs(vOver)+.22*(f1.g-.5))*(.15+.6*lace)+smoothstep(3.6,1.2,vOver)*smoothstep(.45,1.2,vOver)*pow(run,5.)*lace*.75;foam_*=mix(1.,.25+.9*smoothstep(.40,.62,f4.r*.6+f2.b*.4),smoothstep(60.,8.,off));foam_=clamp(foam_,0.,1.)*smoothstep(.42,.56,f3.g*.6+f1.b*.4+.12)*smoothstep(2600.,900.,off)*step(-.4,vOver);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.82,.80),foam_);diffuseColor.a=max(diffuseColor.a,foam_*.92);leans*=1.-foam_;if(off<400.){vec4 e1=texture2D(grain,g*.11),e2=texture2D(grain,g*.61);float edge=.20*(e1.r*.6+e2.g*.4)-.02;diffuseColor.a*=mix(smoothstep(edge-.015,edge+.05,vOver),1.,smoothstep(200.,400.,off));}}`;
// Water: how deep it is under each point says how much of the ground shows through.
// `surf`: it is the sea, and breaks white where it is shallow.
const SURF = "{float d=vOver+1.3*(texture2D(grain,g*.011+seconds*.004).r-.5)+.5*(texture2D(grain,g*.07).g-.5),runs=smoothstep(.35,.95,sin(vOver*2.4+seconds*.55+6.*texture2D(grain,g*.006).g)),far_=smoothstep(200.,1500.,off),foam=smoothstep(.75,.15,d)*(.55+.45*texture2D(grain,g*.19-seconds*.01).r)+runs*smoothstep(3.2,.6,d)*(1.-far_)*smoothstep(.40,.62,texture2D(grain,g*.12+seconds*.008).g)*.8+far_*.35*smoothstep(2.4,.4,d);foam=clamp(foam,0.,1.)*step(-.4,vOver);diffuseColor=mix(diffuseColor,vec4(.82,.86,.88,1.),foam*.9);}";
// (Looked at along its face the sea throws back the sky from higher up, and less of it, as its waves lean every way: a flat sheet would be as bright as the edge of the sky, or brighter, and look like fog.)
const ROUGH_SEA = "outgoingLight-=reflectedLight.indirectSpecular*(vec3(1.)-vec3(.34,.42,.52))*smoothstep(.34,.04,dot(geometryNormal,geometryViewDir));";
// `clear`: how far down one sees through it, in metres, and white where it breaks on rock (a theme's `surf`). (From high up it is the water one sees, not what lies in it.)
// `swell`: a sea with waves far out too: rough water throws back less of the pale sky along its edge, and one sees its own colour.
const waterStuff = (all, tint, surf = false, clear = 0, town = null, swell = false) => {
  const m = new MeshStandardMaterial({ roughness: 0.09, metalness: 0, transparent: true, ...OVER });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all, { sea: { value: new Vector3(...tint) } }); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float over;varying vec3 vAt;varying float vOver;").replace("#include <project_vertex>", "#include <project_vertex>\nvAt=(modelMatrix*vec4(transformed,1.)).xyz;vOver=over;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt;varying float vOver;uniform sampler2D grain;uniform vec3 sea;${SKY}${FAR}${clear ? GLINT.replace(",.3,400.", ",.04,400.") : GLINT}`)
      .replace("#include <color_fragment>", `float off=length(vAt-cameraPosition);vec2 g=vAt.xz;vec3 shallow=vec3(.045,.30,.33)*sea,deep=vec3(.008,.075,.15)*sea;diffuseColor.rgb=mix(shallow,deep,smoothstep(1.,45.,vOver));float hold=smoothstep(-.05,3.5,vOver)*.35+.62;${clear ? `hold=mix(.22,.97,1.-exp(-max(0.,vOver)/${clear.toFixed(1)}));hold=mix(hold,mix(.40,.98,1.-exp(-max(0.,vOver)/2.2)),smoothstep(1200.,5000.,off));` : ""}diffuseColor.a=vOver<-.4?0.:hold;${surf ? SURF : ""}
        vec2 a=texture2D(grain,g*.031+vec2(seconds*.012,seconds*.007)).ba+texture2D(grain,g*.083-vec2(seconds*.017,-seconds*.011)).ba-1.,b=texture2D(grain,g*.0043+seconds*.0009).ba-.5;vec2 lean=${swell ? "a*.30*smoothstep(2600.,90.,off)+b*.34*smoothstep(30000.,2500.,off)+(texture2D(grain,g*.0121+vec2(seconds*.004,-seconds*.003)).ba-.5)*.42*smoothstep(7000.,300.,off)" : "a*.16*smoothstep(1800.,60.,off)+b*.10*smoothstep(30000.,900.,off)"};vec3 leans=(viewMatrix*vec4(-lean.x,0.,-lean.y,0.)).xyz;${clear ? LACE : ""}`)
      .replace("#include <normal_fragment_maps>", "normal=normalize(normal+leans);").replace("#include <roughnessmap_fragment>", clear ? "float roughnessFactor=mix(roughness,.95,foam_);" : "#include <roughnessmap_fragment>").replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
${swell ? "{float low_=smoothstep(.30,.02,abs(dot(normalize(vViewPosition),normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz))));reflectedLight.indirectSpecular*=1.-.58*low_;reflectedLight.indirectDiffuse*=1.+.9*low_;reflectedLight.directDiffuse*=1.+.5*low_;}" : ""}
#if NUM_DIR_LIGHTS > 0
{vec3 sun_=directionalLights[0].color;float lies=max(dot(geometryNormal,directionalLights[0].direction),.001),open_=clamp(reflectedLight.directDiffuse.g/max(1e-6,sun_.g*lies*RECIPROCAL_PI*material.diffuseColor.g),0.,1.);reflectedLight.directSpecular=sun_*glint(normalize(cameraPosition-vAt),g)*open_;}
#endif`).replace("#include <opaque_fragment>", `${clear ? DARK_SKY : surf && !swell ? ROUGH_SEA : ""}outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>`); town?.wet(s, changed);
  }; m.customProgramCacheKey = () => (surf ? "open-sea" : `open-water-${clear}`) + (swell ? "-swell" : "") + (town ? "-town" : ""); return m;
};

// (The columns of a piece, columnsPacked.js. `base` is the same for all its corners: so it is told once for the one time the piece is drawn.)
const stoneOf = ({ place, normal, spot, pillar, broad, index, base }) => {
  const stone = new InstancedBufferGeometry(), places = new InterleavedBuffer(place, 4); stone.instanceCount = 1; stone.setAttribute("position", new InterleavedBufferAttribute(places, 3, 0, true)); stone.setAttribute("low", new InterleavedBufferAttribute(places, 1, 3, true)); for (const [name, data, n] of [["normal", normal, 4], ["spot", spot, 2], ["pillar", pillar, 4], ["broad", broad, 2]]) stone.setAttribute(name, new BufferAttribute(data, n, true));
  stone.setAttribute("base", new InstancedBufferAttribute(base, 3)); stone.setIndex(new BufferAttribute(index, 1)); stone.computeBoundingSphere(); return stone;
};

/** `crew`: crew.js; `radius`: half across the world, in metres; `all`: what the picture of a place shares (walk/scene.js); `look`: groundLook.js lookOf; `seaTint`; `theme`: worldThemes.js, or null; `bare`: walk/glass.js bareOn; `mirror`: walk/brine.js createMirror, for a world with brine. */
export const createOpen = ({ crew, radius, all, look, seaTint = [1, 1, 1], theme = null, bare = false, real = false, mirror = null, town = null, land = null }) => {
  const group = new Group(), pieces = new Map(), cuts = cutsOf(radius) + (theme?.springs || theme?.steps ? 1 : 0) /* (A rim between two pools is narrower than a step.) */, globe = { value: radius }, own_ = ownGround(theme, radius, land), numbers = own_ && !theme ? stillOf(land, look) : "", own = numbers ? { ...own_, key: `${own_.key}-${numbers}`, still: numbers } : own_ && !theme ? { ...own_, key: `${own_.key}-grown`, grown: true } : own_, ground_ = openStuff(all, look, globe, theme?.bog ? theme.colours.light : false, theme?.bog?.lava, theme?.bog?.ice, real, Boolean(theme?.skerries), theme?.veins || null, Boolean(theme?.lost), own, theme?.soon || null, town), stuff = theme?.glass ? glazed(ground_, all, { open: true, bare }) : theme?.springs ? chalked(ground_, all) : ground_, wet = theme?.bog ? stillStuff(all, theme) : theme?.columns ? seaStuff(all, globe, mirror.uniforms) : theme?.brine ? brineStuff(all, globe, mirror.uniforms) : theme?.springs ? springWater(all) : theme?.mere ? mereStuff(all, theme) : waterStuff(all, seaTint, Boolean(land?.forms?.bays), theme?.surf, town, Boolean(land?.forms?.bays)), surf = real ? waterStuff(all, seaTint, true, 0, town) : null, net = new BufferAttribute(netOf(), 1), sheet = new BufferAttribute(sheetOf(), 1), up = new Vector3(0, 1, 0), level = new Vector3(); let site = null, base = 0, last = null, count = 0, still = 0, mirrored = [];
  const set = (one) => { for (const mesh of one.meshes) { mesh.quaternion.copy(site.turn).invert(); level.set(...one.middle).applyQuaternion(mesh.quaternion); mesh.position.set(level.x, level.y - radius - base, level.z); mesh.updateMatrix(); mesh.updateMatrixWorld(true); } };
  // (A ground of columns is a lot. Once the graphics card has it, it isn't held here a second time. If the card loses it, which a driver that starts anew can do, it is asked for again and nothing is found: then all pieces are made anew. Where columns cover a whole piece, nothing is left of its net: that is empty from the start.)
  let lost = false; function letGo() { if (this.array.length) this.array = new this.array.constructor(0); else lost = true; }
  const take = (made) => {
    if (pieces.has(made.name)) return; const shape = new BufferGeometry(), put = (to, name, data, n) => to.setAttribute(name, new BufferAttribute(data, n)); put(shape, "position", made.position, 3); put(shape, "normal", made.normal, 3); put(shape, "hue", made.hue, 3); put(shape, "spot", made.spot, 2); put(shape, "low", made.low, 2); if (theme?.bog || theme?.springs) put(shape, "dry", made.dry, 1); if (theme?.bog || theme?.springs || own?.broad || real) put(shape, "broad", made.patch, 2); if (made.near) { put(shape, "near", made.near, 3); put(shape, "from", made.from, 3); } shape.setIndex(made.net ? new BufferAttribute(made.net, 1) : net); shape.computeBoundingSphere();
    const ground = new Mesh(shape, stuff), meshes = [ground]; if (made.columns) { const mesh = new Mesh(stoneOf(made.columns), stuff); mesh.scale.setScalar(made.columns.scale); mesh.castShadow = mesh.receiveShadow = true; mesh.renderOrder = 5; meshes.push(mesh); } ground.receiveShadow = true; ground.renderOrder = 5; if (theme?.glass) seenThrough(ground);
    if (made.water) { const { position, over } = made.water, flat = new BufferGeometry(), normal = new Float32Array(position.length), u = new Vector3(...made.middle).normalize(); for (let n = 0; n < normal.length; n += 3) { normal[n] = u.x; normal[n + 1] = u.y; normal[n + 2] = u.z; } put(flat, "position", position, 3); put(flat, "normal", normal, 3); put(flat, "over", over, 1); if (theme?.brine || theme?.columns) put(flat, "spot", made.spot.slice(0, over.length * 2), 2); flat.setIndex(sheet); flat.computeBoundingSphere(); const at = made.middle, off = (n) => Math.hypot(at[0] + position[n * 3], at[1] + position[n * 3 + 1], at[2] + position[n * 3 + 2]) - radius; let sea = false; if (surf) for (let n = 0; n < over.length && !sea; n += 1) sea = over[n] > 0 && Math.abs(off(n)) < 0.7; const water = new Mesh(flat, sea ? surf : wet); water.receiveShadow = true; water.renderOrder = -4; meshes.push(water); }
    if (theme?.columns) for (const { geometry } of meshes) for (const each of [...Object.values(geometry.attributes), geometry.index]) if (each !== net && each !== sheet && each.count) (each.data || each).onUpload(letGo);
    const one = { name: made.name, middle: made.middle, meshes, heavy: Boolean(made.columns), most: made.most, used: count }; for (const mesh of meshes) { mesh.matrixAutoUpdate = false; mesh.visible = false; group.add(mesh); } pieces.set(made.name, one); if (site) set(one);
  };
  const drop = (one) => { for (const mesh of one.meshes) { if (mesh.geometry.index === net || mesh.geometry.index === sheet) mesh.geometry.index = null; mesh.geometry.dispose(); group.remove(mesh); } pieces.delete(one.name); mirrored = mirrored.filter((it) => it !== one); };
  const from_ = (at, over) => ({ eye: [at.x, at.y, at.z], over: Math.max(0, over), radius, cuts, close: theme?.columns ? CLOSE : [], has: (name) => pieces.has(name) });
  return {
    group, radius, stuff, wet,
    /** Everything is counted from here now: `site` of land/way.js, and how high its zero lies over the world's own. */
    from(to, high) { site = to; base = high; if (own) own.uniforms.zero.value = high; for (const one of pieces.values()) set(one); last = null; },
    /** The pieces round `eye` (metres from the site), `over` metres above the ground. At most `most` new ones are taken in at a time. Gives how many are still wanted. */
    round(eye, over, most = 3) {
      let fresh = 0; for (let one; fresh < most && (one = crew.take()); fresh += 1) take(one);
      if (lost) { lost = false; last = null; for (const one of [...pieces.values()]) drop(one); }
      if (!fresh && last && Math.hypot(eye.x - last.x, eye.z - last.z) < 0.6 + over * 0.02 && Math.abs(over - last.over) < 0.3 + over * 0.03) return still;
      last = { x: eye.x, z: eye.z, over }; count += 1; const at = level.set(eye.x, eye.y + base + radius, eye.z).applyQuaternion(site.turn), { show, want, under } = choose(from_(at, over));
      for (const one of pieces.values()) for (const mesh of one.meshes) mesh.visible = false; for (const name of under) pieces.get(name).used = count; for (const name of show) { const one = pieces.get(name); one.used = count; for (const mesh of one.meshes) mesh.visible = true; }
      if (mirror && theme?.columns) mirrored = choose({ eye: [at.x, at.y, at.z], over: Math.max(0, over), radius, cuts, reach: REACH / 2, close: CLOSE.map((v) => v / 2), has: (name) => pieces.has(name) }).show.map((name) => pieces.get(name));
      want.sort((a, b) => b[1] - a[1]); crew.ask(want.map(([name]) => name)); still = want.length;
      if (pieces.size > KEEP) for (const name of leftBehind([...pieces.values()].map((one) => [one.name, one.used]), count, KEEP)) drop(pieces.get(name));
      const heavy = [...pieces.values()].filter((one) => one.heavy); if (heavy.length > HEAVY) for (const one of heavy.filter((it) => count - it.used > 20).sort((a, b) => a.used - b.used).slice(0, heavy.length - HEAVY)) drop(one);
      return still;
    },
    /** How many pieces are missing until all the ground is there that is to be seen from `eye`, as fine as it gets. */
    lacks: (eye, over) => lacking(from_(level.set(eye.x, eye.y + base + radius, eye.z).applyQuaternion(site.turn), over)),
    /** For the picture in the water, which is small and never quite still: coarser pieces are enough there, and what lies wholly under it isn't in it. `level`: how high it stands, counted as `eye`. Gives what sets all back. */
    asMirrored(level) { const was = []; for (const one of pieces.values()) if (one.meshes[0].visible) { was.push(one); for (const mesh of one.meshes) mesh.visible = false; } for (const one of mirrored) if (one.most - base > level - 2) for (const mesh of one.meshes) mesh.visible = mesh.material !== wet; return () => { for (const one of mirrored) for (const mesh of one.meshes) mesh.visible = false; for (const one of was) for (const mesh of one.meshes) mesh.visible = true; }; },
    get size() { return pieces.size; }, get wanted() { return still; }, up,
    dispose() { for (const one of [...pieces.values()]) drop(one); stuff.dispose(); wet.dispose(); surf?.dispose(); crew.dispose(); },
  };
};
