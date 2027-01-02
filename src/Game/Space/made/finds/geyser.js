/*! Open Historia — geysers on a world without air, and the ice they break © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everything follows from how long ago it broke out and how long ago that was over (runtime/space/age/geysers.js): nothing is kept from one picture to the next. Without air nothing billows: every grain flies its own arc and falls back.
import { InstancedBufferAttribute, Mesh, ShaderMaterial, Vector3 } from "three";
import { AIR } from "../look.js";
import { hash } from "../noise.js";
import { END, quad } from "./glows.js";
import { platesOf } from "./plates.js";

const GRAINS = 2200, HIGH = 150, /* (In a picture of the page an hour there is a minute.) */ MINUTE = 60;
/** `made`: as in onMade.js; `pull`: how hard the world pulls; `ice`: the surface of the ice (a texture: how white it is, coarse and fine, how rough; beside it how it leans); `mouths`: iceLay.js's; `hole`: { x, z, y }, `HOLE`'s numbers. Gives { step(states, ice), dispose }. */
export const createGeysers = ({ made, pull, ice, mouths, hole, sized }) => {
  const { all, scene } = made, held = [], speed = Math.sqrt(2 * pull * HIGH), flies = (2 * speed) / pull;
  const g = quad(), seeds = new Float32Array(GRAINS * 4); for (let n = 0; n < GRAINS * 4; n += 1) seeds[n] = hash(n, 23, 5); g.setAttribute("seed", new InstancedBufferAttribute(seeds, 4)); g.instanceCount = GRAINS; held.push(g);
  const sprays = mouths.map((at, n) => {
    const own = { spot: { value: new Vector3(at.x, at.y, at.z) }, since: { value: 0 }, over: { value: 1 }, size_: { value: n ? 0.55 + 0.35 * hash(n, 1, 9) : 1 } }, look = new ShaderMaterial({
      transparent: true, depthWrite: false, side: 2, uniforms: { ...all, ...own },
      // (`seed.x` is where in its flight a grain is. It is there only if the geyser already blew when it left, and still did.)
      vertexShader: `attribute vec4 seed;uniform vec3 eye,spot;uniform float seconds,since,over,size_;varying vec2 vOn;varying vec3 vAt;varying float vMuch,vOwn;
void main(){float low=step(.72,seed.w),T=${flies.toFixed(2)}*sqrt(size_)*mix(1.,.34,low),age=fract(seed.x+seconds/T)*T,born=since-age;float there=step(0.,born)*step(over,age);float a=seed.y*6.2832,lean=mix(.035+.085*seed.z*seed.z,.20+.25*seed.z,low),v0=${speed.toFixed(2)}*sqrt(size_)*mix(.72+.28*seed.w,.34,low)*smoothstep(0.,1.5,born+.3);vec3 w=vec3(cos(a)*lean,1.,sin(a)*lean)*v0,p=spot+w*age+vec3(0.,-.5*${pull.toFixed(2)}*age*age,0.),v=w-vec3(0.,${pull.toFixed(2)}*age,0.);
float t=age/T,big=(.7+10.*t+3.*seed.z)*mix(1.,.5,low)*(.5+.5*size_);vec3 to=p-eye;float off=length(to);to/=max(off,.01);vec3 up=normalize(v-to*dot(v,to)+vec3(0.,1e-3,0.)),side=normalize(cross(up,to));float fast=clamp(length(v)*.06,0.,2.2);vOn=position.xy;vAt=p+side*position.x*big*.5+up*position.y*big*(.5+fast);vMuch=there*smoothstep(0.,.03,t)*smoothstep(1.,.72,t)*mix(.30,.075,t)*smoothstep(.5,7.,off);vOwn=seed.w;gl_Position=vMuch>0.?projectionMatrix*viewMatrix*vec4(vAt,1.):vec4(2.,2.,2.,1.);}`,
      fragmentShader: `precision highp float;varying vec2 vOn;varying vec3 vAt;varying float vMuch,vOwn;${AIR}void main(){float d=length(vOn),n=texture2D(grain,vOn*.16+vOwn*7.).r;float a=smoothstep(1.,.1,d+.9*(n-.5))*vMuch;if(a<.004)discard;float through=pow(max(dot(normalize(vAt-eye),toSun),0.),6.);vec3 c=vec3(.80,.90,1.)*sunlit*(.16+.16*n+.55*through)+vec3(.10,.17,.22);gl_FragColor=vec4(shown(c),a);${END}`,
    }), mesh = new Mesh(g, look); mesh.frustumCulled = false; mesh.renderOrder = 8; mesh.visible = false; scene.add(mesh); held.push(look); return { mesh, own };
  });
  // The ice: plates that lie close together, thrown up when it breaks, and small again in their places as it grows over.
  const sheet = platesOf(sized.wide + 0.5, 0.55, 64), cover = { broke: { value: 0 }, whole: { value: 1 }, iceOn: { value: ice } }; held.push(sheet);
  const sheetLook = new ShaderMaterial({
    transparent: true, depthWrite: false, side: 2, uniforms: { ...all, ...cover },
    vertexShader: `attribute vec4 of;uniform float broke,whole;varying vec3 vAt,vNor,vOwn;varying vec2 vOn;varying float vEdge;
void main(){vec3 p=position,n=normal;float own=of.z;vec2 mid=of.xy;if(broke>0.){/* (Each plate flies off, turning, and falls outside or back in.) */float t=broke,r=length(mid),k=1.-smoothstep(0.,${(sized.wide * 1.1).toFixed(1)},r);vec2 out_=mid/max(r,.1);vec3 v=vec3(out_*(2.5+7.*own),0.).xzy;v.y=10.+20.*k*(.5+own)+6.*own;vec3 axis=normalize(vec3(out_.y+.2,own-.5,-out_.x));float a=t*(1.2+3.4*fract(own*7.3)),c=cos(a),s=sin(a);p.xz-=mid;p*=mix(1.,.72,min(1.,t));p=p*c+cross(axis,p)*s+axis*dot(axis,p)*(1.-c);n=n*c+cross(axis,n)*s+axis*dot(axis,n)*(1.-c);p.xz+=mid;p+=v*t;p.y-=.5*${pull.toFixed(2)}*t*t;}else{/* (It grows from the edge inwards.) */float k=smoothstep(0.,.5,whole-.5*(1.-length(mid)/${sized.wide.toFixed(1)}));p.xz=mid+(p.xz-mid)*k;p.y*=k;}
vec4 w=modelMatrix*vec4(p,1.);vAt=w.xyz;vNor=n;vOn=position.xz;vOwn=vec3(own,0.,0.);vEdge=of.w;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `precision highp float;varying vec3 vAt,vNor,vOwn;varying vec2 vOn;varying float vEdge;uniform sampler2D iceOn;uniform float broke;${AIR}
vec3 pic(vec2 p){p=fract(p);vec2 q=vec2((p.x*.996+.002)*.5,p.y);return textureGrad(iceOn,q,dFdx(vOn)*vec2(.045,.09),dFdy(vOn)*vec2(.045,.09)).rgb;}vec2 leans(vec2 p){p=fract(p);return textureGrad(iceOn,vec2(.5+(p.x*.996+.002)*.5,p.y),dFdx(vOn)*vec2(.045,.09),dFdy(vOn)*vec2(.045,.09)).rg-.5;}
void main(){vec3 way=normalize(vAt-eye),n=normalize(vNor);/* (Whole, it has no sides, and no lower skin of its own.) */if(broke<=0.&&n.y<.5)discard;vec2 on=vOn*.09;/* (Three sizes of the same picture, turned, so that it doesn't show that it repeats.) */vec3 a=pic(on),wide_=pic(on.yx*.23+.17),other=pic(vec2(.8*on.x+.6*on.y,.8*on.y-.6*on.x)*.61+.4);a.r=clamp(mix(a.r,other.r,smoothstep(.15,.5,wide_.g))*(.45+1.1*wide_.r),0.,1.);float fine=pic(on.yx*3.7+.3).g;if(abs(n.y)>.5){vec2 l=leans(on)*.5;n=normalize(n+vec3(l.x,0.,-l.y));}if(dot(n,way)>0.)n=-n;
float crack=1.-smoothstep(.04+.5*fine*fine,.10+.9*a.r,vEdge+.05),white=clamp(a.r*.95+.35*fine*a.r+crack*(.25+.55*fine),0.,1.),facing=max(-dot(n,way),0.),f=.04+.96*pow(1.-facing,5.),day=max(dot(n,toSun),0.);
vec3 back=reflect(way,n),c=mix(vec3(.05,.19,.25),vec3(.80,.90,.94),white)*(sunlit*(.05+.30*day)+vec3(.05,.08,.10));float glint=pow(max(dot(back,toSun),0.),mix(500.,60.,white));c+=sunlit*glint*(1.-.8*white)*1.4;c+=f*vec3(.05,.07,.09);float al=clamp(.24+.74*white+f*.6+glint,0.,1.);al=mix(al,1.,step(.001,broke)*.35);gl_FragColor=vec4(shown(hazed(c,vAt)),al);${END}`,
  }); held.push(sheetLook); const lid = new Mesh(sheet, sheetLook); lid.position.set(hole.x, hole.y - sized.ice, hole.z); lid.frustumCulled = false; lid.renderOrder = 6; scene.add(lid);
  return {
    lid, sprays,
    /** `states`: geysersOn's `at` of each mouth, in its order; `now`: iceOuting.js iceAt's. */
    step(states, now) { states.forEach(({ since, ended }, n) => { const { mesh, own } = sprays[n], s = since * MINUTE, e = ended * MINUTE; own.since.value = s; own.over.value = Math.max(0, e); mesh.visible = e < flies; }); const t = states[0].since * MINUTE; cover.broke.value = now.open ? Math.max(0.001, t) : 0; cover.whole.value = now.whole; lid.visible = !now.open || t < 12; },
    dispose() { lid.removeFromParent(); for (const { mesh } of sprays) mesh.removeFromParent(); for (const one of held) one.dispose(); },
  };
};
