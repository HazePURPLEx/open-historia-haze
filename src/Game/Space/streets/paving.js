/*! Open Historia — what the ground of a town is made of, seen from close by and from far off © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// GLSL for the ground (ground.js) and for the bridges (look.js): asphalt with its wheel tracks, patches, paint and iron, flags of stone in courses, kerbs of granite, and lawn. Places are in metres.
// It needs `grain`, walk/stuff.js createGrain. `s_`: how far along the road, `v_`: how far to the side of its middle, `half_`: from there to the kerb, `free_`: how far from the nearest crossing.
export const PAVING = `
float chance(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec4 pebbles(vec2 p){vec2 i=floor(p),f=fract(p);float best=9.;vec2 to=vec2(0.);float id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y)),h=i+o;vec2 r=o+vec2(chance(h),chance(h+17.3))-f;float d=dot(r,r);if(d<best){best=d;to=r;id=chance(h+5.1);}}return vec4(sqrt(best),id,to);}
// A stripe of paint \`w\` wide at x=0, as soft as a point of the picture is wide.
float stripe(float x,float w,float px){return smoothstep(w*.5+px*.6,w*.5-px*.6,abs(x))*min(1.,w/max(px,.0001));}
float dashed(float s,float on,float all,float px){float x=mod(s,all);return smoothstep(0.,px,x)*smoothstep(on+px,on,x);}
vec3 asphalt(vec2 p,float s_,float v_,float half_,float way1,float free_,float off,out float rough_,out vec2 lean){
 vec4 a=texture2D(grain,p*1.9),b=texture2D(grain,p.yx*.61+.3),d=texture2D(grain,p*.13+.2),w=texture2D(grain,p*.031+.6);float near_=smoothstep(16.,3.,off),mid_=smoothstep(60.,12.,off),px=max(length(fwidth(p)),.004);vec4 s=vec4(.4,.5,0.,0.);if(near_>0.)s=pebbles(p*62.);
 float tone=.80+.34*(b.r-.5)+.42*(d.r-.5)+.30*(w.r-.5);vec3 c=vec3(.098,.086,.070)*tone;c*=1.+(a.r-.5)*.55*mid_;c*=mix(1.,.50+.95*s.y,near_*.75);c+=vec3(.085,.08,.07)*step(.86,s.y)*smoothstep(.55,.25,s.x)*near_;c*=mix(1.,smoothstep(.75,.35,s.x)*.45+.62,near_);
 // Old repairs, each a little lighter or darker than the road, with a seam of tar round it.
 vec2 cell=vec2(9.,3.1),at=vec2(s_,v_+half_)/cell,id=floor(at),f=(fract(at)-.5)*cell;float luck=chance(id+3.),tar=0.;if(luck>.80){vec2 big=vec2(.8+3.2*chance(id+9.),.45+.75*chance(id+21.)),e=big-abs(f);float in_=min(e.x,e.y),tone2=chance(id+33.);c*=mix(1.,.62+.75*tone2,smoothstep(0.,px,in_));tar=stripe(in_,.035,px)*.8;}
 // Lanes: tyres polish two tracks in each, and oil drips between them.
 float lanes=max(1.,floor(2.*half_/3.1+.2)),lane=2.*half_/lanes,l=mod(v_+half_,lane)-lane*.5+.18*(w.g-.5),track=exp(-pow((abs(l)-.80)/.30,2.)),oil=exp(-pow(l/.26,2.));c*=1.-.20*track*(.6+.8*d.g);c*=1.-.30*oil*smoothstep(.42,.7,b.g*.6+d.r*.5);rough_=.84-.16*track-.10*(d.g-.5);
 float edge=half_-abs(v_);c*=1.-.25*smoothstep(.9,.0,edge)*(.4+d.r);
 // Cracks that wander.
 float cr=abs(texture2D(grain,p*.047+.013*(b.rg-.5)).g-.5);tar=max(tar,smoothstep(.0045,.0015,cr)*smoothstep(.52,.6,w.r)*mid_*.7);c=mix(c,vec3(.017,.017,.018),tar*.88);rough_=mix(rough_,.42,tar);
 // Paint: the middle, the lanes, two yellow lines along the kerb, and a crossing for people where streets meet.
 float wh=0.,ye=0.,open_=smoothstep(5.6,6.,free_),big_=step(4.4,half_);if(half_>3.2){
  if(way1<.5)wh=stripe(v_,.12,px)*mix(dashed(s_,2.,6.,px),dashed(s_,4.,6.,px),big_)*open_;
  if(lanes>3.5||(way1>.5&&lanes>1.5)){float x=mod(v_+half_+lane*.5,lane)-lane*.5;wh=max(wh,stripe(x,.10,px)*dashed(s_,2.,8.,px)*open_*step(.6,edge)*step(way1<.5?lane*.5:-1.,abs(v_)));}
  ye=max(stripe(edge-.30,.075,px),stripe(edge-.52,.075,px))*step(3.,free_)*step(half_,6.8);
  if(half_>4.9){float on=smoothstep(1.2-px,1.2,free_)*smoothstep(4.2,4.2-px,free_);wh=max(wh,on*smoothstep(-px,px,.30-abs(mod(v_+half_,1.2)-.6))*step(.3,edge));wh=max(wh,stripe(free_-5.2,.22,px)*step(.2,edge));ye*=1.-step(free_,6.);}
  else wh=max(wh,stripe(free_-.9,.18,px)*dashed(v_+half_,.55,.85,px));}
 float worn=a.r*.45+b.g*.35+d.g*.35-.20*track;wh*=smoothstep(.20,.42,worn+.16);ye*=smoothstep(.24,.46,worn+.16);vec3 grime=vec3(.86,.83,.77)*(.62+.45*d.r+.2*a.r);c=mix(c,vec3(.66,.655,.62)*grime,wh*.92);c=mix(c,vec3(.60,.40,.055)*grime,ye*.9);rough_=mix(rough_,.62,max(wh,ye));
 lean=(a.ba-.5)*.55*mid_-s.zw*.55*near_*(1.-.6*max(wh,ye))+(b.ba-.5)*.25;
 // Iron: covers in the road and gratings along the kerb.
 vec2 ic=vec2(23.,2.*half_+2.),iq=vec2(s_+11.,v_+half_)/ic,ii=floor(iq);float il=chance(ii+51.);vec2 iu=vec2((fract(iq.x)-.5)*ic.x,v_+half_*(.25-.5*il));float disc=il>.45?length(iu)-.33:max(abs(iu.x)-.34,abs(iu.y)-.31);disc=min(disc,max(abs(mod(s_,16.)-8.)-.24,abs(edge-.24)-.19));if(disc<.07&&off<90.){float in_=smoothstep(0.,-px,disc);vec2 rib=fract(iu*9.);c=mix(vec3(.03),vec3(.085,.075,.066)*(.7+.5*a.r+.35*step(.5,rib.x)*step(.5,rib.y)*near_),in_);rough_=.5;lean*=.6;}
 // It rained not long ago: damp in the hollows.
 float wet=(d.r-.5)*.8+(w.g-.5)*.9+(b.r-.5)*.25+.10*smoothstep(1.1,.1,edge),damp=smoothstep(.17,.34,wet),pool=smoothstep(.47,.53,wet);c*=1.-.45*damp;rough_=mix(rough_,.46,damp);if(pool>0.){c=mix(c,vec3(.020,.021,.020),pool);rough_=mix(rough_,.10,pool);lean*=1.-pool;}
 return c;}
vec3 flags(vec2 p,float off,out float rough_,out vec2 lean){
 vec4 a=texture2D(grain,p*1.7),b=texture2D(grain,p*.47+.4),d=texture2D(grain,p*.11+.7),w=texture2D(grain,p*.033+.1);float v=p.y/.62,row=floor(v),rv=fract(v),L=.74+.42*chance(vec2(row,3.)),u=p.x/L+chance(vec2(row,9.))*7.,i=floor(u);
 float j0=.30*(chance(vec2(i,row))-.5),j1=.30*(chance(vec2(i+1.,row))-.5),fu=fract(u);if(fu<j0){i-=1.;j1=j0;j0=.30*(chance(vec2(i,row))-.5);fu+=1.;}else if(fu>1.+j1){i+=1.;j0=j1;j1=.30*(chance(vec2(i+1.,row))-.5);fu-=1.;}
 float eu=min(fu-j0,1.+j1-fu)*L,ev=min(rv,1.-rv)*.62,e=min(eu,ev)+(b.r-.5)*.012,far_=smoothstep(60.,14.,off);vec2 id=vec2(i,row);float k1=mix(.5,chance(id),far_),k2=mix(.5,chance(id+31.),far_),k3=mix(.5,chance(id+77.),far_);
 vec3 c=mix(vec3(.335,.300,.240),vec3(.270,.262,.245),k1);c=mix(c,vec3(.36,.28,.19),step(.80,k2)*.55);c=mix(c,vec3(.22,.22,.215),step(.86,k3)*.8);c*=.80+.34*k2;c*=.74+.34*b.r+.30*(a.r-.5)*smoothstep(40.,6.,off)+.36*(d.r-.5);c*=1.-.24*smoothstep(.52,.74,w.g+.25*(d.g-.5));
 float gum=9.;if(off<26.)gum=pebbles(p*2.3).x;c=mix(c,vec3(.12,.118,.112),smoothstep(.070,.052,gum)*smoothstep(26.,8.,off)*.75);float crack=0.;if(k3>.74){float t=(fu-.5)*(k1-.5)*1.6+.5+.10*(b.g-.5)+.04*(a.g-.5);crack=smoothstep(.012,.003,abs(rv-t)*.62)*smoothstep(30.,8.,off);}
 float joint=smoothstep(.011+fwidth(p.y)*.5,.002,e);vec3 mortar=mix(vec3(.075,.068,.055),vec3(.060,.080,.030),smoothstep(.5,.66,d.r));c=mix(c,mortar,max(joint*smoothstep(70.,14.,off)*.92,crack*.85));c*=1.-.16*smoothstep(.06,.0,e)*far_;rough_=.80-.12*b.g;lean=(a.ba-.5)*.36+(b.ba-.5)*.22+(vec2(k2,k3)-.5)*.035*far_;float wet=smoothstep(.63,.72,d.g*.55+w.r*.55);c*=1.-.40*wet;rough_=mix(rough_,.55,wet);return c*vec3(.72,.68,.60);}
vec3 kerbstone(float s_,float y,float off,out float rough_,out vec2 lean){vec2 p=vec2(s_,y);vec4 a=texture2D(grain,p*2.1),d=texture2D(grain,p*.2);vec4 s=vec4(.4,.5,0.,0.);float near_=smoothstep(14.,3.,off);if(near_>0.)s=pebbles(p*95.);vec3 c=vec3(.40,.39,.375)*(.72+.3*d.r+.25*(a.r-.5));c*=mix(1.,s.y<.22?.35:s.y>.8?1.42:.92,near_);c*=.86+.22*chance(vec2(floor(s_/.915),1.));float f=fract(s_/.915);c*=.8;c=mix(c,vec3(.05),smoothstep(.007+fwidth(s_)*.4,.001,min(f,1.-f)*.915)*.85*smoothstep(50.,20.,off));rough_=.62;lean=(a.ba-.5)*.3+s.zw*.18*near_;return c*.8;}
vec3 lawn(vec2 p,float off,out float rough_,out vec2 lean){vec4 a=texture2D(grain,p*1.3),b=texture2D(grain,p*.31+.2),d=texture2D(grain,p*.057+.5),w=texture2D(grain,p*.017);vec3 c=mix(vec3(.050,.088,.020),vec3(.105,.125,.035),b.r*.7+.4*(d.r-.5));c=mix(c,vec3(.165,.150,.060),smoothstep(.52,.72,d.g*.7+b.g*.35)*.55);c=mix(c,vec3(.125,.092,.055),smoothstep(.62,.76,d.r*.6+w.g*.5)*.6);c*=.55+.75*a.g+.25*(b.g-.5);rough_=1.;lean=(a.ba-.5)*1.5;return c;}
// Yards and squares: old concrete and tarmac in fields, some of it paved.
vec3 yard(vec2 p,float off,out float rough_,out vec2 lean){vec4 a=texture2D(grain,p*1.1),b=texture2D(grain,p*.23+.2),w=texture2D(grain,p*.021+.4);float hard=smoothstep(.40,.62,w.r*.6+b.r*.4);vec3 c=mix(vec3(.128,.118,.10),vec3(.165,.150,.125),hard)*(.80+.25*b.r+.25*(a.r-.5));vec2 f=abs(fract(p/3.6)-.5);c*=1.-.3*hard*smoothstep(.492-fwidth(p.x)*.2,.497,max(f.x,f.y))*smoothstep(60.,14.,off);c*=1.-.25*smoothstep(.55,.75,texture2D(grain,p*.09).g);rough_=.86;lean=(a.ba-.5)*.5;return c*vec3(1.05,1.,.84);}
// Squares and forecourts: great slabs, larger than those of a pavement.
vec3 slabs(vec2 p,float off,out float rough_,out vec2 lean){vec3 c=flags(p*.58,off*.75,rough_,lean);vec4 w=texture2D(grain,p*.019+.3);return c*(.80+.36*w.r);}
vec3 rails(float v_,float s_,vec2 p,float off,out float rough_,out vec2 lean){vec4 s=pebbles(p*9.),b=texture2D(grain,p*.3);float near_=smoothstep(60.,20.,off);vec3 c=vec3(.15,.13,.115)*(.7+.4*b.r)*mix(1.,.6+.8*s.y,near_);float tie=smoothstep(.13,.11,abs(mod(s_,.65)-.32))*step(abs(v_),1.25)*near_;c=mix(c,vec3(.26,.25,.235)*(.8+.3*b.g),tie*.85);float px=max(fwidth(v_),.004),r=stripe(abs(v_)-.75,.075,px);c=mix(c,vec3(.36,.34,.33),r);rough_=mix(1.,.35,r);lean=s.zw*.4*near_*(1.-r);return c;}
`;
