/*! Open Historia — made worlds: the corner of the armoury in the trial street of the Ordin, in full detail © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Its shapes and the light on them were worked out beforehand (scripts/space-age/ordin/corner): files in space-age/made/street/ordin/. Here they get photographed surfaces (real.js), mirrors of what really stands round them, and the hour's own light.
// Everything fixed is one shape and one call; the two rifles of the racks and the Keeper behind the counter are one call each.
import { BufferAttribute, BufferGeometry, CubeCamera, DataTexture, HalfFloatType, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter, Mesh, RGFormat, ShaderMaterial, UnsignedByteType, Vector3, WebGLCubeRenderTarget } from "three";
import { FINE_HEAD } from "../fine.js";
import { AIR, noted } from "../look.js";
import { REAL } from "./real.js";

/** From where to where along the street it reaches: there the plainer shapes of ordinKit.js are left out. */
export const CORNER = Object.freeze({ bays: 7, z0: -2, z1: -18.8, brow: Object.freeze([0, -12]) });
export const SURFACES = ["brushed", "painted", "concrete", "leather", "wool", "worn", "smudges", "granite"], L = (name) => SURFACES.indexOf(name);
// What each of model.py's NAMES is: [surface, metres of one picture, how strong its bumps, colour, metal, roughness (times, plus), how much of the picture's own colours].
const STUFF = Object.freeze({
  steel: [L("brushed"), 0.9, 0.7, [0.60, 0.62, 0.64], 1, 0.85, 0.10], dark: [L("painted"), 1.3, 0.8, [0.034, 0.037, 0.041], 0, 0.75, 0.05, 0.35], white: [L("brushed"), 2.3, 0.10, [0.80, 0.81, 0.81], 0, 0.8, 0.10, 0.04], pale: [L("brushed"), 0.7, 0.5, [0.70, 0.72, 0.74], 1, 0.9, 0.10], rubber: [L("leather"), 0.35, 0.8, [0.016, 0.017, 0.018], 0, 0.9, 0.15], stone: [L("concrete"), 2.4, 1.1, [0.105, 0.115, 0.125], 0, 0.9, 0], ink: [L("painted"), 1, 0, [0.02, 0.022, 0.025], 0, 1, 0.1], lamp: [0, 1, 0, [1, 0.985, 0.95], -1, 1, 0], dot: [0, 1, 0, [0.80, 0.92, 1], -2, 1, 0], black: [L("painted"), 1, 0, [0.004, 0.005, 0.006], 0, 0, 0.05], foam: [L("wool"), 0.25, 0.6, [0.028, 0.030, 0.033], 0, 1, 0.2], cloth: [L("wool"), 0.30, 1, [0.30, 0.31, 0.32], 0, 1, 0.2], gun: [L("worn"), 0.8, 0.7, [0.20, 0.21, 0.225], 1, 0.8, 0.08, 0.5], void: [0, 1, 0, [0.004, 0.0045, 0.005], 0, 0, 0.9], chalk: [L("painted"), 0.6, 0, [0.62, 0.66, 0.69], 0, 0.5, 0.35], bright: [L("brushed"), 0.45, 0.5, [0.80, 0.81, 0.82], 1, 0.7, 0.04], grey: [L("painted"), 1.1, 0.6, [0.20, 0.21, 0.22], 0, 0.8, 0.08, 0.35],
  coat: [L("wool"), 0.42, 1, [0.095, 0.098, 0.105], 0, 1, 0.1, 0.7], glove: [L("leather"), 0.22, 0.5, [0.55, 0.56, 0.56], 0, 0.8, 0.1, 0.3], shell: [L("painted"), 1, 0, [0.70, 0.70, 0.69], 0, 0, 0.40, 0], lens: [0, 1, 0, [0.008, 0.009, 0.010], 0, 0, 0.05, 0],
});
const VERTEX = (many) => `attribute vec4 way;attribute vec2 light;attribute float wear;${many ? "attribute vec4 spot;attribute vec2 turn;" : ""}varying vec3 vAt,vN;varying vec2 vLight;flat varying float vOf;varying float vWear;
void main(){vec3 p=position,n=way.xyz;${many ? "if(turn.x>.5){p=vec3(p.y,-p.x,p.z);n=vec3(n.y,-n.x,n.z);}p+=spot.xyz;" : ""}vAt=p;vN=n;vLight=light;vOf=way.w*127.;vWear=wear;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const FRAGMENT = (many) => `precision highp float;precision highp sampler2DArray;precision highp samplerCube;varying vec3 vAt,vN;varying vec2 vLight;flat varying float vOf;varying float vWear;${AIR}${FINE_HEAD}\n${REAL}
uniform sampler2D laidLight;uniform samplerCube outSeen,inSeen;uniform float laidMost,taking;uniform vec3 outAt,inAt;uniform vec2 bays;uniform vec4 stuffA[21];uniform vec4 stuffB[21];uniform float stuffC[21];
float lum(vec3 c){return dot(c,vec3(.3,.55,.15));}
vec3 wide_(vec3 c){return c/max(1.-.4*max(c.r,max(c.g,c.b)),.02);}
/* (What is mirrored: a picture of all that stands round, taken once from the middle of the street's corner and once from inside a bay, and put where its walls are.) */
vec3 boxed(vec3 p,vec3 r,vec3 a,vec3 b,vec3 from){vec3 t=max((a-p)/r,(b-p)/r);return p+r*max(min(t.x,min(t.y,t.z)),.0)-from;}
vec3 seen_(vec3 p,vec3 r,float rough){if(taking>.5)return rim*.25;float lod=rough*(1.9-.9*rough)*5.6;r=normalize(r+1e-5);
if(p.x>5.606&&p.y<4.64&&p.y>.7&&p.z<-2.&&p.z>-18.8){float k=floor((bays.x-p.z)/bays.y),c=bays.x-(k+.5)*bays.y;p.z+=inAt.z-c;p.x=max(p.x,5.64);return wide_(textureLod(inSeen,boxed(p,r,vec3(5.60,.76,inAt.z-1.2),vec3(6.72,4.62,inAt.z+1.2),inAt),lod).rgb);}
return wide_(textureLod(outSeen,boxed(p,r,vec3(-5.,-.02,-46.),vec3(max(5.56,p.x+.02),max(5.14,p.y+.02),16.),outAt),lod).rgb);}
void main(){float id=floor(vOf+.5);int i=int(id);vec4 A=stuffA[i],B=stuffB[i];vec3 look=vAt-eye;float off=length(look);look/=off;vec3 N=normalize(vN);if(dot(N,look)>0.&&!gl_FrontFacing)N=-N;
vec2 l=${many ? "vLight*vLight" : "texture2D(laidLight,vLight).rg"};${many ? "" : "l*=l;"}float lamp=l.x*laidMost,open=l.y;vec3 c;
if(B.w<-.5){c=A.rgb*(B.w<-1.5?1.6:2.6);}
else{
 Real s=real_(B.x,vAt,N,B.y,B.z);Real mark=real_(${L("smudges")}.,vAt,N,1.9,0.);vec3 m3=mark.dye*mark.mean;float near_=smoothstep(14.,2.,off),metal=B.w,rough=clamp(s.rough*fract(A.w)*1.02+floor(A.w)*.01,.04,1.);
 vec3 dye=A.rgb*mix(vec3(1.),s.dye,stuffC[i]);
 /* (Worn: where hands and boxes go along an edge, the paint is gone and the metal shines.) */
 float bare=metal<.5&&id!=2.&&id!=4.&&id!=5.?smoothstep(.45,.80,vWear*(.55+.75*s.high+.55*(m3.r-.3))):0.;if(metal>.5)dye*=1.+.35*vWear*vWear;dye=mix(dye,vec3(.50,.51,.52),bare);metal=mix(metal,1.,bare);rough=mix(rough,.34,bare);
 rough=clamp(rough+(m3.r-.24)*(metal>.5?.16:.34)+m3.b*.05,.04,1.);vec3 n=s.way;if(dot(n,look)>-.02)n=normalize(n-look*(dot(n,look)+.04));
 float k=1.;if(near_>0.){k=clamp((lum(seen_(vAt,n,.9))+.01)/(lum(seen_(vAt,N,.9))+.01),.5,1.8);k=mix(1.,k,near_);}
 /* (Drops and runs of water on what the rain reaches.) */
 float wet=(1.-step(5.62,vAt.x))*(1.-smoothstep(4.02,4.14,vAt.x)*step(vAt.y,5.14));
 if(wet>.5&&near_>0.){float run=smoothstep(.10,.5,m3.g);rough=mix(rough,.09,run*.7);dye*=1.-.25*run*(1.-metal);}
 vec3 around=(rim*.55+top*.35)*open;
 #ifdef FINE
 around=mfAiry(mfSeen(N,.93))*.75*open;
 #endif
 vec3 light=(vec3(.94,.975,1.03)*lamp*1.2+around)*k*mix(1.,mix(.72,1.06,smoothstep(.1,.6,s.high)),min(1.,B.z*1.5));
 float nv=clamp(-dot(n,look),.02,1.);vec3 F0=mix(vec3(.04),dye,metal);vec4 q=rough*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a4=min(q.x*q.x,exp2(-9.28*nv))*q.x+q.y;vec2 ab=vec2(-1.04,1.04)*a4+q.zw;
 float hidden=mix(.22,1.,smoothstep(0.,.55,lamp*1.1+open*1.6));
 c=light*dye*(1.-metal)+seen_(vAt,reflect(look,n),rough)*(F0*ab.x+ab.y)*hidden;
 c+=light*dye*metal*.34*smoothstep(.10,.45,rough);
}
gl_FragColor=vec4(shown(hazed(c,vAt)),1.);\n#include <colorspace_fragment>\n}`;
const read = async (url) => { const all = await (await fetch(url)).arrayBuffer(), long = new DataView(all).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(all, 4, long))), of = (name, Kind) => { const [at, many] = head.rows[name]; return new Kind(all, 4 + long + at, many); }; return { head, of }; };
const netOf = ({ of }, g = new BufferGeometry()) => { g.setAttribute("position", new BufferAttribute(of("position", Float32Array), 3)); g.setAttribute("way", new BufferAttribute(of("way", Int8Array), 4, true)); g.setAttribute("light", new BufferAttribute(of("light", Uint16Array), 2, true)); g.setAttribute("wear", new BufferAttribute(of("wear", Uint8Array), 1, true)); g.setIndex(new BufferAttribute(of("index", Uint32Array), 1)); return g; };
/** Two grey pictures, the lamps' light and how open a place is to the sky, in one. */
const lightOf = async (urls) => {
  let size = 0, both = null; for (const [n, url] of urls.entries()) { const picture = await createImageBitmap(await (await fetch(url)).blob(), { colorSpaceConversion: "none" }); size = picture.width; both ||= new Uint8Array(size * size * 2); const c = new OffscreenCanvas(size, 512).getContext("2d", { willReadFrequently: true }); for (let y = 0; y < size; y += 512) { c.drawImage(picture, 0, -y); const { data } = c.getImageData(0, 0, size, 512); for (let k = 0, o = y * size; k < data.length; k += 4, o += 1) both[(size * size - size * (Math.floor(o / size) + 1) + (o % size)) * 2 + n] = data[k]; } picture.close(); }
  const t = new DataTexture(both, size, size, RGFormat, UnsignedByteType); t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
};

/** Loads it and puts it into the street. `take()` takes the mirrors' pictures anew: once everything stands, and after the graphics have changed. */
export const loadCorner = async ({ made, base, real, folk = true }) => {
  const at = `${base}space-age/made/street/ordin/`, [fixed, light, slab, lintel, keeper] = await Promise.all([read(`${at}corner.bin`), lightOf([`${at}corner-lamps.webp`, `${at}corner-sky.webp`]), read(`${at}slab.bin`), read(`${at}lintel.bin`), read(`${at}keeper.bin`), real.ready]), { all, scene, renderer, camera } = made, { head } = fixed;
  const target = () => new WebGLCubeRenderTarget(256, { type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter }), eyes = [{ to: target(), from: new Vector3(2.3, 1.45, -10.2) }, { to: target(), from: new Vector3(5.98, 2.72, head.z0 - head.bay * 3.5) }], rows = head.names.map((name) => STUFF[name]);
  const own = { ...real.uniforms, laidLight: { value: light }, laidMost: { value: head.most }, taking: { value: 1 }, outSeen: { value: eyes[0].to.texture }, inSeen: { value: eyes[1].to.texture }, outAt: { value: eyes[0].from }, inAt: { value: eyes[1].from }, bays: { value: [head.z0, head.bay] }, stuffA: { value: rows.flatMap(([, , , [r, g, b], , times, plus]) => [r, g, b, Math.round(plus * 100) + Math.min(times, 0.98)]) }, stuffC: { value: rows.map(([, , , , metal, , , own = metal > 0 ? 0.55 : 0.6]) => own) }, stuffB: { value: rows.flatMap(([layer, metres, lean, , metal]) => [layer, metres, lean, metal]) } };
  const look = (many) => noted(new ShaderMaterial({ uniforms: { ...all, ...own }, vertexShader: VERTEX(many), fragmentShader: FRAGMENT(many), side: many ? 2 : 0 }), all), meshes = [], held = [light, ...eyes.map((one) => one.to)], put = (g, m) => { const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.userData.what = "corner"; meshes.push(mesh); held.push(g, m); scene.add(mesh); };
  put(netOf(fixed), look(false)); for (const [kind, file] of [["slab", slab], ["lintel", lintel], ...(folk ? [["keeper", keeper]] : [])]) { const g = netOf(file, new InstancedBufferGeometry()), here = kind === "keeper" ? [[0, 0, 0, 0]] : [...head.racked.filter((one) => one[0] === kind).map((one) => [...one.slice(1), 0]), ...head.lying.filter((one) => one[0] === kind).map((one) => [...one.slice(1), 1])]; g.setAttribute("spot", new InstancedBufferAttribute(Float32Array.from(here.flatMap(([x, y, z]) => [x, y, z, 0])), 4)); g.setAttribute("turn", new InstancedBufferAttribute(Float32Array.from(here.flatMap((one) => [one[3], 0])), 2)); g.instanceCount = here.length; put(g, look(true)); }
  return {
    count: 0, meshes, seen: own.outSeen, look() {},
    async take() {
      const was = { at: camera.position.clone(), turn: camera.quaternion.clone(), fov: camera.fov, aspect: camera.aspect }, target = renderer.getRenderTarget(), auto = renderer.xr.enabled; own.taking.value = 1;
      for (const one of eyes) {
        const six = new CubeCamera(0.03, 3000, one.to); six.position.copy(one.from); six.coordinateSystem = renderer.coordinateSystem; six.updateCoordinateSystem(); six.updateMatrixWorld(true); one.to.texture.generateMipmaps = false;
        for (const [n, face] of six.children.entries()) {
          // (The street's own camera looks the same way first: with that the engine lays out all that is seen from there.)
          face.matrixWorld.decompose(camera.position, camera.quaternion, new Vector3()); camera.fov = 90; camera.aspect = 1; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); made.plain(); all.mfFlat.value = -1e4; if (n === 5) one.to.texture.generateMipmaps = true; renderer.setRenderTarget(one.to, n); renderer.clear(); renderer.render(scene, face); renderer.setRenderTarget(target);
        }
      }
      own.taking.value = 0; renderer.xr.enabled = auto; camera.position.copy(was.at); camera.quaternion.copy(was.turn); camera.fov = was.fov; camera.aspect = was.aspect; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); made.plain();
    },
    dispose() { for (const mesh of meshes) mesh.removeFromParent(); for (const one of held) one.dispose(); },
  };
};
