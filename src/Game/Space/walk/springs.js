/*! Open Historia — the stone and the water of hot springs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Chalk that hot water has laid down: ivory, in small ripples, and in folds like cloth where it falls from one pool into the next. Films of living things colour it amber and rust along the water.
// The water is clear and takes the red out of whatever lies under it, so a pool is the bluer the deeper it is; its surface only mirrors. It lies on whatever ground groundLook.js gives, and where that is green it stays green.
import { MeshStandardMaterial } from "three";
import { RILLS } from "../open/lines.js";
import { POOLS_SEEN, RIM } from "../open/springs.js";
import { FAR, GLINT, SKY } from "./air.js";
import { OVER } from "./stuff.js";

const swapped = (text, pairs) => pairs.reduce((all, [from, to]) => { if (!all.includes(from)) throw new Error(`The ground's look has changed: ${from}`); return all.replaceAll(from, to); }, text);
// From how far off the pools are drawn on the ground, because its points lie too far apart to hold them (open/springs.js evens), and from where a pool is too small to be seen by itself.
const HEAD = `float side_(vec3 n,vec3 to){return abs(dot(n,to));}
// Folds that hang down a wall: seen from both sides, drawn out along the way the water runs.
vec4 drapes_(vec3 p,vec2 g,vec3 w,float k,float drawn){vec4 a=texture2D(grain,vec2(g.y*k,p.y*k*drawn+.3)),b=texture2D(grain,vec2(g.x*k+.37,p.y*k*drawn));return mix(b,a,w.x/(w.x+w.z+1e-4));}`;
/** `c`: its colour, `lean`: how it leans, as groundLook.js has them; `vDry`: how high it lies over the water beside it; `vRill`: how many springs there are and how much of their land it is. */
const CHALK = `{vec3 grown=c;float px=length(fwidth(g)),aloft=smoothstep(90.,420.,off),wall=mix(smoothstep(.15,.40,steep),smoothstep(.07,.22,steep+.06*(mid.r-.5)),aloft),many_=vRill.x,theirs=vRill.y;vec3 side=pow(abs(vec3(dot(N,along),0.,dot(N,across))),vec3(3.));
  vec3 basin=vec3(99.,.5,.5);if(px<5.&&theirs>.02)basin=pool_(bent_());float rim=basin.x,painted=smoothstep(paint_.x,paint_.y,off)*theirs;
  float grainy=fine.r*.45+mid.r*.35+tiny.r*.2*some+.1*(1.-some),big=wide.r*.6+vast.r*.4;
  vec3 stone_=mix(vec3(.62,.545,.43),vec3(.82,.775,.69),smoothstep(.34,.66,grainy));stone_=mix(stone_,vec3(.50,.47,.41),.42*smoothstep(.52,.68,big));
  // Folds and threads of colour down the falls.
  float high_=smoothstep(50.,320.,off);vec3 swayed=vAt+vec3(0.,14.*(wide.g-.5)+5.*(mid.r-.5),0.);vec4 folds=drapes_(swayed,g,side,.23,.10),threads=drapes_(swayed+5.,g+3.,side,.9,.07);if(high_>0.){folds=mix(folds,drapes_(swayed,g+11.*(mid.gb-.5),side,.027,.33),high_);threads=mix(threads,drapes_(swayed+9.,g+4.*(fine.rg-.5),side,.083,.21),high_);}stone_=mix(stone_,mix(vec3(.46,.40,.31),vec3(.88,.84,.76),smoothstep(.33,.62,folds.r*.6+threads.r*.4)),wall);
  // Films of living things: thick where water runs warm over the stone, along a rim and down a wall.
  float runs=smoothstep(.40,.60,wide.g*.55+mid.b*.45),lip=exp(-max(rim-.25,0.)/.8)*theirs*smoothstep(4.,.8,px)*max(step(-.02,vDry),painted)*(1.+.7*aloft),film=runs*(lip*(.45+.75*fine.g)+wall*smoothstep(.46,.62,folds.g*.5+threads.b*.5)*(1.1+.9*aloft)+aloft*theirs*(1.-wall)*smoothstep(.50,.66,fine.r*.35+mid.r*.35+wide.b*.3)*.55);
  vec3 alive=mix(mix(vec3(.60,.33,.085),vec3(.66,.43,.17),aloft),mix(vec3(.33,.115,.035),vec3(.46,.23,.09),aloft),smoothstep(.40,.62,fine.b*.5+mix(tiny.r,threads.r,wall)*.5));stone_=mix(stone_,alive,clamp(film,0.,.9));
  // What the picture from space has there: ivory, and rust round its seas.
  float rusty=smoothstep(1.45,2.4,vHue.r/max(.02,vHue.b));stone_=mix(stone_,stone_*mix(vec3(1.),vec3(1.0,.66,.36),.9),rusty*(.35+.5*smoothstep(.38,.62,mid.g*.5+wide.r*.5)));
  float light_=mix(1.,grit.z,.35*(1.-wall));c=stone_*light_*(.80+.34*grainy);
  // Far off a wall is a streak of shade between two steps, and a pool a blue eye; here and there a rim lies too low to be seen from up there, and two are one.
  float share=clamp(.12+.86*many_,0.,1.),has=step(basin.y,share),fw=max(fwidth(rim),.05),low_=aloft*smoothstep(.44,.58,mid.b*.4+fine.g*.6),eye=has*mix(smoothstep(${(RIM * 0.8).toFixed(2)}-fw,${(RIM * 1.3).toFixed(2)}+fw,rim),1.,low_*.85),melt=smoothstep(1.6,4.6,px);
  vec3 blue_=mix(vec3(.030,.20,.27),vec3(.13,.45,.46),fract(basin.z*7.3+basin.y*3.1));blue_=mix(blue_,vec3(.30,.62,.58),exp(-max(rim-.5,0.)/1.1)*(1.-aloft*.35)*(1.-low_));float flock=share*(.18+.72*smoothstep(.40,.62,mid.g*.45+fine.r*.3+wide.r*.25));eye=mix(eye,flock,melt);float lies_=1.-smoothstep(.045,.16,steep+.10*(mid.g-.5));blue_=mix(blue_,vec3(.035,.20,.24),(.25+.6*basin.z)*smoothstep(1.2,5.,rim))*(.86+.4*(fine.r-.5));c=mix(c,mix(blue_,vec3(.055,.27,.31),melt),painted*eye*lies_*(1.-wall));
  // (From high up everything goes by three nets that lie aslant to each other, or one would see the same patch come again in rows. All of them come again after 10 km, as the ground's own metres do.)
  vec4 net1=texture2D(grain,vec2(dot(g,vec2(.0002,.0001)),dot(g,vec2(-.0001,.0002)))+.15),net2=texture2D(grain,vec2(dot(g,vec2(.0009,.0004)),dot(g,vec2(-.0004,.0009)))+.4),net3=texture2D(grain,vec2(dot(g,vec2(.0034,-.0021)),dot(g,vec2(.0021,.0034)))+.7);float runs_=net1.g*.34+net2.g*.36+mix(net3.r,mid.g,.35*smoothstep(3500.,900.,off))*.30;
  float pale_=smoothstep(.43,.57,net1.r*.4+net2.g*.4+mid.b*.2);c=mix(c,mix(mix(vHue,vec3(.45,.425,.36),.75*pale_)*1.5*mix(vec3(1.),vec3(.98,.70,.40),max(max(.8*smoothstep(.47,.60,net1.b*.42+net2.r*.40+net3.b*.18)*(1.-pale_),.6*wall),smoothstep(.395,.45,runs_)*share*theirs))*(.66+.34*net3.g+.30*net2.b),vec3(.045,.25,.30),share*theirs*(1.-wall)*mix(.05,.9,smoothstep(.45,.56,runs_))),smoothstep(900.,4200.,off));
  // Under water: less red the deeper it lies, and light that the ripples gather.
  float deep_=max(0.,-vDry);if(deep_>0.){c=mix(c,vec3(.74,.69,.60)*(.90+.2*(mid.r-.5)),.72*smoothstep(.0,.35,deep_));vec3 eat=exp(-vec3(1.9,.36,.27)*deep_*2.1);vec2 q=g*.17;float t1=texture2D(grain,q+vec2(seconds*.013,seconds*.009)).r,t2=texture2D(grain,q*1.31-vec2(seconds*.011,-seconds*.015)).g,net=pow(1.-min(1.,abs(t1+t2-1.)*4.2),3.)*exp(-deep_*.6)*smoothstep(70.,12.,off)*smoothstep(.04,.3,deep_);
    c=c*eat*(1.+.55*net)+vec3(.018,.20,.215)*(1.-exp(-deep_*1.1))*(1.-.6*smoothstep(3.,40.,deep_));}
  c*=1.-.22*smoothstep(.10,.0,vDry)*smoothstep(-.10,-.02,vDry);
  vec2 rip_=(fine.ba-.5)*.55*smoothstep(260.,20.,off)+(tiny.ba-.5)*.55*some*(1.-wall)+(mid.ba-.5)*.35;lean=mix(rip_*(1.-.8*smoothstep(0.,.3,deep_)),lean,smoothstep(.05,.5,grow));hangs_=(1.-grow)*wall;fold_=(folds.ba-.5)*1.5+(threads.ba-.5)*.8*smoothstep(60.,15.,off);
  damp_=max(lip*runs,smoothstep(.12,.0,vDry))*smoothstep(-.05,.0,vDry)*(1.-smoothstep(.05,.5,grow));c=mix(c,grown,smoothstep(.05,.5,grow));}`;
const HUE = "vec3(.60,.565,.475)", LEANS = "vec3 leans=(viewMatrix*vec4(-(along*lean.x+across*lean.y+juts*bare),0.)).xyz;", OWN = "attribute float dry;attribute vec2 broad;attribute vec3 near;attribute vec3 from;varying float vDry;varying vec3 vNear;varying vec2 vRill;flat varying vec3 vFrom;", PUT = "vDry=dry;vRill=broad;vNear=near;vFrom=from;";
/** The same ground as `material` (open/scene.js openStuff), of the stone of hot springs. `town`: it is groundLook.js groundStuff itself, round a city (springLand.js), which has no picture from space; and how far its pools go, in metres: further off they are drawn. */
export const chalked = (material, all, { town = 0 } = {}) => {
  const own = material.onBeforeCompile, key = material.customProgramCacheKey; material.onBeforeCompile = (s, renderer) => {
    own(s, renderer); s.vertexShader = swapped(s.vertexShader, town ? [["varying vec3 vAt,vOut;", `varying vec3 vAt,vOut;${OWN}`], ["vOut=normal;", `vOut=normal;${PUT}`]] : [["attribute vec3 hue;", `${OWN}attribute vec3 hue;`], ["vHue=hue;", `vHue=hue;${PUT}`]]);
    s.fragmentShader = swapped(s.fragmentShader, [["void main() {", `${town ? `const vec3 vHue=${HUE};` : ""}const vec2 paint_=vec2(${town ? `${town.toFixed(1)},${(town + 26).toFixed(1)}` : "170.,420."});varying float vDry;float hangs_=0.,damp_=0.;vec2 fold_=vec2(0.);${RILLS}${POOLS_SEEN}${HEAD}void main() {`]]);
    // (Its colour goes in last, and how it leans after the ground's own.)
    s.fragmentShader = swapped(s.fragmentShader, [[LEANS, `c=diffuseColor.rgb;${CHALK}diffuseColor.rgb=c;vec3 turned_=along*lean.x+across*lean.y;turned_=mix(turned_,(along*side_(N,across)+across*side_(N,along))*fold_.x+vec3(0.,fold_.y*.25,0.),hangs_);vec3 leans=(viewMatrix*vec4(-turned_,0.)).xyz;`], ["#include <roughnessmap_fragment>", "float roughnessFactor=mix(1.,.34,damp_);"]]);
  }; material.customProgramCacheKey = () => `${key()}-chalk${town ? "-town" : ""}`; return material;
};
/** The water of the springs and of the seas there: a clear skin that mirrors the sky, over a bed whose colour the ground has already (above); far from land it is deep and blue. */
export const springWater = (all) => {
  const m = new MeshStandardMaterial({ roughness: 0.06, metalness: 0, transparent: true, ...OVER });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float over;varying vec3 vAt;varying float vOver;").replace("#include <project_vertex>", "#include <project_vertex>\nvAt=(modelMatrix*vec4(transformed,1.)).xyz;vOver=over;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt;varying float vOver;uniform sampler2D grain;${SKY}${FAR}${GLINT}`)
      .replace("#include <color_fragment>", `float off=length(vAt-cameraPosition);vec2 g=vAt.xz;float sunk=smoothstep(1.6,14.,vOver);diffuseColor.rgb=mix(vec3(.03,.24,.27),vec3(.010,.085,.14),smoothstep(6.,90.,vOver));
        vec2 a=texture2D(grain,g*.13+vec2(seconds*.011,seconds*.007)).ba+texture2D(grain,g*.37-vec2(seconds*.015,-seconds*.011)).ba-1.,b=texture2D(grain,g*.0043+seconds*.0009).ba-.5;vec2 lean=a*.030*smoothstep(260.,8.,off)+a*.12*sunk*smoothstep(1800.,60.,off)+b*.08*sunk;vec3 leans=(viewMatrix*vec4(-lean.x,0.,-lean.y,0.)).xyz;`)
      .replace("#include <normal_fragment_maps>", "normal=normalize(normal+leans);").replace("#include <opaque_fragment>", `{vec3 v=normalize(vAt-cameraPosition),n=normalize(vec3(-lean.x,1.,-lean.y)),r=reflect(v,n);r.y=abs(r.y)+.002;float F=.02+.98*pow(1.-max(-dot(v,n),0.),5.),lit=clamp(reflectedLight.directDiffuse.g/max(1e-6,diffuseColor.g),0.,1.5);vec3 mirror=skyBare(normalize(r))+sunTint*glint(-v,g)*.16*step(.0,toSun.y);
        float body=sunk*.93;outgoingLight=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)*body*(1.-F)+mirror*F;diffuseColor.a=vOver<-.25?0.:1.-(1.-F)*(1.-body);outgoingLight/=max(diffuseColor.a,.02);}outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => "spring-water"; return m;
};
