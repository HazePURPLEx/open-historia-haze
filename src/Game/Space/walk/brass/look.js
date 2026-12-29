/*! Open Historia — what the Kessari build with: dark bronze, worn brass, sand, woven cloth and orange lamps © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// More kinds for ../stuff.js (its `extra`), worked out from where each point is. Everything is bronze, brass or sand; blue enamel only in small pieces; the only light is orange.
import { GROUND, STOREY } from "./plan.js";

/** `clay`: walls of pressed sand in layers; `bronze`: dark plates; `brass`: worn; `scale`: roofs and eaves of overlapping scales; `rooms`: a wall with pointed windows, some behind lattice, and lit rooms; `stalls`: a ground floor of open arches with goods behind; `cloth`: woven in stripes; `paving`; `warm`: smooth dark stone to lie on; `leaf`; `dune`; `cliff`. */
export const BRASS = Object.freeze({ clay: 60, bronze: 61, brass: 62, scale: 63, rooms: 64, cloth: 65, paving: 66, warm: 67, stalls: 68, leaf: 69, dune: 70, cliff: 71 });
export const HUES = Object.freeze({ sand: "#d2b58a", clay: "#b98d5e", dark: "#4a3426", brass: "#b8893f", light: "#ffa347", blue: "#245a86", rust: "#a8522a", cream: "#e2cfa6", stone: "#8c6e4e", basalt: "#3b2c23", leaf: "#6f7446", dune: "#cda06a" });

const METAL = "vec3(.48,.25,.075)", GREEN = "vec3(.16,.105,.07)";
const KINDS = `
if(k==60.||k==64.||k==68.){float bed_=vAt.y/.46+mid.r*.55,id_=floor(bed_),f=fract(bed_);c*=.86+.20*dice(vec2(id_,luck*9.))+.20*(mid.r-.5)+.14*(wide.r-.5);c*=1.-.20*smoothstep(.10,.0,min(f,1.-f))*close;c*=1.-.22*smoothstep(.5,.8,texture2D(grain,vec2(g.x*.17,g.y*.02+luck)).r);lean.y=(smoothstep(.12,0.,f)-smoothstep(.88,1.,f))*.25*close;rough_=.92;bump_=.55;}
if(k==61.){vec2 p=q/vec2(1.5,2.1);vec2 id=floor(p),f=fract(p);float e=min(min(f.x,1.-f.x)*1.5,min(f.y,1.-f.y)*2.1),px=max(fwidth(q.x),fwidth(q.y)),gone=smoothstep(.05,.3,px);c*=.80+.30*dice(id+luck*31.)+.30*(mid.r-.5);c*=1.-.6*smoothstep(.03+px,.012,e)*(1.-gone);float rub=smoothstep(.60,.72,mid.g*.6+fine.r*.4);c=mix(c,${METAL}*.8,rub*.35+.5*smoothstep(.09,.05,e)*smoothstep(.02,.04,e)*(1.-gone));vec2 v_=abs(f-.5)*vec2(1.5,2.1)-vec2(.62,.92);float nail=smoothstep(.045,.03,length(v_))*close;c=mix(c,${METAL}*1.2,nail);metal_=.72;rough_=.44+.22*fine.r;bump_=.12;}
else if(k==62.){c*=.72+.42*mid.r+.16*(fine.r-.5);c=mix(c,${GREEN},smoothstep(.58,.80,mid.g*.6+wide.r*.4)*.55);metal_=.85;rough_=.30+.26*fine.r;bump_=.08;}
else if(k==63.){float R=.62,px=max(fwidth(q.x),fwidth(q.y));vec2 p=q/R;float d_=9.;vec2 id_=vec2(0.);for(int n=0;n<4;n++){float row=ceil((p.y-1.)*2.)+float(n),cx=mod(row,2.),x=p.x-cx,at=floor(x*.5+.5)*2.;float d=length(vec2(x-at,p.y-row*.5));if(d<1.){d_=d;id_=vec2(at+cx,row);break;}}
float r=dice(id_+luck*17.),gone=smoothstep(.05,.45,px),rim=smoothstep(.80,.90,d_);vec3 one=r<.07?vec3(.018,.105,.24):r<.42?${METAL}*(.55+.6*r):c*(.7+.75*r);c=mix(one,mix(c,${METAL},.28),gone);c=mix(c,${METAL}*1.25,rim*.75*(1.-gone));c*=1.-.45*smoothstep(.75,.25,d_)*(1.-gone)*.6;c*=.82+.36*mid.r;lean.y+=(d_-.5)*.45*(1.-gone);metal_=.7;rough_=.36+.25*fine.r;bump_=.06;}
else if(k==64.||k==68.){vec3 T=normalize(cross(vec3(0.,1.,0.),N)),d=normalize(vec3(dot(look,T),look.y,max(.03,-dot(look,N))));float shop=k==68.?1.:0.,hi=shop>.5?${GROUND.toFixed(1)}:${STOREY.toFixed(1)},W=shop>.5?3.3:1.95,y=shop>.5?q.y:mod(q.y-${GROUND.toFixed(1)},hi);vec2 id=vec2(floor(q.x/W),shop>.5?0.:1.+floor((q.y-${GROUND.toFixed(1)})/hi)),p=vec2((fract(q.x/W)-.5)*W,y);float r=dice(id+luck*91.),r2=dice(id*3.1+luck*53.+7.),px=max(fwidth(q.x),fwidth(q.y));
float h_=shop>.5?1.12:.48,lo=shop>.5?.0:.75,spring=shop>.5?2.05:1.75,rise_=h_*1.55,cx=(rise_*rise_-h_*h_)/(2.*h_);
// (A pointed arch: where two circles overlap.)
#define POINTED(v) max((v).y>spring?length(vec2(abs((v).x)+cx,(v).y-spring))-(cx+h_):abs((v).x)-h_,lo-(v).y)
float e=POINTED(p);
if(e>0.){float frame=smoothstep(.17+px*.5,.15,e),in_=smoothstep(.05,.02,e);c=mix(c,${METAL}*(.7+.5*fine.r),frame);metal_=.8*frame;rough_=mix(rough_,.36,frame);bump_=mix(bump_,.05,frame);c*=1.-.35*in_-.30*smoothstep(.42,.17,e)*(1.-frame);
 // (A band of small blue enamel and brass over each storey.)
 float b_=abs(y-hi+.24);if(b_<.17){vec2 m=vec2(fract(q.x/.34)-.5,(y-hi+.24)/.34);float dia=abs(m.x)+abs(m.y),gone=smoothstep(.04,.2,px);vec3 tile=mix(${METAL}*.8,dice(floor(vec2(q.x/.34,id.y))+luck*5.)<.5?vec3(.018,.105,.24):vec3(.30,.10,.035),smoothstep(.40,.36,dia));c=mix(tile,vec3(.22,.13,.06),gone);rough_=.32;metal_=.35;bump_=.02;lean*=.2;}
 glow=vec3(1.,.42,.10)*exp(-e*2.6)*(.02+.16*lamps)*step(.25,r2)*(shop>.5?1.6:1.);}
else{glass_=1.;rough_=.12;bump_=0.;lean=vec2(0.);float on=step(.28,r2),far_=smoothstep(.10,.45,px);vec3 o=vec3(p,0.);float back=shop>.5?3.4:2.6,half_=W*.75;vec3 inv=1./max(abs(d),vec3(1e-3))*sign(d+1e-6);float tx=((d.x>0.?half_:-half_)-o.x)*inv.x,ty=((d.y>0.?hi-.15:0.)-o.y)*inv.y,tz=back/d.z,t=min(tz,min(tx,ty));vec3 s=o+d*t;vec3 warm_=vec3(1.,.46,.14),in_=vec3(.36,.20,.09)*(.6+.5*texture2D(grain,s.xy*.3+s.z*.2+id*.3).r);
 if(ty<tx&&ty<tz)in_=d.y>0.?vec3(.20,.11,.06):vec3(.26,.13,.07)*(.6+.8*step(.5,fract(s.x*1.4)));
 vec3 lamp_=vec3((r-.5)*.5,hi-1.35,1.2+r);float near_=dot(lamp_-o,d),miss=length(lamp_-o-d*near_);float l=length(s-lamp_);in_*=warm_*(2.4/(.35+l*l*.95));
 if(shop>.5&&ty>t){float along_=t==tz?s.x:s.z*sign(d.x)+7.;float what=floor(r*4.999),pace=what==1.?.24:what==2.?1.3:what==3.?.6:.42,u=(s.y-.55)/.66,row=floor(u);
  // (By the shop: 0 jars, 1 bottles, 2 rolls of cloth, 3 wheels and rings of brass, 4 lamps that burn.)
  if(u>0.&&row<4.){vec2 h=vec2(along_/pace,row),hid=floor(h);float hd=dice(hid+id*5.+luck*17.);vec2 v=vec2((fract(h.x)-.5)*pace,fract(u)*.66);float big=what==1.?.05+.02*hd:what==2.?.10:what==3.?.18+.08*hd:.09+.08*hd,body=length((v-vec2(0.,big+.05))/vec2(1.,hd>.6?1.5:1.));
  if(what==0.){float y_=(v.y-.05)/(big*2.6);body=y_>1.?9.:abs(v.x)/mix(.45,1.,smoothstep(.0,.35,y_)*smoothstep(1.,.55,y_)+.15);}
  if(what==1.)body=v.y>.34+.14*hd||v.y<.04?9.:abs(v.x)/mix(1.,.35,smoothstep(.18+.1*hd,.27+.1*hd,v.y));
  if(what==2.){vec2 w=vec2(v.x,mod(v.y-.04,.2)-.1);body=abs(w.x)>.58||v.y>.44?9.:abs(w.y)*1.05;hd=dice(vec2(floor((v.y-.04)/.2)+hid.x*3.,row+luck*9.));}
  if(what==3.){vec2 w=v-vec2(0.,big+.05);float l_=length(w),a_=atan(w.y,w.x),R_=big*(1.+.09*step(0.,sin(a_*14.)));body=l_>R_*.66||l_<R_*.22||(abs(sin(a_*2.))<.22)?l_*big/R_:9.;hd=.1+.15*hd;}vec3 hue=hd<.3?vec3(.50,.27,.08):hd<.5?vec3(.03,.13,.28):hd<.75?vec3(.42,.14,.05):vec3(.62,.48,.28);in_=mix(in_,hue*(what==4.?warm_*(6.+9.*smoothstep(-big,big,v.y-big)):vec3(1.,.72,.46)*(.55+.75*smoothstep(-big,big,v.y-big))*(2.2/(.5+l*l*.6))),smoothstep(big,big-.015-px*2.,body));in_=mix(in_,vec3(.10,.05,.025),step(v.y,.04));}}
 in_+=warm_*exp(-miss*3.2)*.8;in_=mix(in_,vec3(3.2,1.7,.62),smoothstep(.15,.11,miss));
 // (Cloth to one side; lattice of brass before every third window; at a stall a counter.)
 if(shop<.5&&r>.45){vec2 v=p+d.xy/d.z*.2;float side_=r>.72?1.:-1.;if(side_*v.x>-.05+.06*sin(v.y*2.+r*9.)){float fold=.5+.5*sin(v.x*38.+sin(v.y*1.3));in_=mix(in_,(r2>.6?vec3(.38,.13,.05):r2>.4?vec3(.04,.13,.24):vec3(.48,.34,.18))*(.35+.6*fold),.9);}}
 float bright=on*(.12+1.1*lamps)+.16*indoors*(1.-on)+.02;bright=shop>.5?max(bright,.7+.7*lamps):bright;in_=mix(in_,vec3(.52,.27,.10),far_);glow=in_*bright;c=vec3(.012,.009,.007);
 if(shop<.5&&r2>.62){vec2 v=p*7.;v.x*=1.1547;v.y+=.5*mod(floor(v.x),2.);v=abs(fract(v)-.5);float hex=abs(max(v.x*1.5+v.y,v.y*2.)-1.),bar_=smoothstep(.26+px*3.,.16,hex)*(1.-far_)+.45*far_;c=mix(c,${METAL}*.55,bar_);glow*=1.-bar_;metal_=.7*bar_;}
 if(shop<.5&&r2<.10){c=${GREEN}*.6;glow*=.04;}
 if(shop>.5&&r2>.86){vec2 v=p+d.xy/d.z*.15;float cut_=.95+.12*sin(v.x*5.+r*9.),fold=.5+.5*sin(v.x*21.+sin(v.y*2.));if(v.y>cut_){vec3 one=r<.4?vec3(.30,.095,.035):r<.7?vec3(.40,.27,.13):vec3(.05,.10,.16);c=one*(.5+.5*fold);c*=1.-.35*smoothstep(.12,.0,v.y-cut_);glow=c*vec3(1.,.55,.24)*(.25+.35*lamps);glass_=0.;rough_=.95;}}
 if(shop>.5&&r2<.26){float x=p.x/h_;float ribs=smoothstep(.06,.02,abs(fract(p.x/.28)-.5)*.28)+smoothstep(.03,.015,abs(p.x));c=mix(vec3(.075,.042,.026),${METAL}*.7,min(1.,ribs));glow=vec3(0.);metal_=.6;rough_=.4;}}}
else if(k==65.){float s=q.x*1.6,b=fract(s),w=fwidth(s);float stripe=mix(smoothstep(.30-w,.30+w,abs(b-.5)),.4,smoothstep(.4,1.2,w)),thin=(1.-smoothstep(.02,.02+w,abs(abs(b-.5)-.22)))*(1.-smoothstep(.1,.5,w));c=mix(c,vec3(.60,.42,.22),stripe*step(.35,luck));c=mix(c,vec3(.018,.09,.20),thin*step(.35,luck));c*=.86+.22*mid.r+sin(q.x*330.)*sin(q.y*330.)*.10*close;float through=max(0.,dot(-N,toSun));glow=c*through*.55*step(.05,sunTint.r)*airy.y+c*vec3(1.,.5,.2)*lamps*.10;lean+=(texture2D(grain,g*.9).ba-.5)*.5*close;rough_=.95;}
else if(k==66.){c*=vec3(1.05,.95,.82);float r_=length(vAt.xz),row=floor(r_/.8),n=max(8.,floor(row*4.6)),t=atan(vAt.z,vAt.x)/6.28318*n+.5*mod(row,2.),px=max(fwidth(vAt.x),fwidth(vAt.z)),jr=min(fract(r_/.8),1.-fract(r_/.8))*.8,ja=min(fract(t),1.-fract(t))*r_*6.28318/n,j=min(jr,ja),id=dice(vec2(floor(t),row));c*=.74+.34*id+.22*(mid.r-.5)+.18*(wide.r-.5);c*=mix(1.-.5*smoothstep(.035+px*.7,.012,j),1.,smoothstep(.12,.6,px));float drift=smoothstep(.52,.74,mid.r*.45+wide.g*.4+fine.r*.15);c=mix(c,vec3(.60,.36,.16)*(.85+.3*fine.r),drift*.55);lean.y=sin((g.y+mid.r)*30.)*.05*drift*close;rough_=.55+.35*drift+.15*fine.r-.18*smoothstep(.55,.75,wide.b);bump_=.25;}
else if(k==67.){float v_=abs(texture2D(grain,g*.06+luck).r-.5);c*=.8+.4*mid.r;c=mix(c,${METAL}*.7,smoothstep(.02,.0,v_)*.6);rough_=.20+.16*fine.r;bump_=.02;}
else if(k==69.){c*=.55+.65*q.y+.2*(mid.r-.5);c=mix(c,vec3(.42,.16,.06),smoothstep(.75,1.,q.y)*.6);rough_=.6;}
else if(k==70.){float fade=smoothstep(70.,10.,off),steep=1.-N.y,z_=vAt.z-176.,way_=vAt.x-22.*sin(max(0.,z_)*.011),beaten=smoothstep(4.6,2.6,abs(way_)+.8*(mid.r-.5))*step(0.,z_);
// (Ripples: straight lines that only wander a little, now and then one that ends; the way of the caravans, with ruts in it.)
float p_=dot(g,vec2(.42,.91))*6.4+wide.r*5.+mid.r*.9,ph=p_*6.28318*.62,here=smoothstep(.36,.60,wide.b*.7+mid.g*.3)*(1.-beaten);c*=.95+.10*(mid.r-.5)+.09*(fine.r-.5);c*=1.-.9*steep;c=mix(c,c*vec3(1.04,.90,.76),smoothstep(.0,.16,steep));
lean+=vec2(.42,.91)*cos(ph)*.24*fade*here;c*=1.+.055*sin(ph)*fade*here;c=mix(c,vec3(.36,.20,.085)*(.8+.45*mid.r),beaten*.62);float rut=smoothstep(.22,.08,abs(abs(way_)-.85))*beaten*fade;c*=1.-.3*rut;rough_=.96;bump_=.35;}
else if(k==71.){float l=vAt.y/9.+wide.r*1.6,id_=floor(l),f=fract(l);c*=.68+.55*dice(vec2(id_,3.))+.3*(wide.g-.5);c*=1.-.3*smoothstep(.18,.0,f);c*=.86+.3*smoothstep(.35,.65,texture2D(grain,vec2(q.x*.004,q.y*.0008)).r);rough_=1.;bump_=.9;}
`;
export const KESSARI = Object.freeze({ key: "kessari", kinds: KINDS });
