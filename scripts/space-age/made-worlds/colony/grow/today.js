/*! Open Historia — today's buildings of a colony, brought over to the made worlds: their shapes as they are, their walls of the world's own earth © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game yet: for the pictures of how colonies grow. Every shape comes from walk/city.js and human/furnish.js; only what they are made of is new, and the light is the made worlds'.
import { BufferAttribute, BufferGeometry, Color, DoubleSide, MeshLambertMaterial } from "three";
import { hash } from "../../../../../src/Game/Space/ground/land.js";
import { makeFurnished } from "../../../../../src/Game/Space/human/furnish.js";
import { fitted } from "../../../../../src/Game/Space/made/look.js";
import { domeParts, makeCity } from "../../../../../src/Game/Space/walk/city.js";
import { cityOf, plotMiddle } from "../../../../../src/Game/Space/walk/plan.js";
import { builder, KIND } from "../../../../../src/Game/Space/walk/shapes.js";

const SOIL = { dust: "#9a4a2c", sand: "#b9704a" }, RED = ["#a2603f", "#93543a", "#ad7050", "#86503a"].map((one) => new Color(one)), PALE = new Color("#e2d6c0"), OCHRE = new Color("#c98a3e"), RUST = new Color("#b8683a"), hue = new Color(), hsl = {};
const all_ = (work) => { let now; do now = work.next(); while (!now.done); return now.value; };
/** One quarter: { shape, trees, things }, its middle at 0, 0 (what comes out of files, `things`, still at `mid`). `keep(x, y, z)`: which of its triangles stay (by their middle). */
export const quarter = (what, { at = 0, open = false, grown = false, keep = null, floor = false } = {}) => {
  const city = cityOf({ plots: [{ at, what }], bars: { air: open ? 1 : 0, life: 0, water: 0, warmth: 0.6 }, towers: grown }), mid = plotMiddle(at), built = all_(makeCity(city, SOIL)), more = all_(makeFurnished(city, built.trees, SOIL)), pos = [], nor = [], col = [], stuff = [];
  for (const { at: own, shape } of [...built.parts, ...more.parts]) {
    if (own < 0) continue; const { position: p, normal: n, stuff: s } = shape.attributes, c = shape.attributes.tint || shape.attributes.color, index = shape.index.array;
    for (let k = 0; k < index.length; k += 3) {
      const [a, b, d] = [index[k], index[k + 1], index[k + 2]], kind = s.getX(a), y = Math.max(p.getY(a), p.getY(b), p.getY(d)), x = (p.getX(a) + p.getX(b) + p.getX(d)) / 3 - mid.x, z = (p.getZ(a) + p.getZ(b) + p.getZ(d)) / 3 - mid.z; if (!floor && y < 0.05) continue; if (keep && !keep(x, y, z)) continue;
      for (const i of [a, b, d]) {
        pos.push(p.getX(i) - mid.x, p.getY(i), p.getZ(i) - mid.z); nor.push(n.getX(i), n.getY(i), n.getZ(i)); stuff.push(s.getX(i), s.getY(i), s.getZ(i), s.getW(i)); hue.setRGB(c.getX(i), c.getY(i), c.getZ(i)); hue.getHSL(hsl);
        // (White walls become earth, white plates become lime, blue light becomes the warm light of the town.)
        if (kind === KIND.wall || (kind === KIND.printed && hsl.l > 0.12)) hue.copy(RED[Math.floor(s.getY(i) * 7.9) % 4]).multiplyScalar(0.92 + 0.2 * hash(Math.round(s.getY(i) * 99), 3, 7)); else if (kind === KIND.panel && hsl.s < 0.35 && hsl.l > 0.2) hue.lerp(PALE, 0.75).multiplyScalar(0.8); else if (kind === KIND.paint && hsl.s > 0.6 && hsl.h < 0.12) hue.copy(RUST); else if (hsl.h > 0.45 && hsl.h < 0.68 && hsl.s > 0.4 && kind !== KIND.solar) hue.copy(OCHRE);
        col.push(hue.r, hue.g, hue.b);
      }
    }
  }
  const g = new BufferGeometry(); for (const [name, list, many] of [["position", pos, 3], ["normal", nor, 3], ["color", col, 3], ["stuff", stuff, 4]]) g.setAttribute(name, new BufferAttribute(new Float32Array(list), many)); return { shape: g, mid, things: keep ? more.things.map((one) => ({ ...one, rows: one.rows.filter(({ at: [x, y, z] }) => keep(x - mid.x, y, z - mid.z)) })) : more.things, trees: built.trees.map((one) => ({ ...one, x: one.x - mid.x, z: one.z - mid.z })).filter((one) => !keep || keep(one.x, one.y, one.z)) };
};
/** The frame and the panes of a dome, 56 m from its middle to its wall and 46 high. */
export const domeShape = () => { const d = domeParts(cityOf({ plots: [{ at: 0, what: "homes" }], bars: { air: 0, life: 0 } })), c = d.frame.attributes.tint || d.frame.attributes.color, own = c.clone(); for (let n = 0; n < c.count; n += 1) { hue.setRGB(c.getX(n), c.getY(n), c.getZ(n)).lerp(PALE, 0.7); if (d.frame.attributes.stuff.getX(n) === KIND.printed) hue.copy(RED[0]); own.setXYZ(n, hue.r, hue.g, hue.b); } d.frame.setAttribute("color", own); return d; };

/** A covered way `long` metres along z from 0, `half` so wide to each side: pale arches on low walls of earth, panes between them, as over the town's own street. */
export const wayShape = (long, half = 4, high = 6.4) => {
  const b = builder(), pos = [], nor = [], luck = [], foot = 1.3, steps = 12, bays = Math.max(1, Math.round(long / 4.2)), on = (t, z, k = 1) => [-Math.cos(t * Math.PI) * half * k, foot + Math.sin(t * Math.PI) ** 0.8 * (high - foot) * k, z];
  for (const s of [-1, 1]) b.box(s * (half + 0.15), long / 2, 0.45, long / 2, -0.6, foot, KIND.wall === undefined ? 0 : KIND.printed, "#a2603f", { luck: 0.3 }).box(s * (half + 0.15), long / 2, 0.55, long / 2, foot, foot + 0.18, KIND.panel, "#e2d6c0");
  for (let n = 0; n <= bays; n += 1) { const z = (n / bays) * long; for (let k = 0; k < steps; k += 1) b.bar(on(k / steps, z), on((k + 1) / steps, z), 0.2, KIND.panel, "#e2d6c0", { sides: 6 }); if (n < bays) for (let k = 0; k < steps; k += 1) { const w = long / bays, q = [on(k / steps, z, 0.99), on((k + 1) / steps, z, 0.99), on((k + 1) / steps, z + w, 0.99), on(k / steps, z + w, 0.99)], a = ((k + 0.5) / steps) * Math.PI; for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(...q[i]); nor.push(-Math.cos(a), Math.sin(a), 0); luck.push(hash(n, k, 9)); } } }
  for (const t of [0.25, 0.5, 0.75]) b.bar(on(t, 0), on(t, long), 0.09, KIND.panel, "#e2d6c0", { sides: 5 });
  const g = new BufferGeometry(); for (const [name, list, many] of [["position", pos, 3], ["normal", nor, 3], ["luck", luck, 1]]) g.setAttribute(name, new BufferAttribute(new Float32Array(list), many)); const f = b.done(); f.setAttribute("color", f.attributes.color || f.attributes.tint); return { frame: f, glass: g };
};
/** What all of it is drawn with. `lit`: how strongly the windows glow. */
export const todayLook = (all, { lit = 0.5 } = {}) => {
  const look = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }); look.userData.lit = { value: lit }; look.userData.low = { value: new Color(0.62, 0.36, 0.22) }; look.userData.above = { value: new Color(0.20, 0.17, 0.20) }; look.userData.bank = { value: new Color(0.50, 0.205, 0.085) }; look.userData.bank2 = { value: new Color(0.62, 0.30, 0.14) }; look.onBeforeCompile = (s) => {
    s.uniforms.td_lit = look.userData.lit; for (const name of ["low", "above", "bank", "bank2"]) s.uniforms[`td_${name}`] = look.userData[name]; s.uniforms.td_grain = all.grain; s.uniforms.td_sun = all.toSun;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 stuff;varying vec4 vS;varying vec3 vP;varying vec3 vW;").replace("#include <project_vertex>", "#include <project_vertex>\nvS=stuff;vP=(modelMatrix*vec4(transformed,1.)).xyz;vW=normalize(mat3(modelMatrix)*objectNormal);\n#ifdef USE_INSTANCING\nvP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;vW=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*objectNormal);\n#endif");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec4 vS;varying vec3 vP;varying vec3 vW;uniform float td_lit;uniform vec3 td_low;uniform vec3 td_above;uniform vec3 td_bank;uniform vec3 td_bank2;uniform sampler2D td_grain;uniform vec3 td_sun;vec3 td_glow=vec3(0.);
float td_dice(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 td_sky(vec3 r){float h=clamp(r.y,0.,1.);vec3 c=mix(td_low,td_above,smoothstep(0.,.6,h));if(r.y<0.)c=vec3(.20,.085,.045);return c+vec3(1.,.62,.32)*pow(max(dot(r,td_sun),0.),24.)*1.2;}`).replace("#include <color_fragment>", `#include <color_fragment>
{float k=floor(vS.x+.5),luck=vS.y;vec2 q=vS.zw;vec3 look=normalize(vP-cameraPosition),N=normalize(vW);float off=length(vP-cameraPosition);vec2 g=abs(N.y)>.7?vP.xz:vec2(q.x,vP.y);vec4 wide=texture2D(td_grain,g*.021+luck),mid=texture2D(td_grain,g*.13+luck*3.),fine=texture2D(td_grain,g*.9);vec3 c=diffuseColor.rgb;float px=max(fwidth(vP.y),.001),run=texture2D(td_grain,vec2(g.x*.23,vP.y*.016)).r,foot=smoothstep(3.2,.0,vP.y+9.25*step(vP.y,-3.)+2.*(mid.r-.5));
if(k==0.||k==4.){float l=vP.y/.28,bead=sin(l*6.2832)*smoothstep(.24,.06,px);c*=1.+.14*bead;c*=.72+.34*mid.r+.30*(wide.r-.2)+.22*(fine.r-.5);c*=1.-.30*smoothstep(.48,.78,run);c=mix(c,vec3(.36,.15,.075),foot*.55);float joint=smoothstep(.06+px,.03,abs(fract(vP.y/3.4)-.5)*3.4)*step(.5,luck);c*=1.-.25*joint;}
if(k==1.||k==14.){vec2 p=q/vec2(2.4,1.7);vec2 f=abs(fract(p)-.5);float w=max(fwidth(p.x),fwidth(p.y)),s=max(smoothstep(.487-w,.495,f.x),smoothstep(.484-w,.494,f.y))*smoothstep(.5,.1,w);c*=.84+.18*td_dice(floor(p)+luck*37.)+.30*(mid.r-.5);if(N.y<.6)c*=1.-.45*s;c=mix(c,vec3(.42,.20,.11),clamp(.62*smoothstep(.46,.76,run)*step(N.y,.6)+foot*.6+smoothstep(.45,.85,N.y)*(.30+.7*(mid.r-.4)),0.,.8));}
if(k==2.){c*=.60+.5*mid.r;c=mix(c,vec3(.26,.11,.06),.5*smoothstep(.45,.7,fine.r*.5+mid.g*.5));c+=td_sky(reflect(look,N))*.16;}
if(k==3.||k==4.||k==11.||k==18.||k>100.){float hi=q.y<4.6&&k!=3.?4.6:3.4,y=q.y<4.6?q.y:q.y-4.6;vec2 cell=k==4.?vec2(3.1,hi):vec2(k==11.?6.:3.,hi),p=vec2(q.x,y),id=floor(p/cell);p-=id*cell;float r=td_dice(id+luck*91.);vec2 lo=k==4.?vec2(.78,1.0):vec2(.09,.32),up=k==4.?vec2(2.32,2.75):vec2(cell.x-.09,hi-.30);if(k==4.&&q.y<4.6)up.y=3.3;vec2 w=max(fwidth(q),vec2(.002)),a=smoothstep(lo-w*.5,lo+w*.5,p)*smoothstep(up+w*.5,up-w*.5,p);float in_=a.x*a.y*(k==4.?step(.16,r):1.);if(abs(N.y)>.6)in_=0.;
 // (A real opening: its sides stand back into the wall, the pane lies deep, behind it a dim room with its lamp.)
 vec3 T=normalize(cross(vec3(0.,1.,0.),N));vec2 slip=vec2(dot(look,T),look.y)/max(-dot(look,N),.25)*.34;vec2 pd=p+slip*vec2(-1.,1.);float deep=k==4.?step(lo.x,pd.x)*step(pd.x,up.x)*step(lo.y,pd.y)*step(pd.y,up.y):1.;float bar=step(abs(p.x-cell.x*.5),.045+w.x*.5)*step(w.x,.6);
 vec3 room=mix(vec3(.030,.022,.018),vec3(1.,.55,.22)*(.35+.65*r),step(.50,fract(r*7.3))*td_lit)*(.55+.45*smoothstep(up.y,lo.y,p.y));float fr=.05+.75*pow(1.-clamp(-dot(N,look),0.,1.),4.);vec3 pane=td_sky(reflect(look,N))*fr;
 if(k!=4.)c=vec3(.10,.075,.06);vec3 reveal=c*.42;c=mix(c,mix(reveal,vec3(.012),deep),in_);td_glow+=in_*deep*(1.-bar)*(room*(k==4.?1.:.55)+pane);}
if(k==13.){vec2 f=fract(q/vec2(.98,1.62)),e=min(f,1.-f)*vec2(.98,1.62);float w=max(fwidth(q.x),fwidth(q.y));float rim=smoothstep(.03+w,.02,min(e.x,e.y))*min(1.,.05/max(w,.03)+.15);c=mix(vec3(.010,.018,.055),vec3(.40,.36,.32),rim);c=mix(c,vec3(.34,.15,.08),.45*smoothstep(.40,.8,mid.r*.6+fine.r*.4));td_glow+=td_sky(reflect(look,N))*(.05+.5*pow(1.-clamp(abs(dot(N,look)),0.,1.),4.))*(1.-rim);}
if(k==5.||k==6.){vec2 f=abs(fract(g/(k==5.?1.2:4.))-.5);c=mix(c,vec3(.33,.17,.11),.55);c*=.72+.5*mid.r;c*=1.-.3*smoothstep(.47,.495,max(f.x,f.y))*smoothstep(160.,30.,off);}
if(k==7.){c=mix(vec3(.030,.052,.014),vec3(.085,.115,.030),mid.r*.6+fine.r*.6)*1.2;}
if(k==15.){float r_=abs(fract(g.x/1.4)-.5)*2.;c=mix(vec3(.09,.04,.025),vec3(.05,.11,.025)*(.6+fine.g),smoothstep(.8,.4,r_+.4*(fine.r-.5)));}
if(k==12.){c=vec3(.34,.145,.075)*(.62+.5*mid.r+.3*(fine.r-.5));}
if(k==20.){c=mix(td_bank,td_bank2,wide.r)*(.74+.34*mid.r+.3*(fine.r-.5));}
if(k==10.){c=vec3(.006,.030,.028);vec3 m=normalize(vec3((fine.rg-.5)*.10,1.).xzy);td_glow+=td_sky(reflect(look,m))*(.06+.8*pow(1.-clamp(-dot(m,look),0.,1.),4.));}
if(k==8.||k==19.||k==17.){td_glow+=vec3(1.,.62,.28)*(k==8.?1.6:.7)*(.4+td_lit);c=vec3(.3);}
diffuseColor.rgb=max(c,0.);}`).replace("#include <opaque_fragment>", "outgoingLight+=td_glow;\n#include <opaque_fragment>");
  }; look.customProgramCacheKey = () => "today"; fitted(look, all); return look;
};
/** The panes of domes and covered ways. */
export const paneLook = (all) => {
  const look = new MeshLambertMaterial({ color: "#dfe4da", side: DoubleSide, transparent: true, depthWrite: false, opacity: 1, forceSinglePass: true }); look.userData.low = { value: new Color(0.80, 0.55, 0.38) }; look.onBeforeCompile = (s) => {
    s.uniforms.td_sun = all.toSun; s.uniforms.td_low = look.userData.low; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float luck;varying float vL;varying vec3 vP;varying vec3 vW;").replace("#include <project_vertex>", "#include <project_vertex>\nvL=luck;vP=(modelMatrix*vec4(transformed,1.)).xyz;vW=normalize(mat3(modelMatrix)*objectNormal);\n#ifdef USE_INSTANCING\nvP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;vW=normalize(mat3(instanceMatrix)*objectNormal);\n#endif");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vL;varying vec3 vP;varying vec3 vW;uniform vec3 td_sun;uniform vec3 td_low;").replace("#include <opaque_fragment>", "{vec3 look=normalize(vP-cameraPosition),N=normalize(vW+(vec3(vL,fract(vL*7.),fract(vL*13.))-.5)*.05);N*=-sign(dot(N,look));float fr=pow(1.-clamp(-dot(N,look),0.,1.),3.);vec3 r=reflect(look,N);float sun_=pow(max(dot(r,td_sun),0.),260.);float far_=smoothstep(400.,1800.,length(vP-cameraPosition));diffuseColor.a=min(1.,mix(.07,.0,far_)+mix(.05,.03,far_)*vL+mix(.55,.28,far_)*fr+sun_*mix(.16,.05,far_));outgoingLight=mix(td_low*.7,td_low,fr)*(.8+.4*vL)+vec3(1.,.8,.55)*sun_*.8;}\n#include <opaque_fragment>");
  }; look.customProgramCacheKey = () => "today-pane"; fitted(look, all); return look;
};
