/*! Open Historia — how bare ground and rock look from a metre away to the horizon © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Sand lies in the hollows and blows into ripples, stones and crusts show where it is thin, layers of rock show where it is steep. Everything is worked out
// from the place and the slope, so one look serves any net of points, near or far, of any world: its colours come from ground/soils.js. Near him lie
// photographed sand, crust and gravel (scans.js), each where it belongs, and photographed rock where it is steep and on every stone.
import { Color, CustomBlending, MeshStandardMaterial, Vector4 } from "three";
import { coldOf, mix, step } from "../ground/land.js";
import { FAR, SKY } from "./air.js";
import { CLEAR, COLD_NIGHT, FROZEN } from "./ice.js";
import { BURNT, HOT } from "./lava.js";
import { scans } from "./scans.js";
import { noWoods } from "./woods.js";
import { OVER, RIM } from "./stuff.js";

/** The photographs of the ground (scans.js) as GLSL asks for them: `scan`, `strewn`. Needs `uniform sampler2DArray scans`. */
export const SCANNED = `// One of the photographs, k times to a metre: how it leans, how light it is (1: like the rest of it), how high. gx and gy: how far on the next point is.
vec4 told(vec4 s){return vec4((s.xy-.5)*4.,s.z*2.5,s.w);}
vec4 scan(vec2 g,vec2 gx,vec2 gy,float k,float n){return told(textureGrad(scans,vec3(g*k,n),gx*k,gy*k));}
// The same laid down twice, turned, and now the one on top and now the other, so that nobody sees it come again.
vec4 strewn(vec2 g,vec2 gx,vec2 gy,float k,float n,float luck){const mat2 T=mat2(-.6,.8,-.8,-.6);vec4 a=vec4(0.,0.,1.,.5),b=a;if(luck<.58)a=scan(g,gx,gy,k,n);if(luck>.42){b=scan(T*g,T*gx,T*gy,k,n);b.xy=b.xy*T;}return mix(a,b,smoothstep(.42,.58,luck+(b.w-a.w)*.3*(1.-abs(luck-.5)*12.5)*step(abs(luck-.5),.08)));}
`;
const HEAD = `varying vec3 vAt,vOut;uniform sampler2D grain;uniform sampler2DArray scans;uniform vec3 dust,sand,rust,cliff,moss,olive,leaf,beach;uniform float sea,life,snow;uniform sampler2D woods;uniform vec4 woodsAt;${SKY}${FAR}
float layers(vec3 p,float w){float y=p.y+16.*(texture2D(grain,p.xz*.0019).r-.5)+5.*(texture2D(grain,p.xz*.0083).g-.5)+w*.9;return .68*smoothstep(.3,.7,texture2D(grain,vec2(y*.031,.37)).r)+.32*smoothstep(.35,.65,texture2D(grain,vec2(y*.137,.71)).r);}
// The rock of a hillside, for worlds whose soil says how it is built (ground/soils.js hills). 'beds': how much of it lies in beds, how thin they are, and which way they lean (x, z); 'worn': how deep it is cut by gullies, how much fallen stuff lies on it, how much of it dust has buried, and where in the pile of beds this world begins.
uniform vec4 beds,worn;
// (Asked along the slope, for the two nearest of sixteen ways a slope can face, one of even number and one of odd: each changes only where the other alone is seen, so no line shows there.)
// (First ways(), once for all that is asked: Windows' compiler writes it out as often as it is called. All of it is only asked for where rock shows, so how far on the next point of the picture is
// (qx, qy) has to be told: within a branch a graphics card doesn't know.)
vec4 ways_=vec4(0.);vec3 between_=vec3(0.);void ways(float way_){float e=2.*floor(way_*.5+.5);vec2 i=vec2(e,2.*floor(way_*.5)+1.),a=i*.392699;ways_=vec4(cos(a),sin(a));between_=vec3(mod(i,16.)*.37,smoothstep(.25,.75,abs(way_-e)));}
vec2 lies_(vec3 p,float a,float b){return p.z*ways_.xy-p.x*ways_.zw+14.*(a-.5)+4.*(b-.5);}vec2 aside_(vec3 p,vec3 qx,vec3 qy){return lies_(p,textureGrad(grain,p.xz*.0031+.2,qx.xz*.0031,qy.xz*.0031).g,textureGrad(grain,p.zx*.019+p.y*.011,qx.zx*.019+qx.y*.011,qy.zx*.019+qy.y*.011).r);}
// ('u': how far along the slope, for each of the two ways; 'x' and 'y': how far on the next points are, along it and up.)
float runs(vec2 u,float up,vec4 x,vec4 y,float k,float q){u=u*k+between_.xy;float a=0.,b=0.;if(between_.z<1.)a=textureGrad(grain,vec2(u.x,up*k*q),vec2(x.x,x.z*q)*k,vec2(y.x,y.z*q)*k).r;if(between_.z>0.)b=textureGrad(grain,vec2(u.y,up*k*q),vec2(x.y,x.z*q)*k,vec2(y.y,y.z*q)*k).r;return mix(a,b,between_.z);}
vec2 bedded(float y,float px,vec2 on){on*=beds.y;float a=textureGrad(grain,vec2(y*.0037*beds.y+worn.w,.21),vec2(on.x*.0037,0.),vec2(on.y*.0037,0.)).r,b=textureGrad(grain,vec2(y*.016*beds.y+worn.w,.53),vec2(on.x*.016,0.),vec2(on.y*.016,0.)).g,c=.5,sharp=smoothstep(3.,.7,px*beds.y);if(sharp>0.)c=mix(.5,textureGrad(grain,vec2(y*.083*beds.y,.83),vec2(on.x*.083,0.),vec2(on.y*.083,0.)).r,sharp);return vec2(smoothstep(.40,.60,a*.55+b*.45),c);}
${SCANNED}// Rock, or another of them (n), seen from each of three sides. side: how much of each; into lean goes how it leans, in the scene's own directions.
vec2 rocky(vec3 q,vec3 qx,vec3 qy,vec3 side,vec3 along,vec3 across,float k,float n,out vec3 lean){vec4 x=vec4(0.,0.,1.,.5),y=x,z=x;if(side.x>.03)x=scan(q.zy,qx.zy,qy.zy,k,n);if(side.y>.03)y=scan(q.xz,qx.xz,qy.xz,k,n);if(side.z>.03)z=scan(q.xy,qx.xy,qy.xy,k,n);lean=side.x*(across*x.x+vec3(0.,x.y,0.))+side.y*(along*y.x+across*y.y)+side.z*(along*z.x+vec3(0.,z.y,0.));return x.zw*side.x+y.zw*side.y+z.zw*side.z;}`;
// Where water stands beside it: moss in cushions on the humps, black mud lower down, wet where the water was a moment ago, and a rim of slime along it.
const BOG = `{vec3 rock_=c;float up_=vDry+.30*(fine.r-.5)+.10*(tiny.r-.5),cushion=smoothstep(.32,.68,fine.g*.6+tiny.g*.4);float peat=smoothstep(.52,.38,mid.r*.5+fine.r*.5),flower=smoothstep(.50,.60,mid.b*.55+fine.b*.45)*smoothstep(.3,.8,up_);c=mix(c,beach*1.5*(.6+.7*tiny.g),peat*.6*(1.-cushion*.6));c=mix(c,olive*(.45+.8*tiny.g)*(.6+.8*cushion),flower*.85);c*=.50+.85*cushion*smoothstep(.2,.7,up_);c=mix(c,moss*(.35+.9*tiny.g)*(.55+.9*fine.r),.62*(1.-flower)*(1.-peat*.7));float mud=1.-smoothstep(.10,.48,up_);c=mix(c,beach*(.55+.8*tiny.r),mud*.92);float slime=smoothstep(-.12,.02,up_)*smoothstep(.30,.10,up_)*smoothstep(.42,.62,mid.g*.5+fine.b*.5);c=mix(c,leaf*(.45+.7*tiny.g),slime*.8);wet_=max(1.-smoothstep(.02,.42,up_),.62*smoothstep(.50,.62,fine.b*.6+tiny.r*.4)*(1.-cushion));wet_*=1.-.5*slime;lit_=smoothstep(-.05,.03,up_)*smoothstep(.15,.05,up_)*(.25+.75*smoothstep(.45,.62,mid.r*.5+fine.g*.5))*(.35+.65*smoothstep(.42,.6,tiny.b));c=mix(c,rock_,bare);wet_*=1.-bare;}`;
const rgb = (hex) => ({ value: new Color(hex) });
/** `soil`: soilOf(place); `sea`: how high the water stands, in metres. */
export const lookOf = (soil, bars, sea, heightOfSnow) => ({ dust: rgb(soil.dust), sand: rgb(soil.sand), rust: rgb(soil.rust), cliff: rgb(soil.cliff), moss: rgb(soil.moss), olive: rgb(soil.olive), leaf: rgb(soil.leaf), beach: rgb(soil.beach), ...noWoods(), sea: { value: sea }, life: { value: bars.life }, beds: { value: new Vector4(...(soil.hills?.beds || [-1, 1, 0, 0])) }, worn: { value: new Vector4(...(soil.hills?.worn || [0, 0, 0, 0])) }, snow: { value: bars.water > 0.1 ? heightOfSnow(mix(0.9, 2.9, step(-30, 14, coldOf(bars)))) : 9999 } });

/** The ground. `bog`: a drowned land (open/bog.js), by the colour of what glows along its water; each point with `dry`: how high it lies over the water beside it. `more`: GLSL put in before anything else, and what it asks for (the pieces of open ground slide into each other there). `rim`: as in stuff.js. `trodden`: a picture of how hard the ground is trodden, with `troddenAt`: its middle and how much of it a metre is (bare.js). */
export const groundStuff = (all, look, { vertex = "", head = "", uniforms = {}, key = "", rim = null, bog = false, lava = false, ice = false, trodden = null, troddenAt = null } = {}) => {
  const m = new MeshStandardMaterial({ roughness: 1, ...(rim ? OVER : {}) });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all, look, uniforms, { scans }, rim ? { rim } : {}, bog ? { shine: rgb(bog) } : {}, trodden ? { trodden, troddenAt } : {}); s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt,vOut;${head}${bog ? "attribute float dry;varying float vDry;" : ""}`).replace("#include <begin_vertex>", `#include <begin_vertex>\nvOut=normal;${bog ? "vDry=dry;" : ""}${vertex}`).replace("#include <project_vertex>", "#include <project_vertex>\nvAt=(modelMatrix*vec4(transformed,1.)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\n${HEAD}${rim ? RIM : ""}${bog ? "varying float vDry;float wet_=0.,lit_=0.;uniform vec3 shine;" : ""}${lava || ice ? HOT : ""}${ice ? "float ice_=0.,wall_=0.;vec3 clear_=vec3(0.),face_=vec3(0.);" : ""}${trodden ? "uniform sampler2D trodden;uniform vec3 troddenAt;" : ""}`)
      .replace("#include <color_fragment>", `vec2 g=vAt.xz;vec3 along=vec3(1.,0.,0.),across=vec3(0.,0.,1.);vec2 gx=dFdx(g),gy=dFdy(g);float off=length(vAt-cameraPosition),close=smoothstep(7.,1.5,off),some=smoothstep(150.,20.,off),afield=smoothstep(12.,60.,off);
      vec4 tiny=texture2D(grain,g*.9),fine=texture2D(grain,g*.17+.3),mid=texture2D(grain,g*.021+.1),wide=texture2D(grain,g*.0031+.6),vast=texture2D(grain,g*.00043+.2);
      vec3 N=normalize(vOut);float steep=1.-N.y,loose=smoothstep(.34,.66,wide.r*.45+mid.r*.35+vast.r*.2)*smoothstep(.16,.03,steep);
      // (A bank between two steps can be steeper than its points know: there it is rock, or its grain would be drawn out into stripes.)
      ${ice ? "steep=max(steep,.8-.8*abs(normalize(cross(dFdx(vAt),dFdy(vAt))).y));" : ""}
      // What lies there, up close: sand in the hollows, a crust with small stones between, gravel in patches and below what is steep. Where two meet, the higher grains of one stand out of the other.
      float luck=texture2D(grain,g*.13+.55).g,patch_=smoothstep(.47,.66,texture2D(grain,g*.0123+.7).r*.62+mid.g*.23+fine.b*.15+steep*.6);vec4 sandy=vec4(0.,0.,1.,.5),crusty=sandy,stony=sandy;if(off<220.){if(loose>.05)sandy=strewn(g,gx,gy,.4,0.,luck);if(loose<.95)crusty=strewn(g,gx,gy,.4,1.,luck);if(patch_>.05)stony=strewn(g,gx,gy,.5,2.,luck);}
      // (That is seen from close by. From high up they run into each other, or the land would be blotched in two colours.)
      vec3 much=vec3(sandy.w*.3+loose*1.15,crusty.w*.5+(1.-loose)*.95,stony.w*.95+patch_*1.05-.35-.25*loose);much=max(much-max(much.x,max(much.y,much.z))+mix(.24,1.3,smoothstep(40.,420.,off)),0.);much/=much.x+much.y+much.z;
      vec4 grit=sandy*much.x+crusty*much.y+stony*much.z;vec2 lies=sandy.xy*1.5*much.x+crusty.xy*1.1*much.y+stony.xy*.9*much.z;
      if(close>0.){vec4 s=scan(g,gx,gy,1.7,0.);grit.z*=mix(1.,s.z,.9*close);lies+=s.xy*1.8*close;}
      // (Further off the grains run together. What he sees there is larger: the stones and cracks of a few steps, then of a field.)
      float steps=smoothstep(4.,16.,off)*smoothstep(150.,60.,off),field_=smoothstep(35.,90.,off)*smoothstep(900.,400.,off);
      if(steps>0.){vec4 s=strewn(g,gx,gy,.0625,1.,luck);grit.z*=mix(1.,s.z,.9*steps);lies+=s.xy*1.6*steps;}
      if(field_>0.){vec4 s=strewn(g,gx,gy,.015,1.,mid.b);grit.z*=mix(1.,s.z,.7*field_);lies+=s.xy*1.3*field_;}
      ${trodden ? "float hard=texture2D(trodden,(g-troddenAt.xy)*troddenAt.z+.5).r;hard=smoothstep(.22,.62,hard+.5*(fine.r-.5)+.25*(tiny.g-.5));lies*=1.-.45*hard;grit.z=mix(grit.z,1.,.35*hard)*(1.-.24*hard);loose*=1.-hard;much=mix(much,vec3(.3,.7,0.),.8*hard);" : ""}
      // Sand, crust, and rock in layers.
      vec3 crust=mix(dust,rust,smoothstep(.45,.75,mid.g*.5+wide.g*.5)*.6)*(.78+.20*fine.r+.12*(tiny.r-.5)*afield);vec3 fill=mix(dust,sand,.72)*(.86+.16*fine.g+.10*(mid.r-.5));vec3 pebble=mix(mix(cliff,dust,.35),sand,smoothstep(.5,1.7,stony.z+.6*(fine.g-.5)))*.92*mix(.72,1.,smoothstep(.2,.55,stony.w));
      vec3 c=(fill*much.x+mix(crust,mix(cliff,sand,.6)*.8,smoothstep(1.5,2.3,crusty.z)*.6)*much.y+pebble*much.z)*grit.z;
      float bare=smoothstep(.09,.24,steep+${ice ? ".02" : ".10"}*(fine.r-.5)+.05*(mid.r-.5));vec3 juts=vec3(0.);
      vec3 stone=vec3(0.),ribs=vec3(0.);float buried=0.,far_=0.;
      if(beds.x<0.){float bands=layers(vAt,mid.r);stone=mix(cliff*.62,mix(cliff,sand,.38)*1.05,bands)*(.72+.45*fine.r+.25*(tiny.g-.5)*some);}
      else{
        // (Gullies run down it, wide ones and narrow ones in them; between them stand ribs. Beds of all thicknesses lie across, where they aren't under what fell from above.)
        // (On level land none of it is seen, and it is a third of all the work: so it is only done where rock shows.)
        float s=atan(N.z,N.x+1e-5)/.392699,y=dot(vAt,vec3(beds.z,1.,beds.w))+26.*(vast.r-.5)+13.*(wide.r-.5)+4.*(mid.r-.5)+1.2*(fine.r-.5);ways(s);vec3 qx=dFdx(vAt),qy=dFdy(vAt);vec2 u=lies_(vAt,texture2D(grain,g*.0031+.2).g,texture2D(grain,vAt.zx*.019+vAt.y*.011).r);vec4 ux=vec4(dFdx(u),qx.y,0.),uy=vec4(dFdy(u),qy.y,0.);vec2 on=vec2(dFdx(y),dFdy(y));
        if(bare>0.){vec3 t=vec3(-N.z,0.,N.x)/(length(N.xz)+1e-3);float px=length(abs(qx)+abs(qy)),near_=smoothstep(3.,.8,px);
        float w1=runs(u,vAt.y,ux,uy,.0047,.20),w2=runs(u,vAt.y,ux,uy,.021,.16),w3=near_>0.?mix(.5,runs(u,vAt.y,ux,uy,.093,.13),near_):.5,much_=smoothstep(.36,.62,wide.r*.5+vast.g*.5),cut=smoothstep(.34,.66,mix(.5,w1*.5+w2*.32+w3*.18,.45+.55*much_));
        float laid=beds.x*smoothstep(.14,.50,steep+.12*(wide.b-.5));vec2 bed=bedded(y,px,on),over=bedded(y+max(2.2,px*1.5),px,on);
        float slope=smoothstep(.10,.52,steep+.22*(cut-.5)+.10*(mid.g-.5)),fell=worn.y*(1.-slope)*(1.-.75*bed.x*laid);
        vec3 pale=mix(cliff,sand,.40)*1.06,dark=cliff*.66;stone=mix(mix(dark,pale,.42+.5*(wide.g-.5)),mix(dark,pale,bed.x*.72+bed.y*.5-.1),laid);stone=mix(stone,mix(stone,rust,.55),smoothstep(.55,.72,wide.b*.6+w2*.4)*.6);
        stone*=mix(1.,.72+.42*cut,worn.x)*(.72+.30*fine.r+.22*mid.g+.25*(tiny.g-.5)*some);stone=mix(stone,mix(dust,mix(cliff,sand,.5),.35)*(.80+.28*w2+.16*(fine.g-.5)),fell);
        ribs=t*((runs(aside_(vAt+t*7.,qx,qy),vAt.y,ux,uy,.0047,.20)-w1)*4.+(runs(aside_(vAt+t*2.5,qx,qy),vAt.y,ux,uy,.021,.16)-w2)*2.4)*worn.x*(.4+.6*much_)+vec3(0.,(bed.x-over.x)*2.2+(bed.y-over.y)*1.1,0.)*laid*(1.-fell);far_=smoothstep(.2,.8,px);buried=worn.z*smoothstep(.78,.46,steep+.34*(cut-.5)+.2*(mid.g-.5));}
      }
      if(bare>0.){vec3 q=vec3(g.x,vAt.y,g.y),side=pow(abs(vec3(dot(N,along),N.y,dot(N,across))),vec3(4.)),more;side/=side.x+side.y+side.z;vec2 r1=rocky(q,dFdx(q),dFdy(q),side,along,across,.11,3.,juts),r2=rocky(q,dFdx(q),dFdy(q),side,along,across,.6,3.,more);stone*=mix(r1.x,1.,.8*far_)*mix(1.,r2.x,.7);juts=juts*1.2+more*.7;bare=smoothstep(.3,.7,bare+(r1.y-${ice ? ".5" : "grit.w"})*.5);juts=juts*(1.-.6*buried)*(1.-.75*far_)+ribs;}
      if(buried>0.){vec3 lies_=mix(dust,sand,.45+.5*(wide.g-.5))*(.80+.22*fine.r+.24*(mid.g-.5));stone=mix(stone,lies_*(.86+.22*smoothstep(.3,.7,mid.r*.5+wide.r*.5)),buried*.94);}
      c=mix(c,stone,bare);
      ${ice ? "" : "c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(1.10,1.,.88),.24);"}
      // (How far the map of his woods goes: woods.js. Beyond it they are guessed.)
      vec2 onMap=(vAt.xz-woodsAt.xy)*woodsAt.z+.5,rim_=min(onMap,1.-onMap);float mapped=min(1.,woodsAt.w)*smoothstep(0.,.12,min(rim_.x,rim_.y));
      // (Where things live, rock is grey with weather and lichen, green gets up the slopes by gullies and ledges, and from far off woods are dark on them.)
      float distant=smoothstep(180.,700.,off),torn=(wide.r-.5)*.5+(mid.r-.5)*.8+(mid.g-.5)*.5+(fine.r-.5)*.4;c=mix(c,vec3(dot(c,vec3(.35,.5,.15)))*mix(vec3(1.06,1.,.92),vec3(.86,1.,.78),smoothstep(.45,.65,mid.g)),${bog ? "0." : ".62*life"});
      float grow=smoothstep(.98-life*1.05,1.10-life*1.0,wide.r*.35+mid.r*.35+fine.g*.3)*step(.02,life)*smoothstep(.52,.32,steep-.1*life+torn*mix(.18,.55,distant));vec3 green=mix(mix(moss,olive,mid.g),leaf*.8,smoothstep(.4,.9,life*.7+wide.g*.5));green*=.5+.55*tiny.g+.3*fine.r;float forest=(1.-mapped)*distant*life*smoothstep(.47,.56,wide.g*.45+mid.r*.35+mid.g*.2+.25*(steep-.12))*smoothstep(snow,snow-60.,vAt.y);green=mix(green,leaf*(.30+.30*fine.r+.25*mid.b),forest*.85);c=mix(c,green*.72,grow);
      float shore=smoothstep(sea+5.,sea+1.5,vAt.y+3.*(mid.r-.5));c=mix(c,beach*(.8+.3*fine.r)*mix(1.,grit.z,.8),shore*step(-300.,sea));c=mix(c,vec3(.86,.89,.93),smoothstep(snow,snow+${rim ? "60." : "18."},vAt.y+22.*(mid.r-.5)+70.*distant*(wide.r-.5))*smoothstep(${rim ? ".62,.24" : ".5,.2"},steep+torn*.3*distant));
      ${ice ? FROZEN : lava ? BURNT : bog ? BOG : ""}
      ${ice ? CLEAR : ""}diffuseColor.rgb=c;
      // Woods, from too far off for trees of their own (woods.js): crowns with their shadows between, and where a crown is smaller than a point, as dark as they are together.
      if(woodsAt.w>0.){float thick=texture2D(woods,onMap).r*mapped;if(thick>.01){
        // (One crown to a square of nine and a half metres, as outdoors.js sets the trees: round, lit from where the Sun stands, its shadow beside it.)
        vec2 sq=mat2(.8,.6,-.6,.8)*(vAt.xz+16.*(fine.rg-.5)+30.*(mid.rg-.5))/9.5,at_=floor(sq);float luck_=fract(sin(dot(at_,vec2(12.9898,78.233)))*43758.5453),big_=.42+.24*fract(luck_*7.);vec2 from=fract(sq)-.5-(vec2(fract(luck_*17.),fract(luck_*31.))-.5)*.5,sun_=mat2(.8,.6,-.6,.8)*normalize(toSun.xz+1e-4);float here=step(luck_,thick*1.15),small=smoothstep(.25,.9,length(fwidth(sq)));
        float crown=here*smoothstep(big_,big_*.86,length(from)),shade=here*smoothstep(big_*1.1,big_*.8,length(from+sun_*.38));vec3 top=mix(leaf,moss,.2+.3*fract(luck_*53.))*(.20+.17*clamp(dot(from,sun_)/big_,-1.,1.)+.08*luck_);
        vec3 wood_=mix(diffuseColor.rgb*(1.-.72*shade),top,crown),all_=mix(diffuseColor.rgb,mix(leaf,moss,.3)*.24,min(1.,thick*1.05));diffuseColor.rgb=mix(diffuseColor.rgb,mix(wood_,all_,small),mix(.35,1.,smoothstep(500.,900.,off)));}}
      // Ripples the wind made, across it and only where sand lies: a flat side towards it, a steep one behind, and smaller ones on top of them.
      vec2 wind=normalize(vec2(.86,.51)+.5*(wide.ba-.5));float ph=dot(g,vec2(.86,.51))*8.2+(wide.r-.5)*40.+(mid.r-.5)*7.+(fine.r-.5)*.8;float rip=cos(ph)*loose*(1.-grow)*(1.-shore)*smoothstep(60.,8.,off)*.30*smoothstep(.35,.6,mid.g*.6+wide.r*.4)*much.x*(1.+.45*sin(ph))*2.1;float ph2=dot(g,vec2(.86,.51))*41.+(fine.r-.5)*5.+(mid.g-.5)*22.;rip+=cos(ph2)*(1.+.4*sin(ph2))*.38*loose*much.x*(1.-grow)*(1.-shore)*step(1e-6,airy.z)*smoothstep(1.4,.4,fwidth(ph2))*smoothstep(.40,.60,mid.a+.25*(wide.g-.5));${lava || ice ? "rip=0.;" : ""}
      vec2 lean=lies*mix(1.,.5,grow)*(1.-bare)+(tiny.ba-.5)*(1.2-.7*loose)*some*afield+(fine.ba-.5)*(1.5-.9*loose)*smoothstep(500.,40.,off)*mix(.12,.30,afield)+(mid.ba-.5)*1.0*(1.+.8*distant*steep)+(wide.ba-.5)*2.2*distant*smoothstep(.02,.2,steep)${bog ? "+(texture2D(grain,g*.34+.3).ba-.5)*1.5*some" : ""}+wind*rip;${ice ? "lean*=mix(.55,.3,ice_);" : ""}vec3 leans=(viewMatrix*vec4(-(along*lean.x+across*lean.y+juts*bare),0.)).xyz;`)
      .replace("#include <normal_fragment_maps>", "normal=normalize(normal+leans);").replace("#include <roughnessmap_fragment>", bog ? "float roughnessFactor=mix(1.,.30,wet_);" : "#include <roughnessmap_fragment>").replace("#include <opaque_fragment>", `${lava ? "outgoingLight+=hot(lit_)+diffuseColor.rgb*ember*vec3(.30,.85,3.75)+diffuseColor.rgb*shine*1.1*exp(-max(0.,vDry)*1.3)*smoothstep(400.,60.,off);" : ice ? "float day_=smoothstep(-.10,.12,toSun.y);outgoingLight=outgoingLight*" + COLD_NIGHT + "+shine*mix(vec3(.30,.72,1.),vec3(1.),min(1.,lit_*1.4))*lit_*mix(1.15,.12,day_);" : bog ? "outgoingLight+=shine*lit_*.42;" : ""}outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);${rim ? "diffuseColor.a=within(vAt);" : ""}\n#include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => `walk-ground${key}${rim ? "-rim" : ""}${lava ? "-lava" : ice ? "-ice" : bog ? "-bog" : ""}`; return m;
};
const PLACED = "\n{vec4 q=vec4(transformed,1.);vec3 o=normal;\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;o=mat3(instanceMatrix)*(normal/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz)));vFoot=(q.y-instanceMatrix[3].y)/length(instanceMatrix[1].xyz);\n#endif\nvAt=(modelMatrix*q).xyz;vOut=normalize(o);}";
/** Loose rock, set down many times: the same stone as the ground's, broken: its edges light, its hollows dark, dusty on top, with sand against its foot. */
// (`hue`: the one colour all of its rock has, as [r, g, b] round 1, or null.)
export const rockStuff = (all, look, ice = false, hue = null) => {
  const m = new MeshStandardMaterial({ roughness: 1 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all, look, { scans }); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float edge;varying vec3 vAt,vOut;varying float vFoot,vEdge;").replace("#include <project_vertex>", `#include <project_vertex>\nvEdge=edge;${PLACED}`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying float vFoot,vEdge;${HEAD}`)
      .replace("#include <color_fragment>", `vec3 N=normalize(vOut),w=pow(abs(N),vec3(4.)),juts,more;w/=w.x+w.y+w.z;float off=length(vAt-cameraPosition),some=smoothstep(120.,10.,off);
      vec4 fine=texture2D(grain,vAt.zy*.34)*w.x+texture2D(grain,vAt.xz*.34)*w.y+texture2D(grain,vAt.xy*.34)*w.z,mid=texture2D(grain,vAt.xz*.05+vAt.y*.03);
      vec3 qx=dFdx(vAt),qy=dFdy(vAt);vec2 r1=rocky(vAt,qx,qy,w,vec3(1.,0.,0.),vec3(0.,0.,1.),.45,3.,juts),r2=rocky(vAt.zyx+.37,qx.zyx,qy.zyx,w.zyx,vec3(0.,0.,1.),vec3(1.,0.,0.),1.7,3.,more);float lit=r1.x*mix(1.,r2.x,.75),out_=vEdge+(r1.y-.5)*.35;
      vec3 c=mix(cliff*.88,mix(cliff,dust,.55)*1.15,smoothstep(.3,.7,fine.r*.5+mid.r*.3+r1.y*.2));c*=.86+.22*vColor.r;c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(1.12,1.,.86),.5);c=mix(mix(c,vec3(dot(c,vec3(.3,.5,.2))),.7)*1.3,c,step(1e-6,airy.z));c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(1.04,1.,.90)*.9,.85*vColor.g);c*=lit;
      c=mix(c,mix(cliff,sand,.6)*1.12*mix(1.,lit,.6),.55*smoothstep(.10,.42,out_));c*=1.-.5*smoothstep(-.04,-.30,out_);
      float lies=smoothstep(.62,.92,N.y+.5*(.5-r1.y)+.2*(fine.g-.5));c=mix(c,mix(dust,sand,.6)*(.82+.25*fine.r)*r2.x,lies*(1.-.6*life)*.6);c=mix(c,mix(moss,olive,fine.r)*.55*lit,smoothstep(.55,.85,N.y*.6+fine.g*.5+(.5-r1.y)*.4+.12*vColor.g)*life*(.42+.45*vColor.g));
      // (What the wind blew up against its foot is the ground itself.)
      vec3 heaps;vec2 blown=rocky(vAt,qx,qy,w,vec3(1.,0.,0.),vec3(0.,0.,1.),.9,0.,heaps);float foot=.8*(1.-smoothstep(.0,.20,vFoot+.30*(fine.g-.5)+.24*(r1.y-.5)));c=mix(c,mix(vec3(dot(mix(dust,sand,.6),vec3(.3,.5,.2)))*vec3(1.05,1.,.93),mix(dust,sand,.6),mix(.2,.76,step(1e-6,airy.z)))*mix(vec3(1.),vec3(.45,.50,.34),vColor.g)*(.74+.25*fine.r)*blown.x,foot);c=mix(c,vec3(dot(c,vec3(.35,.5,.15)))*vec3(1.,1.,.86),.85*life);${hue ? `c=dot(c,vec3(.35,.5,.15))*vec3(${hue.map((v) => v.toFixed(3)).join()});` : ""}c*=mix(.5,1.,smoothstep(.03,.24,vFoot+.10*(fine.g-.5)));diffuseColor.rgb=c;
      vec3 leans=(viewMatrix*vec4(-(juts*1.5+more*1.*some)*(1.-foot)-heaps*1.5*foot+vec3(0.,.6*foot,0.),0.)).xyz;`)
      .replace("#include <normal_fragment_maps>", "normal=normalize(normal+leans);")
      // (Its dark side has the light that the ground round it throws back, and hardly any where that ground lies in the shadow of something high: asked three metres nearer to the Sun, so that its own shadow doesn't count.)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS > 0\nfloat sunny=1.;\n#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0\nsunny=mix(.12,1.,getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowIntensity,directionalLightShadows[0].shadowBias-.0025,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]));\n#endif\nreflectedLight.indirectDiffuse+=sunny*directionalLights[0].color*sqrt(max(toSun.y,0.))*mix(vec3(dot(sand,vec3(.35,.45,.2))),sand,.35)*(.75-.45*vOut.y)*.85*BRDF_Lambert(material.diffuseColor);\n#endif")
      .replace("#include <opaque_fragment>", `${ice ? `outgoingLight*=${COLD_NIGHT};` : ""}outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => `walk-rock${ice ? "-ice" : ""}${hue || ""}`; return m;
};
/** The sand that lies against a stone's foot, going over into the ground at its rim: outdoors.js drift(). Its instance colour is the world's own there, seen from far off (red under 0: none is known). */
// (It is drawn among what is solid, right after the ground, `renderOrder` 5, and not after everything: for it stands higher than the ground that is walked on, and would hide the feet of an animal in it. The animals come after it, `renderOrder` 6.)
export const driftStuff = (all, look, ice = false) => {
  const m = new MeshStandardMaterial({ roughness: 1, blending: CustomBlending, depthWrite: false, ...OVER });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all, look, { scans }); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float edge;varying vec3 vAt,vOut;varying float vFoot,vEdge;").replace("#include <project_vertex>", `#include <project_vertex>\nvEdge=edge;${PLACED}`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying float vFoot,vEdge;${HEAD}`)
      .replace("#include <color_fragment>", `float off=length(vAt-cameraPosition),close=smoothstep(7.,1.5,off),air_=step(1e-6,airy.z);vec2 g=vAt.xz,gx=dFdx(g),gy=dFdy(g);vec4 fine=texture2D(grain,g*.17+.3),wisps=texture2D(grain,g*.61+.2),its=strewn(g,gx,gy,.4,0.,texture2D(grain,g*.13+.55).g),s=scan(g,gx,gy,1.7,0.);
      vec3 c=mix(mix(dust,rust,.25)*.9,mix(dust,sand,.72)*.94,.35+.65*smoothstep(.1,.9,vEdge));c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(1.10,1.,.88),.24);c=mix(mix(dust,sand,.45)*vec3(.97,1.,1.04)*1.03,c,mix(.12,1.,air_));if(vColor.r>=0.)c=mix(c,vColor.rgb*mix(vec3(1.42,1.46,1.52),vec3(1.27),air_),mix(.6,mix(.15,.6,life),air_));c=mix(c,vec3(dot(c,vec3(.35,.5,.15)))*vec3(1.,1.,.88),.62*life);
      diffuseColor.rgb=c*(.86+.16*fine.g)*mix(1.,its.z,.9)*mix(1.,s.z,.9*close);diffuseColor.a=smoothstep(.08,.85,vEdge+(its.w-.5)*.5+(fine.r-.5)*.5+(wisps.r-.5)*.9);vec2 lean=its.xy*1.5+s.xy*1.8*close;vec3 leans=(viewMatrix*vec4(-lean.x,0.,-lean.y,0.)).xyz;`)
      .replace("#include <normal_fragment_maps>", "normal=normalize(normal+leans);").replace("#include <opaque_fragment>", `${ice ? `outgoingLight*=${COLD_NIGHT};` : ""}outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => `walk-drift${ice ? "-ice" : ""}`; return m;
};
