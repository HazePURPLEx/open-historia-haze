/*! Open Historia — a dust storm on a made world, and lights that are seen through it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The world is drawn by shared numbers, and `air` has them go over to those of a storm and back: that of a picture of made/scene.js is here (`airOf`), the game's own is in inGame.js. Added are the walls of dust that run over the ground (runtime/space/age/weather.js), a veil before the sky, sand that flies past, and lights.
import { AdditiveBlending, BackSide, BufferAttribute, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, ShaderMaterial, SphereGeometry, Vector2, Vector3 } from "three";
import { BOW } from "../../../../runtime/space/age/weather.js";
import { AIR } from "../look.js";
import { hash, mix, rgb } from "../noise.js";

const vec = (c) => new Vector3(...c), END = "\n#include <colorspace_fragment>\n}";
const quad = () => { const g = new InstancedBufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
/** How far one sees while it blows, in metres; how many walls are drawn at once, and in how many skins each. */
const SEES = 24, WALLS = 8, LAYERS = 3, SAND = 1300, HIGH = "480.";
/** How strong the storm's own colours are in what it hides: over him, along the horizon, round the sun. */
export const DARK = Object.freeze({ top: 0.30, rim: 0.48, warm: 0.25 });
/** The air of a picture of scene.js, and its storm: { code: how a colour is seen through it (look.js AIR), bright: how much lighter its dust is drawn, 1 if it isn't said, set(strength, flash), again() }. */
export const airOf = ({ all, light }, dust) => {
  const { thick, top, rim, warm, sunlit } = all, was = { thick: thick.value.clone(), top: top.value.clone(), rim: rim.value.clone(), warm: warm.value.clone(), sunlit: sunlit.value.clone(), strong: light.intensity }, dark = (k) => vec(dust.map((v) => v * k)), to = { top: dark(DARK.top), rim: dark(DARK.rim), warm: dark(DARK.warm) };
  return {
    code: AIR,
    // (The haze goes over by how much of it there is, and not by how far one sees: else it would all come in the last second.)
    set(s, flash) { thick.value.x = mix(was.thick.x, 1 / SEES, s * s * s); thick.value.y = mix(was.thick.y, 1 / 1400, s); top.value.lerpVectors(was.top, to.top, s); rim.value.lerpVectors(was.rim, to.rim, s); warm.value.lerpVectors(was.warm, to.warm, s); sunlit.value.copy(was.sunlit).multiplyScalar(1 - 0.66 * s); light.intensity = was.strong * (1 - 0.72 * s) * (1 + flash * 0.8); },
    again() { was.strong = light.intensity; },
  };
};
/** `made`: { scene, all }, scene.js's or inGame.js's; `hue`: the dust's colour; `glows`: how many lights at the most; `air`: as airOf gives it. */
export const createStorm = ({ made, hue, glows = 120, air = airOf(made, rgb(hue)) }) => {
  const { all, scene } = made, AIR = air.code, held = [], dust = rgb(hue), goes = new Vector2(0, -1), put = (g, m, order, many = 1) => { const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = order; mesh.visible = false; held.push(g, m); scene.add(mesh); void many; return mesh; };
  const own = { much: { value: 0 }, flash: { value: 0 }, dust_: { value: vec(dust) }, goes_: { value: goes }, drift: { value: 0 } }, uniforms = { ...all, ...own };
  // The walls: each dust standing upright all round, as wide and deep as it is, its ends behind its middle, its upper edge torn by the same noise that shades it. The innermost skin is its lid, lower than the others. So one can go round it, and see it from behind and from above.
  const sheet = new PlaneGeometry(1, 1, 128, 14).translate(0.5, 0.5, 0), rows = new InstancedBufferGeometry(); rows.setAttribute("position", sheet.attributes.position); rows.setIndex(sheet.index); const many = WALLS * LAYERS, where = new InstancedBufferAttribute(new Float32Array(many * 4), 4), sized = new InstancedBufferAttribute(new Float32Array(many * 4), 4), own_ = new InstancedBufferAttribute(new Float32Array(many * 2), 2), ground = new InstancedBufferAttribute(new Float32Array(many), 1); for (const one of [where, sized, own_, ground]) one.setUsage(DynamicDrawUsage);
  rows.setAttribute("where", where); rows.setAttribute("sized", sized); rows.setAttribute("own_", own_); rows.setAttribute("ground_", ground); rows.instanceCount = 0;
  const wall = put(rows, new ShaderMaterial({
    transparent: true, depthWrite: false, side: 2, uniforms,
    // (`where`: the middle of its front, and which way it goes; `sized`: half its width, its depth, its height, its strength; `own_`: which skin of it, and a number of its own.)
    vertexShader: `attribute vec4 where,sized;attribute vec2 own_;attribute float ground_;varying vec2 vOn;varying vec3 vAt;varying vec3 vOwn;varying vec2 vOut;varying float vEnd;
// (Round a block with round corners, as evenly as its sides are long: from the middle of its back. Gives how far to the side, how far forwards, each -1 to 1.)
vec2 round_(float x,vec2 m){float h=m.x,D=m.y,d=x*(4.*h+2.*D);vec2 q=d<h?vec2(-d/h,-1.):d<h+D?vec2(-1.,-1.+2.*(d-h)/D):d<3.*h+D?vec2(-1.+(d-h-D)/h,1.):d<3.*h+2.*D?vec2(1.,1.-2.*(d-3.*h-D)/D):vec2(1.-(d-3.*h-2.*D)/h,-1.);vec2 k=pow(abs(q),vec2(3.2));return q/pow(k.x+k.y,1./3.2);}
void main(){float lid=step(1.5,own_.x),v=position.y,in_=mix(1.-.07*own_.x-.05*v,.9*(1.-smoothstep(.15,1.,v)),lid);vec2 q=round_(position.x,sized.xy);float s=q.x,c=q.y;float side=sized.x*s*in_,mid=sized.y*.5,on=mid*(c*in_-1.)-${BOW.toFixed(2)}*sized.x*s*s*in_*in_;vec2 w=vec2(where.z,where.w),l=vec2(w.y,-w.x),p=where.xy+w*on+l*side;vOut=normalize(w*c*abs(c)*sized.x+l*s*abs(s)*mid+1e-4);
vOwn=vec3(own_,sized.w);vEnd=abs(s);vOn=lid>.5?vec2(side,on):vec2(position.x*(4.*sized.x+2.*sized.y),v*HIGH_);vAt=vec3(p.x,ground_+mix(v*sized.z*1.35-.3*sized.z*(1.-v),sized.z*(min(v,.15)*4.+.14*smoothstep(.15,1.,v)-.25),lid)-900.*step(v,.001),p.y);gl_Position=projectionMatrix*viewMatrix*vec4(vAt,1.);}`.replace("HIGH_", HIGH),
    fragmentShader: `precision highp float;varying vec2 vOn;varying vec3 vAt;varying vec3 vOwn;varying vec2 vOut;varying float vEnd;uniform float drift,flash,much;uniform vec3 dust_;${AIR}
float heap(vec2 p){return texture2D(grain,p).r*.5+texture2D(grain,p*2.1+.3).g*.28+texture2D(grain,p*4.7+.7).r*.14+texture2D(grain,p*10.3+.1).g*.08;}
void main(){float lid=step(1.5,vOwn.x),y=lid>.5?.35:vOn.y/HIGH_;vec2 p=vec2(vOn.x*mix(.00024,.00042,lid)+vOwn.x*.37+vOwn.y*7.,vOn.y*mix(.00072,.00042,lid)-drift*.006*(1.+.2*vOwn.x)*(1.-lid));float n=heap(p),m=heap(p+vec2(.011,.017)),tear=heap(vec2(vOn.x*.00011+vOwn.x*.21+vOwn.y,.3))-.5;/* (Seen along its side its noise is drawn together into spikes: there it is a soft bank.) */float seen_=abs(dot(normalize(vAt.xz-eye.xz),normalize(vOut))),on=smoothstep(.15,.8,seen_),wide=mix(.28,.10,on);n=mix(.47,n,mix(.12,1.,on));m=mix(n,m,on);tear*=mix(.3,1.,on);float edge=.56-.07*vOwn.x+.9*(n-.45)+.35*tear-(.75+.8*tear)*smoothstep(.72,1.,vEnd);float off=length(vAt-eye),a=mix(smoothstep(edge+wide,edge-wide,y)*smoothstep(1.,.75,y)*smoothstep(.02,.28,seen_),smoothstep(1.,.8,vEnd)*smoothstep(.2,.5,n+.1),lid)*smoothstep(30.,420.,off)*smoothstep(.3,.5,vOwn.z)*(1.-smoothstep(.05,.6,much));if(a<.01)discard;
float lit=clamp(.55+(n-m)*7.,0.,1.);vec3 c=dust_*(sunlit*(.10+.34*lit)*mix(.45,1.15,smoothstep(0.,.55,y))*(.72+.5*max(0.,dot(vOut,toSun.xz)))+rim*.42);c+=dust_*flash*2.2*smoothstep(.45,.7,n);float far=smoothstep(200.,3600.,off);gl_FragColor=vec4(shown(mix(c,hazed(c,vAt),.55*far)),a);${END}`.replace("HIGH_", HIGH),
  }), 7);
  // The veil: what is further off than one sees, moving. (Low down it has the colour the ground fades into, or that would end in a line.)
  const veil = put(new SphereGeometry(46, 40, 24), new ShaderMaterial({
    transparent: true, depthWrite: false, side: BackSide, uniforms, vertexShader: "uniform vec3 eye;varying vec3 vWay;void main(){vWay=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+eye,1.);}",
    fragmentShader: `precision highp float;varying vec3 vWay;uniform float much,drift,flash;uniform vec3 dust_;uniform vec2 goes_;${AIR}void main(){vec3 w=normalize(vWay);float along=dot(w.xz,goes_),across=dot(w.xz,vec2(-goes_.y,goes_.x)),turn=atan(across,along);vec2 p=vec2(cos(turn)*.20-drift*.085,w.y*.55+sin(turn)*.10);float n=texture2D(grain,p).r*.6+texture2D(grain,p*vec2(2.3,3.1)-vec2(drift*.07,0.)).g*.4;vec3 c=dust_*mix(.20,.62,n)*mix(.75,1.15,smoothstep(-.2,.7,w.y))+dust_*pow(max(dot(w,toSun),0.),5.)*.55;c*=${(air.bright || 1).toFixed(2)};c=mix(hazed(vec3(0.),eye+normalize(vec3(w.x,.001,w.z))*900.),c,smoothstep(.0,.30,w.y));c+=dust_*flash*(1.2+2.*n);gl_FragColor=vec4(shown(c),much*(.93+.07*n)*smoothstep(-.55,-.12,w.y));${END}`,
  }), 6);
  // What flies past.
  const g = quad(), seeds = new Float32Array(SAND * 4); for (let k = 0; k < SAND * 4; k += 1) seeds[k] = hash(k, 19, 7); g.setAttribute("seed", new InstancedBufferAttribute(seeds, 4)); g.instanceCount = SAND;
  const sand = put(g, new ShaderMaterial({
    transparent: true, depthWrite: false, side: 2, uniforms,
    vertexShader: "attribute vec4 seed;uniform vec3 eye;uniform vec2 goes_;uniform float drift;varying vec2 vOn;varying float vMuch;void main(){vec3 room=vec3(30.,9.,30.);float own=.6+.8*seed.w;vec3 v_=vec3(goes_.x,-.05+.1*(seed.y-.5),goes_.y);vec3 p=seed.xyz*room+v_*drift*own+vec3(0.,sin(drift*.2+seed.w*40.)*.5,0.);p=mod(p-eye+room*.5,room)-room*.5;float off=length(p);vMuch=smoothstep(.5,.38,max(abs(p.x)/room.x,max(abs(p.y)/room.y,abs(p.z)/room.z)))*smoothstep(.6,2.,off)*(.3+.7*seed.w);p+=eye;vec3 v=normalize(p-eye),along=normalize(v_-v*dot(v_,v)+vec3(0.,1e-4,0.)),side=normalize(cross(along,v));float s=mix(.004,.013,seed.w)*(1.+off*.07);p+=side*position.x*s+along*position.y*s*mix(22.,50.,seed.x);vOn=position.xy;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}",
    fragmentShader: `precision highp float;varying vec2 vOn;varying float vMuch;uniform float much;uniform vec3 dust_;${AIR}void main(){float a=smoothstep(1.,0.,abs(vOn.x))*smoothstep(1.,.2,abs(vOn.y))*vMuch*much*.55;if(a<.004)discard;gl_FragColor=vec4(shown(dust_*1.15),a);${END}`,
  }), 9);
  // Lights: [x, y, z, wide, r, g, b, how high (0: round), how far the dust lets it through], as many as are told.
  const lamp = quad(), spot = new InstancedBufferAttribute(new Float32Array(glows * 4), 4), tone = new InstancedBufferAttribute(new Float32Array(glows * 4), 4), reach = new InstancedBufferAttribute(new Float32Array(glows), 1); for (const one of [spot, tone, reach]) one.setUsage(DynamicDrawUsage); lamp.setAttribute("spot", spot); lamp.setAttribute("tone", tone); lamp.setAttribute("reach", reach); lamp.instanceCount = 0;
  const lamps = put(lamp, new ShaderMaterial({
    transparent: true, depthWrite: false, side: 2, blending: AdditiveBlending, uniforms,
    vertexShader: "attribute vec4 spot,tone;attribute float reach;uniform vec3 eye;uniform float much;varying vec2 vOn;varying vec3 vTone;varying float vTall;void main(){vec3 v=spot.xyz-eye;float off=length(v);v/=max(off,.001);vec3 side=normalize(vec3(-v.z,0.,v.x)),up=tone.w>0.?vec3(0.,1.,0.):cross(side,v);vec3 p=spot.xyz+side*position.x*spot.w+up*position.y*(tone.w>0.?tone.w:spot.w)-v*(tone.w>0.?0.:min(3.,off*.3));vOn=position.xy;vTall=step(.001,tone.w);vTone=tone.rgb*mix(1.,exp(-off/reach),much)*(tone.w>0.?smoothstep(1.,9.,off):smoothstep(.3,3.,off/spot.w));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}",
    fragmentShader: `precision highp float;varying vec2 vOn;varying vec3 vTone;varying float vTall;${AIR}void main(){float d=length(vOn);float r=max(0.,1.-d);float round_=r*r*r*(.3+.7*r*r)+smoothstep(.16,.02,d)*.9,x=abs(vOn.x),tall=(exp(-x*x*9.)*.45+smoothstep(.16,0.,x))*smoothstep(1.,.35,abs(vOn.x))*smoothstep(1.,-.9,vOn.y)*smoothstep(-1.,-.975,vOn.y);float k=mix(round_,tall,vTall);if(k<.003)discard;gl_FragColor=vec4(shown(vTone*k),1.);${END}`,
  }), 12);
  let clock = 0, flash = 0, next = 9, struck = false;
  return {
    /** `strength`: how hard it blows here, 0 to 1; `walls`: outside.js's, the nearest first, each with `y`, how high the ground lies there; `wind`: { x, z }, which way it blows here; `still`: lightning is only heard; gives whether lightning has just struck. */
    step(dt, strength, walls, wind, still = false) {
      goes.set(wind.x, wind.z);
      clock += dt; own.drift.value += dt * (4 + 20 * strength); own.much.value = strength; struck = false; const s = strength;
      if (s > 0.9) { next -= dt; if (next <= 0) { flash = still ? 0 : 1; struck = true; next = 9 + 13 * Math.random(); } } flash *= Math.exp(-dt * 4.5); own.flash.value = flash * (0.55 + 0.45 * Math.cos(clock * 46) ** 2); air.set(s, flash);
      { let at = 0; const shown = walls.slice(0, WALLS).reverse(); for (const one of shown) for (let n = LAYERS - 1; n >= 0; n -= 1) { where.array.set([one.x, one.z, one.wx, one.wz], at * 4); sized.array.set([one.half, one.deep, 300 + Math.min(420, one.half * 0.07), one.strong], at * 4); own_.array.set([n, one.own], at * 2); ground.array[at] = one.y; at += 1; } rows.instanceCount = at; wall.visible = at > 0 && strength < 0.995; for (const one of [where, sized, own_, ground]) one.needsUpdate = true; }
      veil.visible = sand.visible = s > 0.004; return struck;
    },
    lights(list) { const many = Math.min(glows, list.length); for (let n = 0; n < many; n += 1) { const [x, y, z, wide, r, g_, b, tall = 0, through = 45] = list[n]; spot.array.set([x, y, z, wide], n * 4); tone.array.set([r, g_, b, tall], n * 4); reach.array[n] = through; } lamp.instanceCount = many; lamps.visible = many > 0; for (const one of [spot, tone, reach]) one.needsUpdate = true; },
    /** (After `graphics` the sun's light is another.) */ again: () => air.again(), meshes: [wall, veil, sand, lamps],
    dispose() { for (const mesh of [wall, veil, sand, lamps]) mesh.removeFromParent(); for (const one of held) one.dispose(); sheet.dispose(); },
  };
};
export { SEES };
