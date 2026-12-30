/*! Open Historia — how the exotic worlds are drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What globeGl.js draws more, or otherwise, for one of the exotic worlds (exotic.js, `odd`). Each has a program of its own, made the first time one is
// looked at, so that every other world is drawn exactly as before and as quickly. Four places in the picture: `head` before it, `ground` once the ground has its
// colour, `light` once that is lit, and `end` over all of it, beside the ball too. `reach`: how far from its middle there is anything to see, in its own radii. `EYE`: how far from the middle he is who looks, so that nothing behind him is drawn.
import { GLASS_BALL, GLASSY } from "./glassGl.js";
import { homeParts } from "./homesGl.js";

// Whoever draws a ball says which way of it he looks along: on the map all of it is seen from one side (this one), and from a ship each point from where he is (fly/oddWorld.js).
const TURNED = `
vec3 own(vec3 v){float c=cos(tilt),s=sin(tilt),y=v.y*c+v.z*s,z=-v.y*s+v.z*c;return vec3(z*cos(lon)-v.x*sin(lon),y,v.x*cos(lon)+z*sin(lon));}
vec3 seen(vec3 w){float c=cos(tilt),s=sin(tilt),x=-w.x*sin(lon)+w.z*cos(lon),z=w.x*cos(lon)+w.z*sin(lon);return vec3(x,w.y*c-z*s,w.y*s+z*c);}
`;
const WAYS = `
vec3 h3(ivec3 p){return vec3(hs(p),hs(p+ivec3(71,13,5)),hs(p+ivec3(17,131,47)));}
float ridge(vec3 p,int o){float s=0.,a=.5,t=0.;for(int i=0;i<o+still;i++){s+=a*(1.-abs(n3(p)*2.-1.));t+=a;a*=.5;p=vec3(p.x*1.6+p.y*1.2+7.1,-p.x*1.2+p.y*1.6+3.3,p.z*2.01+1.7);}return s/t;}
// The cell of broken-up space a point is in: how far to its middle, how far to its edge, and three numbers of its own.
vec2 cell(vec3 p,out vec3 its){ivec3 i=ivec3(floor(p));vec3 f=fract(p);float a=9.,b=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){ivec3 g=ivec3(x,y,z);vec3 k=h3(i+g),d=vec3(g)+k-f;float q=dot(d,d);if(q<a){b=a;a=q;its=h3(i+g+ivec3(311,7,91));}else b=min(b,q);}return sqrt(vec2(a,b));}`;

export const ODD = Object.freeze({
  // An eye world: its star stands over one spot for ever. There the ice is a sea under one great wheel of cloud, round it a belt of floes, and the rest is frozen, its far side in the dark.
  1: { reach: 1.16, head: "", ground: `
    float away=acos(clamp(wp.x,-1.,1.))+(n2-.5)*.24+(fbm(wp*4.+3.,4)-.5)*.34;vec3 its;float open=down(.70,.62,away);
    vec3 water=mix(vec3(.035,.30,.34),vec3(.004,.045,.11),st(.62,.22,away)*.9+.1)*(.8+.4*n2);
    float crack=st(.90,.975,ridge(wp*3.1,4)),thin=st(.88,.97,ridge(wp*9.+4.,3));vec3 sheet=mix(vec3(.60,.72,.80),vec3(.90,.94,.96),fbm(wp*5.,4)*.7+n1*.3);sheet=mix(sheet,vec3(.10,.30,.42),crack*.75);sheet=mix(sheet,vec3(.22,.44,.55),thin*.4);sheet=mix(sheet,vec3(.36,.27,.20),st(.55,.75,fbm(wp*2.3+11.,4))*.35);
    vec2 slab=cell(wp*15.+n2*1.5,its);float part=st(.62,1.02,away),lead=slab.y-slab.x,plate=st(.34-.34*part,.44-.34*part,lead+(its.x-.5)*.5*(1.-part));vec3 floe=mix(vec3(.72,.82,.87),vec3(.93,.96,.97),its.y)*(.85+.3*n1);
    col=mix(mix(water,floe,plate*st(.52,.72,away)),sheet,st(.98,1.16,away));shine=(1.-plate*st(.52,.72,away))*st(1.1,.9,away);ex=.4+3.*st(.9,1.2,away);`,
    light: `
    vec3 bend_=vec3(fbm(wp*3.4+drift*2.,4),fbm(wp*3.4+7.,4),fbm(wp*3.4+15.,4))-.5,sw=normalize(wp+bend_*.34);float ang=acos(clamp(sw.x,-1.,1.)),round_=atan(sw.y,sw.z)+1.9*log(ang+.13)-drift*6.;vec3 q=vec3(cos(round_)*ang,sin(round_)*ang,ang*.8);
    float puff=fbm(q*5.2+vec3(4.,9.,2.)+bend_*2.,6),wisp=ridge(q*8.+bend_*5.+3.,5),dense=puff+.42*(wisp-.62)+.07*sin(round_*2.+puff*5.);
    float wheel=st(.50,.70,dense+.16*st(.52,.16,ang)-.5*down(.085,.03,ang)-.30*st(.34,.95,ang)),veil_=st(.44,.72,dense)*.35*st(1.15,.5,ang);
    float shade_=st(.50,.70,fbm(q*5.2+vec3(4.05,9.04,2.)+bend_*2.,4)+.02);o*=1.-.35*shade_*st(1.,.4,ang)*(1.-wheel);o=mix(o,li*(.10+max(0.,mu))*mix(.50,.98,st(.45,.85,dense))*st(-.1,.25,mu),max(wheel*.95,veil_));`, end: "" },
  // A diamond world: soot and graphite, and on its heights clear stone in facets as wide as countries, each of which shines when the light falls on it.
  2: { reach: 1.16, head: "", ground: `
    float height=fbm(wp*3.4+5.,5)*.8+.13+.62*(ridge(wp*3.,5)-.66),stone=st(.49,.56,height+(n1-.5)*.10)*mix(.35,1.,st(.46,.60,height)),vein=st(.945,.99,ridge(wp*5.5+2.,4))*(1.-stone);vec3 a,b,s1;vec3 at_=wp+(vec3(n1,n2,fbm(wp*9.,3))-.5)*.05;vec2 big=cell(at_*vec3(9.,13.,9.),a),mid_=cell(at_*27.,b),small=cell(wp*96.,s1);
    float seam1=1.-st(.0,.05,big.y-big.x),seam2=1.-st(.0,.09,mid_.y-mid_.x);vec3 soot=mix(vec3(.004,.005,.007),vec3(.030,.031,.035),n2)*(.6+.8*n1);
    vec3 f1=normalize(n+(a-.5)*1.5),f2=normalize(n+(b-.5)*1.3),f3=normalize(n+(s1-.5)*1.7);float inside=pow(max(0.,1.-abs(dot(f1,vec3(0.,0.,1.))*1.1-.35)),2.);
    vec3 clear=vec3(.012,.020,.026)+vec3(.10,.15,.18)*(seam1*.5+seam2*.3);col=mix(soot,clear,stone);col=mix(col,vec3(.40,.60,.68),vein*.7);ex=1.6;`,
    light: `
    vec3 hv2=normalize(SUN+vec3(0.,0.,1.));float day_=st(-.02,.2,mu),g1=pow(max(0.,dot(f1,hv2)),26.),g2=pow(max(0.,dot(f2,hv2)),60.),g3=pow(max(0.,dot(f3,hv2)),150.);vec3 fire=mix(vec3(.72,.9,1.),mix(vec3(1.,.74,.36),vec3(.42,1.,.80),step(.5,b.z)),step(.55,b.z*.5+a.z*.5));
    float l1=max(0.,dot(f1,SUN)),l2=max(0.,dot(f2,SUN)),l3=max(0.,dot(f3,SUN));vec3 tint_=mix(vec3(.74,.86,.92),mix(vec3(.95,.80,.52),vec3(.55,.86,.80),step(.5,a.z)),step(.80,a.y)*.6);
    vec3 cut_=tint_*(pow(l1,6.)*(.10+pow(l2,4.)*.85)+pow(l2,16.)*.55+pow(l3,26.)*.8)+vec3(.05,.17,.24)*(.25+.75*l1)*(.35+.65*l2)*.55+vec3(.16,.40,.50)*inside*.10;
    o+=(stone*(cut_+g1*g2*2.6+g2*fire*1.1+g3*7.*(.4+.6*fire))+(1.-stone)*(g3*.30+pow(l3,9.)*.05)+vein*(g2*1.5+l2*.25))*li*day_+stone*vec3(.22,.36,.42)*pow(1.-z,3.)*.35*dl;`, end: "" },
  // A living light: by day a dark green world; after dusk what grows there shines, along every shore, through every forest, and in the water.
  3: { reach: 1.16, head: "", ground: `
    if(!isSea&&!isLake)col=mix(col,mix(vec3(.012,.085,.080),vec3(.045,.17,.10),n2)*(.6+.8*n1),st(.05,.5,grow)*.9);`,
    light: `
    float late=down(.16,-.12,mu);if(late>0.){vec3 grove;float net=ridge(wp*8.+n2*1.4,5),thread=st(.80,.95,net)*(.35+.65*st(.4,.6,fbm(wp*6.+2.,3))),web=st(.84,.96,ridge(wp*23.+3.,4)),dots=down(.30,.04,cell(wp*88.,grove).x)*st(.62,.9,grove.x),patch_=st(.34,.66,fbm(wp*3.2+21.,4));vec3 hue=mix(vec3(.05,.95,.72),mix(vec3(.55,1.,.20),vec3(1.,.72,.18),st(.55,.75,fbm(wp*2.1+40.,3))),st(.45,.62,fbm(wp*2.7+8.,4)));
      float land_=st(.02,.4,grow)*(isSea||isLake?0.:1.);vec3 glow_=hue*land_*(thread*1.35+web*.75+dots*2.2+.10*patch_)*mix(.35,1.25,patch_);
      if(isSea){float coast=st(900.,60.,sea-hh),swirl=fbm(vec3(wp*11.+4.*fbm(wp*5.,3)),5);glow_=vec3(.02,.55,.95)*(coast*(.10+1.25*st(.46,.72,swirl))+st(.60,.74,swirl)*.42*st(3200.,300.,sea-hh))+vec3(.1,1.,.85)*coast*dots*2.;}
      o+=glow_*late*(1.-k1*.82)*.9;}`, end: "" },
  // A broken world: a piece of it as wide as an ocean is gone, down to the glowing core, and hangs beside it in the pieces it went in.
  4: { reach: 2.9, head: `const vec3 BITE=vec3(.80,.30,.52);
    float bite(vec3 w){return .74*(1.+.55*(fbm(w*2.6+4.,3)-.5)+.20*(ridge(w*7.,3)-.6))-distance(w,BITE*1.0);}
    vec3 heat(float t){return mix(mix(vec3(.55,.035,.004),vec3(1.5,.32,.03),st(.0,.5,t)),vec3(2.6,1.55,.55),st(.5,1.,t))*t;}`, ground: `col=lin(own.rgb)*vec3(.92,.98,1.06)*(1.+((fbm(wp*140.,4)-.5)*1.1+(n1-.5)*.7));`,
    light: `
    float near_=-bite(wp),torn=st(.93,.99,ridge(wp*4.2+7.,4))*st(.60,.02,near_)+st(.10,.0,near_)*.7*st(.35,.6,n2);o=mix(o,heat(min(1.,torn*1.1)),min(1.,torn)*.9);o*=mix(1.,.55,st(.35,.0,near_));`,
    end: `
    float front=r<1.?sqrt(1.-r2):-9.;if(r<1.){vec3 w0=own(vec3(p,front));if(bite(w0)>0.){
      // (Down through the hole, to what is left of the inside.)
      float t=front,last=front;bool met=false;for(int i=0;i<44;i++){t-=.045;if(t<-front)break;if(bite(own(vec3(p,t)))<0.){met=true;break;}last=t;}
      if(met){for(int i=0;i<5;i++){float m=(t+last)*.5;if(bite(own(vec3(p,m)))<0.)t=m;else last=m;}vec3 at=vec3(p,t),w=own(at);float deep=length(w),e2_=.012;vec3 g=vec3(bite(w+vec3(e2_,0.,0.)),bite(w+vec3(0.,e2_,0.)),bite(w+vec3(0.,0.,e2_)))-bite(w);vec3 face=seen(normalize(g));
        float rough=fbm(w*9.,5),seam=ridge(w*6.+3.,5),lit=max(0.,dot(face,SUN))*st(-.3,.35,dot(normalize(at),SUN)+.3),core=st(.60,.36,deep+(rough-.5)*.12),vein=st(.80,.95,seam)*st(.98,.55,deep);
        vec3 rock=mix(vec3(.16,.055,.03),vec3(.30,.21,.15),st(.62,.97,deep))*(.45+1.1*rough)*(1.+.25*sin(deep*70.+rough*6.)*st(.7,.9,deep));o=rock*(lit*1.5+.03)+rock*vec3(1.6,.42,.12)*st(1.,.4,deep)*1.4;o+=heat(clamp(core*(.62+.6*rough)+vein*.62,0.,1.))*1.25;front=t;whole=1.;}
      else{o=vec3(0.);whole=0.;front=-9.;}}}
    // (The dust between the pieces, and the pieces: the largest nearest to the hole.)
    vec3 away_=normalize(BITE);float fog=0.;{vec2 m=seen(away_*1.42).xy;float d=distance(p,m);fog=exp(-d*d*3.2)*(.35+.9*fbm(vec3(p*3.,2.),4))*.20;if(front<seen(away_).z)o+=vec3(1.,.42,.16)*fog*(.4+.6*st(-.6,.4,dot(normalize(vec3(p,.3)),SUN)));}
    for(int i=0;i<46;i++){vec3 k=h3(ivec3(i,i*3+5,9)),k2=h3(ivec3(i*7,2,i+40));float n_=float(i)/46.,big=mix(.17,.012,pow(n_,.42))*(.7+.6*k2.x),out_=1.06+(.10+1.35*n_)*(.45+.9*k2.y);vec3 dir=normalize(away_+(k-.5)*mix(.95,1.75,n_));vec3 c3=seen(dir*out_);vec2 d=p-c3.xy;float q=dot(d,d);if(q>big*big*1.7)continue;
      float zz=sqrt(max(0.,big*big*1.7-q));vec3 f=normalize(vec3(d,zz*.75)),fw=own(f);vec3 cut=normalize(h3(ivec3(i,77,3))-.5),cut2=normalize(h3(ivec3(i,19,8))-.5),cut3=normalize(h3(ivec3(3,i,61))-.5);float flat_=min(min(.62/max(.62,dot(fw,cut)),.66/max(.66,dot(fw,cut2))),.58/max(.58,dot(fw,cut3))),size_=big*1.16*flat_*(.84+.34*(fbm(fw*2.2+float(i)*3.1,3))),cover=clamp((size_-sqrt(q))*R+.5,0.,1.);if(cover<=0.||c3.z+zz*.6<front||c3.z>EYE)continue;
      vec3 bump=normalize(f+(vec3(fbm(fw*4.+float(i),3),fbm(fw*4.+9.+float(i),3),fbm(fw*4.+19.,3))-.5)*.9+seen(cut*step(.62,dot(fw,cut))+cut2*step(.66,dot(fw,cut2))+cut3*step(.58,dot(fw,cut3)))*1.3);float day_=max(0.,dot(bump,SUN)),raw=max(0.,dot(fw,-dir));vec3 rock=mix(vec3(.13,.09,.065),vec3(.36,.29,.23),fbm(fw*5.+float(i),4));vec3 its_=rock*(day_*1.35+.015)+heat(clamp(st(.45,1.,raw)*st(.70,.9,ridge(fw*4.+float(i),3))*1.1*st(1.,.15,n_),0.,1.));o=mix(o,its_,cover);whole=max(whole,cover);}` },
  // An aurora world: so strong a magnet that curtains of light stand round both its poles, higher than its air, and can be seen from its moons.
  5: { reach: 1.42, head: "", ground: "", light: "", end: `
    if(r<1.38){float top=sqrt(max(0.,1.38*1.38-r2)),low_=r<1.?sqrt(1.-r2):-top,by=(top-low_)/52.,t=top-by*hs(ivec3(gl_FragCoord.xy,3));vec3 sum=vec3(0.),pole=normalize(vec3(.24,.93,-.20)),e1=normalize(cross(pole,vec3(0.,0.,1.))),e2_=cross(pole,e1);
      for(int i=0;i<52;i++){vec3 q=vec3(p,t);t-=by;if(q.z>EYE)continue;float d=length(q),h=(d-1.)/.38;if(h<0.||h>1.)continue;vec3 w=own(q)/d;float s=dot(w,pole),side=sign(s);s=abs(s);if(s<.70||s>.985)continue;float a=atan(dot(w,e1),dot(w,e2_))*side;vec3 ring_=vec3(cos(a),sin(a),side*3.);
        float wave=.045*(fbm(ring_*2.1+drift*3.,3)-.5)*2.+.012*sin(a*9.+fbm(ring_*3.,2)*8.),c1=(s-.865-wave)/.0125,c2=(s-.915-wave*.7)/.010,rays=.35+1.1*pow(n3(vec3(ring_.xy*26.,side*5.+drift*8.)),2.),much=(exp(-c1*c1)+.55*exp(-c2*c2)*st(.4,.6,fbm(ring_*1.3+7.,2)))*rays*st(.30,.62,fbm(ring_*1.15+20.,3)+.12);
        float tall=.45+.75*n3(vec3(ring_.xy*9.,side*2.)),fall=st(.0,.03,h)*exp(-h*4.2/tall);sum+=mix(vec3(.10,1.,.42),mix(vec3(.06,.72,.80),vec3(1.,.16,.22),st(.26,.55,h/tall)),st(.10,.30,h/tall))*much*fall*mix(1.,.45,st(-.1,.6,dot(normalize(q),SUN)));}
      o+=sum*by*16.;
      if(r<1.){vec3 w=own(vec3(p,low_));float s=abs(dot(w,pole));o+=vec3(.04,.42,.22)*exp(-pow((s-.88)/.07,2.))*.16*st(.35,-.1,dot(vec3(p,low_),SUN));}}` },
});
// (The world of glass is none of the exotic kinds, but it is drawn as one: glassGl.js.)
export const oddParts = (odd, turned = TURNED) => { const it = odd === GLASSY ? GLASS_BALL : ODD[odd] || homeParts(odd); return it ? { head: turned + WAYS + it.head + (it.turned || ""), ground: it.ground, light: it.light, end: it.end, reach: it.reach } : { head: "", ground: "", light: "", end: "", reach: 1.16 }; };
