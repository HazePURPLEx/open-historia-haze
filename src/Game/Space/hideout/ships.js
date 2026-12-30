/*! Open Historia — the pirates' ships as they stand and hang in their hideout © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same shapes as in a battle (fly/battle/models.js), at their real size, in the light of this place: old plates, lit decks, dirt.
import { Box3, BufferAttribute, Group, Mesh, MeshStandardMaterial } from "three";
import { METRES } from "../../../runtime/space/shipSizes.js";
import { bake, calmReady } from "../fly/battle/models.js";
import { fleetShipsReady, PIRATES } from "../ships/fleetShips.js";
import { lit } from "./made.js";

/** Fetches what these are built of; without it they are drawn as they were before there was any. */
export const shipsReady = async (rows) => { const files = [...new Set(rows.map(({ key }) => PIRATES[key]).filter(Boolean))]; await fleetShipsReady(files); await calmReady(files); };
// (`stuff` of each corner: how much of a metal, how much it gives light, how open it lies, and how much lighter its paint is here than it is written: a built one is kept for the full light of the Sun. A shape that has none of that written in it lies open and is dark.)
const told = (shape) => { if (!shape.attributes.stuff) { const { how } = shape.attributes, list = new Float32Array(how.count * 4); for (let n = 0; n < how.count; n += 1) list.set([how.getY(n), 0, 1, 1], n * 4); shape.setAttribute("stuff", new BufferAttribute(list, 4)); } else for (let n = 0, { stuff } = shape.attributes; n < stuff.count; n += 1) stuff.setW(n, 1.5); return shape; };

export const createShips = (all, rows) => {
  const made = new Map(), group = new Group(), stuff = lit(new MeshStandardMaterial({ roughness: 0.55, metalness: 0.35, side: 2 }), all, { key: "ship", vary: { put: "attribute vec3 paint;attribute vec4 how,stuff;attribute float own;", both: "varying vec3 pPaint;varying vec4 pHow,pStuff;varying float pOwn;", go: "pPaint=paint;pHow=how;pOwn=own;pStuff=stuff;" }, more: `
vec3 an=abs(normalize(cross(dFdx(o_),dFdy(o_))));vec2 g=(an.y>max(an.x,an.z)?o_.xz:an.x>an.z?o_.zy:o_.xy)*${METRES.toFixed(1)};vec4 mid=texture2D(hideGrain,g*.06),fine=texture2D(hideGrain,g*.5),wide=texture2D(hideGrain,g*.012);vec2 size=vec2(9.,5.2);vec2 p=g/size,id=floor(p);float cut=fract(sin(dot(id,vec2(71.7,13.1)))*9173.7);vec2 many=cut<.3?vec2(1.):cut<.55?vec2(2.,1.):cut<.8?vec2(1.,3.):vec2(3.,2.);p*=many;size/=many;id=floor(p);vec2 f=min(fract(p),1.-fract(p))*size;float w=max(fwidth(g.x),fwidth(g.y)),t=fract(sin(dot(id,vec2(12.98,78.23)))*43758.5),seam=smoothstep(.05+w,.01,min(f.x,f.y))*min(1.,.09/max(w,.001));
vec3 c=(pOwn>4.5?vec3(.20,.045,.03):pOwn>3.5?min(pPaint,vec3(.05)):pPaint*pStuff.w)*(1.0+.16*t)*(.7+.7*mid.r);float r=smoothstep(.50,.70,mid.r*.45+wide.g*.35+fine.r*.2);c=mix(c,vec3(.13,.055,.028)*(.6+.8*fine.r),r*.8);c*=(1.-.42*seam)*(.5+.5*pStuff.z);c*=mix(1.,.55,smoothstep(.55,.75,texture2D(hideGrain,g*vec2(.02,.2)).r));diffuseColor.rgb=c;roughnessFactor=mix(clamp(pHow.x,.35,.9),.92,r);metalnessFactor=pStuff.x*.6*(1.-r);own_=pPaint*pStuff.y*2.4;
if(pOwn>.5&&pOwn<2.5){vec2 q=o_.zy*vec2(3.2,4.4),e=abs(fract(q)-.5);float on=step(.52,fract(sin(dot(floor(q),vec2(41.3,17.7)))*9173.1))*step(max(e.x,e.y*1.3),.3);own_+=vec3(1.,.62,.28)*on*2.6;}` });
  for (const { key, at, turn = 0, lean = 0, stands = false } of rows) { if (!made.has(key)) { const shape = told(bake(key, { size: undefined }).shape); made.set(key, { shape, low: new Box3().setFromBufferAttribute(shape.attributes.position).min.y }); } const { shape, low } = made.get(key), mesh = new Mesh(shape, stuff); mesh.position.set(at[0], at[1] + (stands ? -low * METRES + 0.05 : 0), at[2]); mesh.rotation.set(0, turn, lean); mesh.scale.setScalar(METRES); mesh.castShadow = mesh.receiveShadow = true; group.add(mesh); }
  return group;
};
