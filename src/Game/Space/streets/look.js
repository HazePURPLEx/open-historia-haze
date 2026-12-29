/*! Open Historia — what the houses, quays and bridges of a real town are made of © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// walk/stuff.js draws what every city has: walls with rooms behind their windows, glass, paint. These are a town's own, by the numbers of houses.js MADE.
import { createStuff } from "../walk/stuff.js";
import { FIRST, FLOOR, MADE } from "./houses.js";
import { PAVING } from "./paving.js";

/** The colour of the street's lamps. */
export const WARM = "vec3(1.,.62,.30)";
export const KINDS = `else if(k==${MADE.lead}.){c*=.72+.35*mid.r+.30*(wide.r-.5)+.12*(fine.r-.5);float s1=line(fract(q.x/2.6)-.5,.012);c*=1.-.25*s1*smoothstep(160.,20.,off);rough_=.85;bump_=.12;}
else if(k==${MADE.slate}.){float r_=q.y/.32,cl=q.x/.30+.5*mod(floor(r_),2.),row=fract(r_);c*=.78+.30*dice(floor(vec2(cl,r_)))*smoothstep(90.,15.,off)+.25*mid.r;c*=1.-.35*smoothstep(.16,.0,row)*smoothstep(70.,12.,off);c*=vec3(1.,.95,.86);rough_=.84;bump_=.1;}
else if(k==${MADE.plain}.){c*=.88+.16*mid.r+.16*(wide.r-.5);c*=1.-.14*smoothstep(.45,.75,texture2D(grain,vec2(g.x*.13,g.y*.014)).r);rough_=.92;bump_=.35;
 if(worn>.5&&an.y<.5){float clay=smoothstep(.10,.22,max(vTint.r,max(vTint.g,vTint.b))-min(vTint.r,min(vTint.g,vTint.b)));vec3 a;vec2 b;float e;worked(g,0.,2.);a=skin;b=lies;e=dull;worked(g+luck*5.,1.,2.);a=mix(vec3(dot(a,vec3(.333))),a,.4);skin=mix(skin,mix(vec3(1.),a,.75)*mix(vec3(1.),mix(vec3(dot(skin,vec3(.333))),skin,.4),.30),clay);lies=mix(lies*.8,b*.8,clay);c*=mix(vec3(1.),skin,.9);lean+=lies*.6;bump_=.15;float foot=smoothstep(1.25,.05,q.y+.7*(mid.r-.5));c*=1.-.35*foot*step(q.y,4.);}}
else if(k==${MADE.stone}.){vec2 p=vec2(q.x/1.25,q.y/.52);p.x+=.5*mod(floor(p.y),2.);vec2 f=fract(p),e=min(f,1.-f)*vec2(1.25,.52);c*=.74+.26*dice(floor(p))*smoothstep(120.,30.,off)+.30*mid.r+.2*(wide.r-.5);c*=1.-.45*smoothstep(.022+fwidth(q.x)*.5,.004,min(e.x,e.y))*smoothstep(70.,16.,off)*step(an.y,.5);rough_=.9;bump_=.3;}
else if(k==${MADE.leaf}.){c*=.55+.9*texture2D(grain,g*.31).r*smoothstep(1500.,300.,off)+.45*smoothstep(300.,1500.,off);rough_=1.;bump_=1.;}
else if(k==${MADE.paved}.){c=flags(q,off,rough_,lean);bump_=0.;}
else if(k==${MADE.road}.){c=asphalt(vec2(q.x,q.y),q.x,q.y,luck*16.,0.,99.,off,rough_,lean);bump_=0.;}
else if(k==${MADE.rails}.){c=rails(abs(q.y)>1.1?abs(q.y)-1.7:q.y,q.x,q,off,rough_,lean);bump_=0.;}
else if(k==${MADE.gothic}.){vec2 cell=vec2(1.62,5.4),p=q,id=floor(p/cell);p-=id*cell;float x=abs(p.x-.81),y=p.y,arch=3.75+.75*sqrt(max(0.,1.-pow(x/.46,1.6))),soft=1.-smoothstep(.25,1.1,fwidth(q.x)),win=step(x,.46)*step(1.35,y)*step(y,arch),bar=max(step(x,.035),step(abs(mod(y,1.2)-.6),.03)),rib=smoothstep(.62,.70,x),tr=step(abs(fract(q.x/.54)-.5),.10)*step(y,1.1)*step(.2,y);
 c*=.80+.30*mid.r+.16*(wide.r-.5);c*=1.-.26*smoothstep(.45,.75,texture2D(grain,vec2(g.x*.13,g.y*.014)).r);vec2 bl=vec2(q.x/.62,q.y/.34);bl.x+=.5*mod(floor(bl.y),2.);c*=.90+.18*dice(floor(bl))*close;vec3 st=c;c=mix(c,c*.70,step(x,.60)*step(1.15,y)*step(y,arch+.25)*(1.-win));c=mix(c,c*.62,tr);c=mix(c,c*1.14,rib);c*=1.-.35*line(y-.12,.05)-.3*line(y-1.15,.04);
 if(win>.5&&bar<.5){c=vec3(.018,.022,.028);rough_=.16;glow+=lamps*step(.6,dice(id+luck*91.))*vec3(.36,.24,.12);}else rough_=.88;c=mix(st*.72,c,soft);bump_=.2;}
else if(k==${MADE.gloss}.){rough_=.24;c*=.94+.10*mid.r;}
else if(k==${MADE.dark}.){c=vec3(.012,.014,.016);rough_=.06;}
// The walls of the houses seen close: bricks where they have the colour of bricks, blocks of stone where they don't, and white sashes with bars in the windows of the older ones.
if(k==${MADE.lit}.){c=vTint*.8;glow=vTint*vec3(1.,.80,.55)*lamps*9.;rough_=.35;}
else if(k==${MADE.iron}.){c*=.86+.22*mid.r;rough_=.62;metal_=.15;}
else if(k==${MADE.dial}.){c=vTint*.95;glow=vTint*vec3(1.,.90,.70)*lamps*1.5;rough_=.5;}
if((k==4.||k==${MADE.plain}.)&&an.y<.5&&off<140.){
 float pane_=0.;if(k==4.&&luck<.5){float low=q.y<${FIRST.toFixed(1)}?1.:0.,hi=low>.5?${FIRST.toFixed(1)}:${FLOOR.toFixed(1)};vec2 p=vec2(mod(q.x,3.1),low>.5?q.y:mod(q.y-${FIRST.toFixed(1)},hi)),lo=vec2(.72,low>.5?1.05:.85),up=vec2(2.38,low>.5?3.5:2.85);if(all(greaterThan(p,lo))&&all(lessThan(p,up))){pane_=1.;vec3 T=normalize(cross(vec3(0.,1.,0.),N));vec2 at=p+vec2(dot(look,T),look.y)/max(.02,-dot(look,N))*.17;vec2 e=min(at-lo,up-at),px=fwidth(p);if(min(e.x,e.y)>0.){float mid_=(lo.y+up.y)*.5,bars=min(abs(mod(at.x-lo.x,.5533)-.0),.5533-mod(at.x-lo.x,.5533)),rows_=(up.y-lo.y)*.25,barh=min(mod(at.y-lo.y,rows_),rows_-mod(at.y-lo.y,rows_));float on=max(max(1.-smoothstep(.075-px.x,.075+px.x,min(e.x,e.y)),1.-smoothstep(.03,.03+px.y*2.,abs(at.y-mid_))),max(stripe(bars,.026,px.x*1.5),stripe(barh,.026,px.y*1.5)));on*=smoothstep(140.,70.,off);if(on>.5){glass_=0.;glow=vec3(0.);rough_=.42;bump_=0.;lean=vec2(0.);}c=mix(c,vec3(.50,.485,.44)*(.85+.2*mid.r),on);glow*=1.-on;}}}
 if(k==4.&&luck>=.5){float low=q.y<${FIRST.toFixed(1)}?1.:0.,hi=low>.5?${FIRST.toFixed(1)}:${FLOOR.toFixed(1)};vec2 p=vec2(mod(q.x,3.1),low>.5?q.y:mod(q.y-${FIRST.toFixed(1)},hi)),lo=vec2(.35,low>.5?1.05:.32),up=vec2(2.75,low>.5?3.5:2.9),px=fwidth(p);if(all(greaterThan(p,lo))&&all(lessThan(p,up))){pane_=1.;vec2 e=min(p-lo,up-p);float on=max(1.-smoothstep(.085-px.x,.085+px.x,min(e.x,e.y)),max(stripe(p.x-1.55,.07,px.x*1.5),stripe(p.y-lo.y-(up.y-lo.y)*.72,.055,px.y*1.5)));on*=smoothstep(140.,90.,off);glow*=.30;c=mix(c,vec3(.045,.047,.05),on);if(on>.5){glass_=0.;glow=vec3(0.);rough_=.40;bump_=0.;lean=vec2(0.);}}}
 if(pane_<.5){float most=max(vTint.r,max(vTint.g,vTint.b)),least=min(vTint.r,min(vTint.g,vTint.b)),clay=step(.46,1.-least/max(most,.001)),in_=smoothstep(34.,9.,off);
  vec2 size=mix(vec2(.92,.36),vec2(.225,.075),clay),b=q/size;b.x+=.5*mod(floor(b.y),2.);vec2 id=floor(b),f=fract(b),e=min(f,1.-f)*size;float own=dice(id+luck*13.),joint=mix(.006,.005,clay),px=length(fwidth(q))*.5,seam=smoothstep(joint+px,joint-px*.5,min(e.x,e.y))*min(1.,joint*2.5/max(px,.0005));
  float rust_=step(q.y,4.2)*step(.45,fract(luck*37.))*(1.-clay)*step(luck,.5);if(rust_>.5){vec2 z_=vec2(1.55,.525),k_=q/z_;k_.x+=.5*mod(floor(k_.y),2.);vec2 h_=fract(k_),w_=min(h_,1.-h_)*z_;id=floor(k_);own=dice(id+luck*13.);seam=smoothstep(.034+px,.020-px*.5,min(w_.x,w_.y));f=mix(vec2(.5),h_,step(min(w_.x,w_.y),.05));}vec3 body=vTint*(.72+.46*mid.r+.22*(wide.r-.5));body*=1.-.30*smoothstep(.42,.78,texture2D(grain,vec2(g.x*.13,g.y*.014+luck*7.)).r);
  vec3 brick=body*(.80+.38*own)*mix(vec3(1.),vec3(1.08,.95,.88),step(.82,own))*(.82+.36*texture2D(grain,g*2.7).r);brick=mix(brick,vTint*vec3(.46,.42,.42),step(.965,own));brick=mix(brick,vec3(.30,.27,.22)*(.6+.5*mid.r),seam*.85);
  vec3 block_=body*(.90+.18*own)*(.86+.26*fine.r);block_*=1.-.42*seam;
  c=mix(c,mix(block_,brick*mix(1.08,1.,in_),clay),mix(.70,.94,clay));rough_=.90;lean=lean*mix(.35,.12,clay)+(f-.5)*seam*.5;float foot=smoothstep(1.3,.05,q.y+.7*(mid.r-.5))*step(q.y,4.);c*=1.-.40*foot;}}
// By night: the light of the street on the foot of the walls, and Parliament and its like lit from below.
if(lamps>.01&&(an.y<.6||k==${MADE.iron}.)&&glass_<.5&&k!=${MADE.lit}.&&k!=${MADE.dial}.)glow+=c*${WARM}*lamps*(k==${MADE.iron}.?1.6:k==${MADE.gothic}.||k==${MADE.stone}.?.75*exp(-max(0.,q.y)*.016)*(.75+.5*wide.r):.62*exp(-max(0.,q.y)*.13)*(.45+1.1*wide.g)+.03);
`;
/** `all`: what the picture of a place shares (walk/scene.js). (No red dust and no sand lies on it: that is another world's.) */
export const townStuff = (all) => createStuff({ ...all, dusted: { value: 0 }, sandy: { value: 0 } }, { extra: { key: "town", head: PAVING, kinds: KINDS } });
