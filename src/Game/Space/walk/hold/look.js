/*! Open Historia — what the Hurn build with: cooled lava, cast iron, horn and fire, in a canyon of red rock © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// More kinds for ../stuff.js (its `extra`). The only light but the sun is fire. Deep in the canyon little of the sky is seen, and what the forge pours down the street lights the walls.
import { DataTexture, FloatType, RGBAFormat, ShaderChunk } from "three";
import { KIND } from "../shapes.js";
import { marks } from "./marks.js";
import { axis, CITY, HOLD, PANE, PANES, STOREY, STOREYS, TOP } from "./plan.js";

/** `rock`: the canyon's own, cut smooth and hollowed out under the holds; `ground`: its floor; `stone`: columns of cooled lava; `rooms`: the same with cracks left open to see out of; `iron`: cast or hammered; `plate`: the same under lacquer; `horn`: ringed, like their own; `fire`: what glows; `cloth`; `paving`. */
export const HOLD_KIND = Object.freeze({ rock: 200, ground: 201, stone: 202, rooms: 203, iron: 204, plate: 205, horn: 206, fire: 207, cloth: 208, paving: 209 });
export const HUES = Object.freeze({ rock: "#a4583a", sand: "#a5653f", stone: "#3a3432", dark: "#2d2826", iron: "#3d3733", bronze: "#8a6a3d", lacquer: "#ffffff", horn: "#4a413b", fire: "#ff6a1f", cloth: "#6d1511", bone: "#b7a68d" });

/** The layers of the Hurn world's rock, from the canyon's floor up, as its own ground has them (open/canyons.js in the wild), so that a band in these walls goes on in those: [how thick, how much of it is the soft rock at its foot, the colour of the soft, of the hard]. */
const LAYERS = [
  [34, 0.46, [0.2, 0.058, 0.028], [0.34, 0.112, 0.05]], [52, 0.34, [0.24, 0.07, 0.032], [0.42, 0.17, 0.085]], [22, 0.5, [0.13, 0.038, 0.024], [0.3, 0.088, 0.04]],
  [44, 0.4, [0.27, 0.085, 0.04], [0.47, 0.165, 0.062]], [70, 0.3, [0.19, 0.055, 0.028], [0.39, 0.135, 0.06]], [28, 0.55, [0.42, 0.2, 0.105], [0.58, 0.31, 0.16]],
  [38, 0.42, [0.16, 0.046, 0.026], [0.36, 0.11, 0.046]], [60, 0.36, [0.25, 0.075, 0.034], [0.45, 0.18, 0.09]], [26, 0.5, [0.12, 0.036, 0.022], [0.27, 0.078, 0.036]],
];
// The windows in the rock for the shader, two places to a metre along the canyon, a row for each storey of the west wall and then of the east: [the middle of the nearest window, stretch, luck, whether there is one].
const ROWS = STOREYS.reduce((sum, [, many]) => sum + many, 0), LONG = (CITY[1] - CITY[0]) * 2, panes = { value: null };
{ const all = new Float32Array(LONG * ROWS * 2 * 4); for (const { side, row, z, stretch, luck } of PANES) { const at = (z - CITY[0]) * 2, far = (PANE.half / stretch + 0.5) * 2; for (let i = Math.max(0, Math.floor(at - far)); i < Math.min(LONG, at + far); i += 1) { const o = ((row + (side > 0 ? ROWS : 0)) * LONG + i) * 4; if (!all[o + 3] || Math.abs(i + 0.5 - at) < Math.abs(i + 0.5 - (all[o] - CITY[0]) * 2)) all.set([z, stretch, luck, 1], o); } } panes.value = new DataTexture(all, LONG, ROWS * 2, RGBAFormat, FloatType); panes.value.needsUpdate = true; }
const ROW = STOREYS.reduceRight((rest, [from, many], n) => { const before = STOREYS.slice(0, n).reduce((sum, one) => sum + one[1], 0), own = `vec2(${before}.,${from.toFixed(1)})+min(${many - 1}.,floor((q.y-${from.toFixed(1)})/${PANE.high.toFixed(1)}))*vec2(1.,${PANE.high.toFixed(1)})`; return rest ? `(q.y<${STOREYS[n + 1][0].toFixed(1)}?${own}:${rest})` : own; }, "");
const FIRE = "vec3(1.,.42,.11)";
const HEAD = `uniform float forge,marked;uniform highp sampler2D panes;uniform sampler2D rockSkin,rockBumps,deckSkin,relief,cracks;varying vec3 vHouse;
float grey(vec3 v){return dot(v,vec3(.30,.55,.15));}
vec3 photo(sampler2D m,vec2 p){vec3 v=texture2D(m,p).rgb;return v*v;}
vec2 rockLean(vec2 p){return -(texture2D(rockBumps,p).rg*2.-1.)*marked;}
// The same from three sides, for what is round: a picture's colours, and the way its relief leans, in the world.
vec3 roundSkin(sampler2D m,vec3 p,vec3 w){return photo(m,p.zy)*w.x+photo(m,p.xz)*w.y+photo(m,p.xy)*w.z;}
vec4 roundCast(vec3 p,vec3 w){vec3 a=texture2D(relief,p.zy).rgb,b=texture2D(relief,p.xz).rgb,c=texture2D(relief,p.xy).rgb;a.rg=a.rg*2.-1.;b.rg=b.rg*2.-1.;c.rg=c.rg*2.-1.;return vec4(vec3(0.,a.g,a.r)*w.x+vec3(b.r,0.,b.g)*w.y+vec3(c.r,c.g,0.)*w.z,a.b*w.x+b.b*w.y+c.b*w.z);}
float axisAt(float z){float a=20.*sin((z+165.)/230.);return mix(0.,a,smoothstep(-420.,-165.,z));}
// How much of the sky a place sees, and what the poured iron in the street and the fire in the gate throw at it.
float openTo(vec3 p,vec3 n){float up=clamp(p.y/${TOP}.,0.,1.);return mix(.70,1.,pow(up,.85))*(.72+.28*n.y);}
// 1 inside the Great Hold's hall: there the stone keeps to itself, and little burns in it.
float hallAt(vec3 p){return step(abs(p.x-HALL_),12.6)*smoothstep(-142.,-146.,p.z)*step(-238.,p.z)*step(p.y,56.);}
vec3 thrown(vec3 p,vec3 n){vec3 l=vec3(axisAt(p.z)-p.x,.1-p.y,0.);float d=length(l)+.6,on=smoothstep(-142.,-132.,p.z)*smoothstep(126.,112.,p.z);vec3 a=${FIRE}*on*(.25+.75*max(0.,dot(n,l/d)))*1.5/(d+.06*d*d);
vec3 g=vec3(1.3,15.,-140.)-p;float e=length(g);a+=${FIRE}*max(0.,.2+.8*dot(n,g/e))*smoothstep(4.,-10.,g.z)*260./(120.+e*e);return a*forge;}
`.replace("HALL_", axis(HOLD).toFixed(2));
const KINDS = `
#define TRI(s,o) (texture2D(grain,vAt.zy*(s)+(o))*tw.x+texture2D(grain,vAt.xz*(s)+(o))*tw.y+texture2D(grain,vAt.xy*(s)+(o))*tw.z)
if(k>199.){vec3 tw=pow(an,vec3(3.));tw/=tw.x+tw.y+tw.z;float side_=1.-an.y,px=max(fwidth(q.x),fwidth(q.y));
if(k==200.){
 // Beds of sandstone: broad ones by their height, thin ones in them; soft ones darker and crumbling, black varnish running down from every ledge.
 vec4 big=TRI(.0065,.2),t1=TRI(.05,.1),t2=TRI(.21,.5),t3=TRI(.9,.3);float cut_at=0.,h=vAt.y+5.*(big.r-.45)+.9*(t1.r-.45),b1=texture2D(grain,vec2(h*.0125,.31+big.g*.02)).r,b2=texture2D(grain,vec2(h*.052,.77)).r,b3=texture2D(grain,vec2(h*.23,.13+t1.r*.03)).r;
 float at_=mod(h,${LAYERS.reduce((sum,[thick])=>sum+thick,0).toFixed(1)}),low_=0.;vec3 soft_=vec3(.2,.06,.03),hard_=vec3(.4,.14,.06);${LAYERS.map(([thick,share,soft,hard])=>`if(at_>=low_){soft_=vec3(${soft});hard_=vec3(${hard});cut_at=smoothstep(${(share-.05).toFixed(2)},${(share+.05).toFixed(2)},(at_-low_)/${thick.toFixed(1)});}low_+=${thick.toFixed(1)};`).join("")}
 float s=b1*.62+b2*.38;c=mix(soft_,hard_,cut_at)*mix(.50,1.0,smoothstep(.28,.68,s));float thin_=smoothstep(.45,.65,t1.g*.5+big.g*.5);c*=mix(1.,.80+.42*smoothstep(.2,.8,b3),thin_);c*=.70+.36*t2.r+.30*(t3.g-.2);
 vec2 e=an.x>an.z?vAt.zy:vAt.xy;float run=texture2D(grain,vec2(e.x*.019,e.y*.0021)).r*.55+texture2D(grain,vec2(e.x*.071,e.y*.006)).r*.25+big.g*.35,var_=smoothstep(.50,.66,run)*side_;c=mix(c,vec3(.046,.022,.018)*(.7+.6*t2.r),var_*.72*(1.-luck*.4));
 // (Joints: long upright cracks, broken where a bed ends.)
 float jw=abs(texture2D(grain,vec2(e.x*.017+.006*t2.r,big.g*.4+e.y*.0024)).r-.5),jn=abs(texture2D(grain,vec2(e.x*.061+.01*t2.g,.4+e.y*.0065)).r-.5);float crack=max(smoothstep(.012,.002,jw),.6*smoothstep(.014,.002,jn)*smoothstep(.5,.6,t1.r))*side_*(1.-luck);c*=1.-.72*crack;
 float part=smoothstep(.10,.0,abs(fract(h*.40)-.5))*side_;c*=1.-.24*part*smoothstep(.9,.2,px);lean.y=((b3-.5)*.7*thin_+(b2-.5)*.3)*side_;{vec3 fn=normalize(cross(dFdx(vAt),dFdy(vAt)));fn*=sign(dot(fn,N));vec3 df=fn-N;lean-=vec2(dot(df,gu),dot(df,gv))*.95*smoothstep(3.,16.,off);}lean+=(t2.ba-.5)*vec2(1.6)*(1.-luck*.6)+(t1.ba-.5)*1.4*(1.-luck*.7);
 // (Thin beds: a dark undercut line at each, and between two of them blocks that have parted.)
 float bh=h*.78+.35*sin(h*.9),bi=floor(bh),bf=fract(bh),bed_=dice(vec2(bi,5.)),near_b=smoothstep(.55,.08,px);float under_=smoothstep(.0,.10,bf)*smoothstep(1.,.80,bf);float bx=e.x*(.16+.30*bed_)+bed_*19.+.5*t1.r,bw=abs(fract(bx)-.5),gap_=smoothstep(.482,.497,bw)*step(.45,dice(vec2(floor(bx+.5),bi)));c*=1.-(.40*(1.-under_)+.45*gap_)*side_*near_b*(1.-luck)*(.35+.65*thin_);c*=1.+.16*(dice(vec2(floor(bx),bi+9.))-.5)*side_*near_b*(1.-luck);lean.y+=(smoothstep(.22,.0,bf)-smoothstep(.78,1.,bf))*.55*side_*near_b*(1.-luck);
 // (Sand lies wherever it can.)
 float sand_=smoothstep(.42,.80,N.y+.30*(t2.r-.5));c=mix(c,vec3(.36,.155,.075)*(.80+.4*t2.r),sand_*(1.-.35*luck));lean*=1.-.6*sand_;{vec2 rp=e.xy;if(an.y>.6)rp=vAt.xz;vec3 p1=photo(rockSkin,rp/6.3),p2=photo(rockSkin,rp.yx/23.);float r1=grey(p1)/.16,r2=grey(p2)/.16;c*=mix(1.,(.25+.75*r1)*(.45+.55*r2),.85*marked)*1.08;c=mix(c,p1*vec3(1.15,.62,.42)*1.1,.22*marked);lean=lean*.75+(rockLean(rp/6.3)*1.1+rockLean(rp.yx/23.).yx*.7)*(1.-.5*luck);}rough_=.96;bump_=.35;
 if(luck>.02&&side_>.6){
  // Dressed by hand: long strokes of the chisel, and galleries hollowed out, storey over storey, pillars left standing between them.
  float cut_=smoothstep(.35,.8,luck);float st_=sin((e.x*.9+e.y*.5)*13.+t1.r*8.)*close;c=mix(c,c*(1.+.10*st_)+vec3(.02,.008,.005),cut_);lean+=vec2(.12,.07)*st_*cut_;
  // (Which window is nearest is worked out beforehand, plan.js PANES, so that each is cut whole: its middle along the canyon, how far the wall is stretched there, its luck, and whether there is one.)
  vec2 row=${ROW};vec4 pane=q.y<${STOREYS[0][0].toFixed(1)}||q.x<${CITY[0]}.||q.x>=${CITY[1]}.?vec4(0.):texelFetch(panes,ivec2(int((q.x-(${CITY[0]}.))*2.),int(row.x)+(vAt.x>axisAt(vAt.z)?${ROWS}:0)),0);
  if(pane.w>.5){float r=pane.z,hw=1.75,sp=2.6;vec2 f=vec2((q.x-pane.x)*pane.y,q.y-row.y);
   float arch=f.y>sp?length(vec2(abs(f.x)+2.2,f.y-sp))-(2.2+hw):max(abs(f.x)-hw,.9-f.y),lx=1.-smoothstep(.4,2.5,px);
   if(arch<.42){float fr=smoothstep(.0,-.05-px,arch);vec3 al=normalize(cross(vec3(0.,1.,0.),N));al*=al.z<0.?-1.:1.;vec3 d=vec3(dot(look,al),look.y,max(.05,-dot(look,N)));
    vec2 at_=f+d.xy/d.z*2.6;float back=max(abs(at_.x)-3.9,at_.y-5.);vec3 in_=mix(vec3(.075,.026,.015),vec3(.030,.013,.010),smoothstep(0.,1.5,back))*(.6+.8*t2.r);float fire_=step(.55,r)*exp(-pow(length((at_-vec2((r-.75)*3.,1.5))*vec2(.8,.6)),2.)*.55);vec3 gl=${FIRE}*vec3(1.,.8,.7)*(fire_*.95+step(.55,r)*.05);gl*=.8+.25*sin(seconds*(3.+4.*r)+r*70.);
    c=mix(c*(.62+.3*smoothstep(.42,.2,arch)),in_,fr*lx);glow+=gl*fr*mix(.35,1.,lx);c=mix(c,vec3(.06,.03,.022),(1.-lx)*.45*fr);lean*=1.-fr;}}}}
else if(k==201.){vec4 t1=TRI(.021,.2),t2=TRI(.11,.6);c=vec3(.255,.118,.066);c=mix(c,vec3(.175,.076,.045),smoothstep(.30,.70,t1.r));c*=.70+.45*t2.r+.25*(fine.g-.4);float peb=smoothstep(.62,.70,texture2D(grain,g*1.3).r)*close;c=mix(c,vec3(.10,.045,.032)*(.7+fine.g),peb*.8);{vec3 p1=photo(rockSkin,g/4.1),p2=photo(rockSkin,g.yx/13.);float r1=grey(p1)/.16,r2=grey(p2)/.16;c*=mix(1.,(.45+.55*r1)*(.55+.45*r2),marked);lean+=rockLean(g/4.1)*.45;c=mix(c,vec3(.050,.030,.024)*(.5+r1),smoothstep(.52,.72,texture2D(grain,g*.083+.21).r*.6+texture2D(grain,g*.31).r*.4)*.55);}lean+=(t2.ba-.5)*.7;rough_=1.;bump_=1.1;}
else if(k==202.||k==203.){
 // Columns of cooled lava (organ.js): u from one edge of a side to the other, v metres up. Worn at the edges, cracked across, scorched; and where the fire under the city finds a way, it shows in the joints and in cracks that branch over many columns.
 vec3 own=vHouse.g>.99&&vHouse.b>.99?${FIRE}:vHouse;float up_=step(.5,an.y);if(up_<.5){gu=normalize(cross(vec3(0.,1.,0.),N));gv=vec3(0.,1.,0.);g=vec2(dot(vAt,gu),vAt.y);}
 vec2 pq=fwidth(q),p=g+vec2(luck*17.,luck*31.);px=max(pq.x,pq.y*.5);float hw=max(fwidth(g.x),1e-5)/max(pq.x,1e-5);bool blocks=luck>=1.;if(blocks){g=tw.x>tw.z?vAt.zy:vAt.xy;mid=texture2D(grain,g*.085+.37);}vec3 s1=blocks?roundSkin(rockSkin,vAt/2.6,tw):photo(rockSkin,p/2.6),s2=blocks?roundSkin(rockSkin,vAt/9.3+.3,tw):photo(rockSkin,p.yx/9.3+.3);float l1=grey(s1)/.16,l2=grey(s2)/.16;
 c*=(1.-.45*hallAt(vAt))*(.72+.56*min(luck,1.))*(.22+.55*l1+.30*l1*l1)*(.55+.45*l2);c=mix(c,s1*.26*vec3(1.,.84,.78),.12+.26*smoothstep(.55,.7,mid.g));lean+=blocks?rockLean(vAt.zy/2.6)*sign(N.x)*tw.x*-1.+rockLean(vAt.xy/2.6)*sign(N.z)*tw.z:rockLean(p/2.6)*1.15+rockLean(p.yx/9.3+.3).yx*.5;rough_=clamp(1.02-.30*l1,.52,.98);
 float e=1.-abs(q.x)+.05*(l1-1.),cut_=0.;
 // (Luck from 1 up: a wall of cut blocks, course over course; then u and v are both metres.)
 if(blocks){e=1.;if(up_<.5){vec2 b=vec2(q.x/3.2+.5*floor(q.y/1.9),q.y/1.9),f=fract(b)-.5,m=(.5-abs(f))*vec2(3.2,1.9);float r=dice(floor(b)),near_=min(m.x,m.y)+.012*(l1-1.);cut_=smoothstep(.030+px,.006,near_);c*=.70+.55*r;vec2 to_=m.x<m.y?vec2(sign(f.x),0.):vec2(0.,sign(f.y));lean+=to_*smoothstep(.12,.02,near_)*.6*(1.-smoothstep(.1,.6,px))+(vec2(r,dice(floor(b)+7.))-.5)*.10;}}
 else if(up_<.5){float H=hw*(1.3+2.2*luck),y=q.y/H+luck*9.+.05*(l1-1.),r=dice(vec2(floor(y),luck*97.)),f=min(fract(y),1.-fract(y))*H;cut_=smoothstep(.035+pq.y,.010,f)*step(.35,r);lean+=(vec2(r,dice(vec2(floor(y),luck*41.)))-.5)*vec2(.16,.10);c*=.88+.24*r;
  // (Edges: rounded, and pale where pieces have come off.)
  lean.x-=sign(q.x)*smoothstep(.30,.02,e+step(vTint.r,.034))*.95*(1.-smoothstep(.2,1.,px));float chip=smoothstep(.22,.06,e+step(vTint.r,.034))*smoothstep(.95,1.5,l1+.5*mid.r);c*=1.+1.1*chip;}
 else e=1.;
 float whole=step(vTint.r,.034);e=mix(e,1.,whole); // (Darker stone is one hewn block, no column.)
 float joint=smoothstep(.055+px,.0,1.-abs(q.x))*(1.-up_)*(1.-whole);c*=1.-.80*max(joint,cut_*.8);
 // (Soot runs down from every top, and red dust lies on whatever is level.)
 float run=smoothstep(.45,.72,texture2D(grain,vec2(g.x*.31,g.y*.017+luck)).r)*(1.-up_);c*=1.-.55*run;float dust=smoothstep(.55,.95,N.y+.25*(l1-1.));c=mix(c,vec3(.27,.115,.058)*(.55+.45*l1),dust*.46);c=mix(c,vec3(.20,.085,.045)*(.5+.5*l1),(1.-up_)*smoothstep(2.6,.0,vAt.y+1.2*(l1-1.))*.45);rough_=mix(rough_,.98,dust);bump_=blocks?0.:.10;
 // (The fire: one web of cracks over all of a house, not one for each column.)
 vec4 cr=texture2D(cracks,g/11.+vec2(.13*N.x,.0)),cs=texture2D(cracks,g/3.7+.41);float zone=smoothstep(.535,.70,texture2D(grain,g*vec2(.0061,.0047)+vec2(floor(vAt.x*.02)*.0,.37)).r+.10*(cr.b-.5))*(1.-up_)*marked*(blocks?0.:1.-.8*hallAt(vAt));
 float web=max(cr.r,cs.g*.72*smoothstep(.10,.55,cr.r)),hot=smoothstep(.70,1.,web)*zone,halo=pow(web,2.2)*zone,seam=smoothstep(.10+px,.0,1.-abs(q.x))*zone*smoothstep(.45,.85,cr.b)*(1.-up_)*(1.-whole);
 float beat=.82+.18*sin(seconds*.7+cr.b*9.+g.y*.2);glow+=(own*mix(1.,4.2,hot*hot)*max(hot,seam*.38)+own*own*.30*max(halo,seam*.5))*beat*forge*(.9+.35*lamps);c*=1.-.75*max(hot,halo*.4);lean*=1.-.6*hot;
 if(k==203.&&up_<.5){
  // A crack left open to see out of: as high as somebody, drawn together above and below, with a rim of iron let into the stone.
  float hi=${STOREY.toFixed(1)},row=floor(q.y/hi),r=dice(vec2(row,luck*61.)),r2=dice(vec2(row*1.7+3.,luck*23.));vec2 w=vec2(q.x*hw,q.y-row*hi-2.35);float tall=1.05+.55*r2,wide_=min(.30*hw,.34)+.05*r2;
  #define CRACK(v) (abs((v).x+.030*sin((v).y*2.9+r*9.)+.022*sin((v).y*8.+r*30.))-wide_*sqrt(max(0.,1.-(v).y*(v).y/(tall*tall))))
  float s=CRACK(w),on=step(.30,r)*step(1.,row)*step(abs(w.y),tall+.3);if(on>.5&&s<.30){float t_=smoothstep(.0,-.02-pq.x*hw,s)*step(abs(w.y),tall),lx=1.-smoothstep(.10,.6,pq.x*hw);vec3 d=normalize(vec3(dot(look,gu),look.y,max(.10,-dot(look,N))));vec2 at_=w+d.xy/d.z*.75;float s2=CRACK(at_),in_=smoothstep(.02,-.04,s2)*step(abs(at_.y),tall);
   float lit_=step(.42,r)*(.35+1.1*lamps),fl=.82+.13*sin(seconds*(2.3+3.*r)+r*40.)+.05*sin(seconds*11.*(1.+r));vec3 room=own*(.25+1.6*exp(-pow((at_.y+.7)*1.2,2.)))*(.25+1.2*texture2D(grain,at_*.31+r).r)*2.0,rev=own*.34*exp(-max(0.,s2)*3.)*(.4+.6*l1);
   vec3 gl=mix(own*.9,mix(rev,room,in_),lx)*lit_*fl*(.6+.4*forge);glow=mix(glow,gl,t_);c=mix(c,vec3(.010,.008,.007),t_);lean*=1.-t_;float rim_=smoothstep(.13,.10,s)*(1.-t_)*lx;c=mix(c,vec3(.050,.040,.034)*(.4+l1),rim_);metal_=.75*rim_;rough_=mix(rough_,.48,rim_);lean.x+=sign(w.x)*smoothstep(.13,.0,s)*rim_*-.6;glow+=own*.10*lit_*exp(-max(0.,s)*9.)*(1.-t_)*lx;}}}
else if(k==204.||k==205.){
 // Iron, cast in relief as on their armour (luck from .5 up: finer; from .75: on something huge) or only hammered; black scale in its hollows, rust where water stood, bare where it is rubbed. The plates of a roof have old lacquer over it, in the colour of the house.
 vec3 own=vHouse.g>.99&&vHouse.b>.99?vec3(1.,.16,.05):vHouse;gu=an.y>.95?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),N));gv=cross(N,gu);float big=k==205.?step(.75,luck):step(.75,luck),cast_=k==205.?1.:step(.5,luck);vec3 at=vAt/mix(3.4,17.,big);vec4 m=roundCast(at,tw),m2=roundCast(at*mix(3.1,4.3,big)+.37,tw);
 float fade=1.-smoothstep(.0015,.02,px/mix(3.4,17.,big)),h=mix(.5,m.a,cast_);vec3 t_=(m.rgb*1.25*cast_+m2.rgb*mix(.75,.42,cast_))*marked*fade;lean+=vec2(dot(t_,gu),dot(t_,gv));h=mix(h,h*.72+.28*m2.a,.8);
 vec3 dk=roundSkin(deckSkin,vAt/mix(2.7,11.,big)+.19,tw);float dl=grey(dk)/.075,brass=smoothstep(1.6,2.2,vTint.r/max(vTint.b,.001));vec3 base=k==205.?mix(vec3(.026,.022,.020),pow(own,vec3(1.5))*vec3(.075,.060,.070),.62):vTint;
 float wear=smoothstep(.60,.92,h+.16*(dl-1.)),deep=smoothstep(.52,.18,h),rust=smoothstep(.95,1.55,dl)*(1.-wear)*(1.-.75*brass);
 c=base*(.40+.62*dl);c*=1.-.72*deep;c=mix(c,vec3(.150,.052,.020)*(.35+.75*dl),rust*(k==205.?.45:.62));c=mix(c,mix(vec3(.030,.055,.043),c,.35),brass*deep*.9);
 vec3 bare=mix(vec3(.23,.205,.185),vec3(.50,.30,.12),brass)*(.55+.45*dl);c=mix(c,bare,wear*(k==205.?.55:.80));metal_=clamp(mix(k==205.?.25:.70,1.,wear)-.75*rust-.4*deep,0.,1.);rough_=clamp(mix(.80,.47,wear)+.24*(dl-1.)+.20*rust+.12*deep,.36,.98);
 if(k==204.&&luck>.25&&luck<.45){
  // (Oaths: rows of strokes, some crossed, some drawn on; each was cut on another day. In a few of them the fire still shows.)
  vec2 w=q/vec2(.17,.34),id=floor(w),f=(fract(w)-.5)*vec2(.17,.34);float r=dice(id+luck*77.),r2=dice(id*1.3+9.),old=dice(vec2(id.y,floor(id.x/(7.+6.*luck)))),st=max(abs(f.x+f.y*(r-.5)*.35)-.012,abs(f.y)-.12*(.6+.5*r2));st=min(st,r>.55?max(abs(f.y-.05+.08*(r2-.5)-f.x*.6)-.011,abs(f.x)-.055):1.);st=min(st,r2>.7?length(f-vec2(.045,-.06))-.018:1.);float on=step(.13,fract(id.x/(7.+6.*luck)))*step(.12,r),mark=smoothstep(.006+px*.5,-.002,st)*on*(1.-smoothstep(.02,.12,px));c*=1.-.7*mark;metal_*=1.-.6*mark;glow+=(vHouse.g>.99&&vHouse.b>.99?vec3(1.,.42,.11):vHouse)*mark*smoothstep(.62,1.,old)*.75;}
 float run=smoothstep(.52,.75,texture2D(grain,vec2(dot(vAt,gu)*.6,vAt.y*.04+luck)).r)*side_;c=mix(c,vec3(.085,.032,.016),run*.35);float dust=smoothstep(.60,1.02,N.y+.30*(.5-h)+.15*(dl-1.));c=mix(c,vec3(.27,.115,.058)*(.6+.4*dl),dust*.60);metal_*=1.-dust*.9;rough_=mix(rough_,.95,dust);bump_=.06;}
else if(k==206.){
 // Horn: grown in rings of uneven depth, split lengthwise into fibres, dark at the root and polished at the tip; teeth and tusks (their colour is pale) are stained where they come out.
 float pale=smoothstep(.12,.30,vTint.g);float n1=texture2D(grain,vec2(q.x*.21,q.y*.13)).r,w=q.y+.55*n1,ring_=sin(w*6.2832),own_=dice(vec2(floor(w+.25),7.)),gone=smoothstep(.08,.45,px),fib=texture2D(grain,vec2(q.x*2.3,q.y*.05)).r,fb2=texture2D(grain,vec2(q.x*7.1,q.y*.11+.4)).r;vec3 s1=roundSkin(rockSkin,vAt/3.1,tw);float l1=grey(s1)/.16;
 float deep=(1.-pale)*(1.-gone);c*=(.35+.55*fib+.35*fb2)*(.45+.55*l1)*(1.+.30*ring_*deep*(.4+own_));c*=mix(1.,.62+.38*own_,1.-gone);c=mix(c,c*vec3(1.35,1.2,1.04)+.006,smoothstep(.3,1.,luck)*(1.-pale));lean.y+=cos(w*6.2832)*.70*deep*(.35+.9*own_);lean.x+=(fib-.5)*.7+(fb2-.5)*.8*close;
 float split=smoothstep(.030,.004,abs(texture2D(grain,vec2(q.x*.9+luck*3.,q.y*.045)).r-.5))*(1.-gone);c*=1.-.6*split;float stain=pale*smoothstep(.35,.75,texture2D(grain,vec2(q.x*.35,q.y*.22+luck)).r+.25*(.5-fib));c=mix(c,vec3(.075,.038,.018)*(.5+l1),stain*.75);
 float dust=smoothstep(.55,.98,N.y+.15*(l1-1.));c=mix(c,vec3(.24,.105,.055)*(.5+.5*l1),dust*.55);rough_=clamp(.72-.22*fib+.12*(l1-1.)+.2*dust-.10*pale,.34,.95);metal_=0.;bump_=.14;}
else if(k==207.){
 // What glows: iron as it is poured, a skin of slag on it that tears and drifts (luck under .5), or coals with flames over them.
 // (Falling, luck under .15: torn at its edges and drawn out long, white where it is thick, and dull where it is thin and cools.)
 if(luck<.15){float t=seconds*.55,n=floor(q.x/40.+.5),x=q.x-n*40.,w=n<1.5?1.9:n<2.5?.62:n<3.5?.85:n<4.5?.4:.35,e=abs(x)/w;vec2 p=vec2(x*.10+n*.37,q.y*.018-t*.055);float a=texture2D(grain,p*1.7).r,b_=texture2D(grain,vec2(x*.33+n*.7,q.y*.045-t*.13)).r,big=texture2D(grain,vec2(n*.31+x*.02,q.y*.021-t*.03)).r;if(e>.98-.75*smoothstep(.62,.36,b_*.6+big*.4))discard;float h=(a*.55+b_*.45-.5)*2.6+.62-.55*e*e-.022*(q.y-n*7.)+(big-.5)*1.5;glow=mix(vec3(.30,.022,.002),mix(vec3(2.2,.36,.028),vec3(6.4,2.4,.50),smoothstep(.45,1.15,h)),smoothstep(-.05,.55,h));c=vec3(.03,.02,.016);rough_=.85;}
 else if(luck<.5){float t=seconds*.35;vec2 p=vec2(q.x*.5,q.y*.32-t*.32);vec4 cr=texture2D(cracks,p*.37),cs=texture2D(cracks,p*1.15+.3);float a=texture2D(grain,p*.21).r,skin_=smoothstep(.38,.56,a*.7+cr.b*.35)*smoothstep(1.02,.70,abs(q.x)*.05+.7),open_=max(smoothstep(.25,.85,cr.r),.75*smoothstep(.35,.9,cs.g));open_=max(open_,1.-skin_);
  glow=mix(vec3(.34,.030,.003)*(.4+cs.b),mix(vec3(2.3,.42,.035),vec3(6.8,2.7,.60),open_),smoothstep(.05,.7,open_));c=mix(vec3(.035,.022,.018),vec3(.02),open_);lean+=vec2(dFdx(cr.r),dFdy(cr.r))*0.;rough_=.85;}
 else{float a=texture2D(grain,q*.8+vec2(0.,-seconds*.35)).r,b=texture2D(grain,q*2.1+vec2(.3,-seconds*.7)).r;vec2 cell_=q*3.1;vec4 cr=texture2D(cracks,q*.45);float h=a*.5+b*.3+.35*cr.g-.03*q.y;glow=mix(vec3(.45,.040,.003),vec3(5.,1.75,.30),smoothstep(.32,.72,h));c=vec3(.02);}
 if(luck>.92)glow=(vHouse.g>.99&&vHouse.b>.99?vec3(1.,.25,.035):vHouse)*mix(.22,2.3,smoothstep(.30,.75,texture2D(grain,q*.35+vec2(0.,-seconds*.12)).r*.7+texture2D(cracks,q*.22).g*.6));
 glow*=forge;}
else if(k==208.){float fold=sin(q.x*5.2+1.6*sin(q.y*.35+luck*9.)),w=length(vec2(q.x,(q.y-3.2)*1.));c*=(.72+.24*fold)*(.80+.35*mid.r);
 // (Five strokes under one bar: five houses, one throne.)
 vec2 m=vec2(q.x,q.y-3.2);float five=max(abs(fract(m.x/.34+.5)-.5)*.34-.055,max(abs(m.x)-.80,abs(m.y-.62)-.62-.32*(1.-abs(m.x)))),bar_=max(abs(m.x)-1.0,abs(m.y+.30)-.075),hem=max(abs(abs(q.x)-1.13)-.035,-9.);float on_=smoothstep(.02+px,.0,min(min(five,bar_),hem));c*=.55+.75*texture2D(grain,q*.23+luck).r;c=mix(c,vec3(.17,.105,.060)*(.75+.35*fold)*(.35+1.1*mid.r),on_*.70);c=mix(c,vec3(.030,.018,.014),smoothstep(.50,.78,texture2D(grain,q*vec2(.5,.12)+luck*5.).r)*.6);float torn=smoothstep(.55,.7,texture2D(grain,q*.35+luck).r)*smoothstep(4.,12.,q.y);c*=1.-.4*torn;c=mix(c,vec3(.25,.105,.055),.22*mid.r);float through=max(0.,dot(-N,toSun));glow+=c*through*sunTint*.9*airy.y;lean.x+=cos(q.x*5.2+1.6*sin(q.y*.35+luck*9.))*.35;rough_=.95;}
else if(k==209.){
 // The heads of the columns the street stands on, six-sided, cut level and walked on for a very long time; sand in the joints, soot, and near the poured iron a glow deep in between.
 const vec2 S=vec2(1.7320508,1.);vec2 w=q/1.05;vec4 hc=floor(vec4(w,w-vec2(1.,.5)*vec2(.8660254,1.))/S.xyxy)+.5;vec4 hh=vec4(w-hc.xy*S,w-(hc.zw+.5)*S);vec4 hx=dot(hh.xy,hh.xy)<dot(hh.zw,hh.zw)?vec4(hh.xy,hc.xy):vec4(hh.zw,hc.zw+.5);vec2 a=abs(hx.xy);float e=.5-max(dot(a,vec2(.8660254,.5)),a.y),one=dice(hx.zw*2.+luck*9.+3.),two=dice(hx.zw*2.+17.),gone=smoothstep(.08,.6,px);
 vec2 p=g+vec2(one,two)*7.;vec3 s1=photo(rockSkin,p/2.4);float l1=grey(s1)/.16,l2=grey(photo(rockSkin,g/8.7))/.16;e+=.022*(l1-1.);c*=mix(.62+.75*one*one,.85,gone)*(.30+.62*l1)*(.62+.38*l2);c=mix(c,s1*.30,.14);lean+=rockLean(p/2.4)*.85+(vec2(one,two)-.5)*.10*(1.-gone);
 vec2 out_=normalize(hx.xy+1e-4);float round_=smoothstep(.13,.01,e)*(1.-gone);lean-=out_*round_*.42;c*=1.-.25*round_;float joint=smoothstep(.040+px*.6,.005,e)*(1.-gone);c*=(1.-.62*joint)*(1.-.35*hallAt(vAt));
 float way_=abs(q.x),worn_=smoothstep(8.5,3.,way_)*smoothstep(.35,.65,mid.r);rough_=clamp(.92-.26*l1-.30*worn_,.34,.98);float low_=.55*joint+.30*round_+.30*(1.-one),drift=smoothstep(.52,.95,texture2D(grain,g*.045).r*.62+low_*.55+.16*smoothstep(4.,8.,way_)+.22*(1.-l1)*.5)*(1.-.85*hallAt(vAt));c=mix(c,vec3(.185,.085,.050)*(.45+.55*l1),drift*.80);rough_=mix(rough_,1.,drift);lean*=1.-.45*drift;
 float soot=smoothstep(.55,.8,texture2D(grain,g*.019+.6).r);c*=1.-.35*soot;float near_=smoothstep(3.1,1.5,way_)*step(abs(vAt.z),122.);glow+=${FIRE}*joint*near_*.7*forge*smoothstep(.50,.62,texture2D(grain,g*.11).r);bump_=.10;}
}
`;
// One sun with two shadows: a fine one round whoever walks there, and beyond it one for the whole canyon. The second light has no brightness of its own, so nothing else sees it (scene.js).
const DIRECT = "#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )", SUNS = ShaderChunk.lights_fragment_begin.replace(DIRECT, `${DIRECT}\nfloat near_ = 0.;\n#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1\nvec3 nearAt = abs( vDirectionalShadowCoord[ 0 ].xyz - .5 );\nnear_ = receiveShadow ? smoothstep( .5, .44, max( nearAt.x, max( nearAt.y, nearAt.z ) ) ) : 1.;\n#else\nnear_ = 1.;\n#endif`)
  .replace("getDirectionalLightInfo( directionalLight, directLight );", "getDirectionalLightInfo( directionalLight, directLight );\nif ( UNROLLED_LOOP_INDEX == 0 ) directLight.color *= near_;\nif ( UNROLLED_LOOP_INDEX == 1 ) directLight.color = directionalLights[ 0 ].color * ( 1. - near_ );");
/** Goes on over createStuff's own: the lacquer only of plates, cloth in the wind, the two shadows, and what little of the sky is seen down there. */
export const layMore = (material) => {
  const lay = material.onBeforeCompile; material.onBeforeCompile = (s, renderer) => {
    lay(s, renderer); Object.assign(s.uniforms, marks, { panes }); s.vertexShader = s.vertexShader.replace("vTint*=instanceColor;", "vHouse=instanceColor;").replace("vTint=tint;", "vTint=tint;vHouse=vec3(1.);").replace("#include <common>", "#include <common>\nuniform float seconds;varying vec3 vHouse;").replace("#include <begin_vertex>", "#include <begin_vertex>\nif(abs(stuff.x-208.)<.5){float w=stuff.w*.035;transformed+=normal*(sin(seconds*1.3+stuff.w*.4+position.x*.7+position.z*.7)*w+sin(seconds*2.9+stuff.w*.9)*w*.3);}");
    s.fragmentShader = s.fragmentShader.replace("#include <lights_fragment_begin>", SUNS).replace("#include <aomap_fragment>", "{float seen_=openTo(vAt,N);reflectedLight.indirectDiffuse*=seen_;reflectedLight.indirectSpecular*=seen_*seen_;reflectedLight.indirectDiffuse+=material.diffuseContribution*(thrown(vAt,N)+BOUNCE*(1.25-seen_));}").replace("BOUNCE", "vec3(.60,.34,.21)*airy.y*sunTint.r");
  }; const key = material.customProgramCacheKey; material.customProgramCacheKey = () => `${key()}-hold`; return material;
};
export const HURN = Object.freeze({ key: "hold", uses: [KIND.wood, KIND.water, KIND.trodden, KIND.cloth], head: HEAD, kinds: KINDS, seen: "seenFar", chips: 0 });
export { FIRE, SUNS };
