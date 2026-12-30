/*! Open Historia — how the world of glass is drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One idea: it is one ball of banded glass, poured in layers and struck. Light goes in on the side of its star, passes layers that lie one below the other, and is gathered on the far side. Great breaks go
// straight through all of it, and where they come up they are hairs of light. The floor he walks on and the blades that stand there (walk/glass.js) are cut from the same glass: `BANDS`.
// `bands`: its colours in one line (public/space/worlds/glass/bands.png), taken from the owner's own orb by scripts/space-age/glass-look/bands.py.

/** Its colour at a place on the line of bands, evened out over so much of the line; and how light that is. It wants a sampler `bands`. */
export const BANDS = `vec3 band(float at,float blur){return textureLod(bands,vec2(at,.5),clamp(log2(max(1e-6,blur)*2048.),0.,8.)).rgb;}
float bright(vec3 c){return dot(c,vec3(.25,.45,.3));}`;
/** Where something struck it: cracks that run out from there, and shorter ones across from one to the next. `g`: a place, in metres. How far to the nearest one, whose piece it is, and how far out of all of it. It wants `hs`, `h3` and `n3`. */
export const STRUCK = `vec3 struck(vec2 g){vec3 best=vec3(9.,0.,1.);ivec2 c=ivec2(floor(g/9.));for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){ivec2 i=c+ivec2(x,y);vec3 k=h3(ivec3(i,21));if(k.z<.25)continue;vec2 r=g-(vec2(i)+k.xy)*9.;float R_=1.4+5.5*fract(k.z*37.),d=length(r);if(d>R_)continue;
  float n=floor(9.+9.*fract(k.z*91.)),a=(atan(r.y,r.x)/6.28318+.5)*n+.22*(n3(vec3(g*1.1,5.))-.5)*min(1.,d)/max(1.,d*.8),lo=-9.,hi=99.;for(int s=-1;s<=2;s++){float w=floor(a)+float(s),e=w+.7*(hs(ivec3(i*31,int(mod(w,n))+50))-.5);if(e<=a)lo=max(lo,e);else hi=min(hi,e);}
  float turn_=6.28318/n,sect=floor(mod(lo+.01,n)*5.+100.),mid=(lo+hi)*.5,out_=R_*(.35+.65*hs(ivec3(i*5,int(sect)))),side=d<out_?d*sin(min((a-lo),(hi-a))*turn_):9.,chord=d*cos((a-mid)*turn_),across=9.,ring=0.;for(int s=1;s<5;s++){float at=out_*pow((float(s)-.35+.6*hs(ivec3(i*17,int(sect)*8+s)))/5.,1.4);if(hs(ivec3(i*13,int(sect)*8+s+90))>.5){across=min(across,abs(chord-at));if(chord>at)ring+=1.;}}
  if(d/R_<best.z)best=vec3(min(side,d<out_?across:9.),d<out_?hs(ivec3(i*3,int(sect)*8+int(ring)))+.01:0.,d/R_);}return best;}`;

const BREAKS = 40, VEILS = [0.004, 0.016, 0.05, 0.13, 0.27];
/** The ball, and its number among those with a drawing of their own (exoticGl.js oddParts). */
export const GLASSY = 6;
export const GLASS_BALL = Object.freeze({
  reach: 1.16,
  head: `uniform sampler2D bands; uniform highp int stays;
  ${BANDS}
  ${STRUCK}
  // The great breaks: each goes straight through the ball, and ends where it meets an older one. Which way it faces, and how far off the middle it lies.
  vec4 torn_(int i){return vec4(normalize(h3(ivec3(i,41,8))-.5+vec3(1e-3)),(hs(ivec3(i,7,91))-.5)*1.5);}
  float over_(vec3 q,int i){vec4 k=torn_(i);return dot(q,k.xyz)-k.w;}
  bool there_(vec3 q,int i){if(i<2)return true;bool one=over_(q,int(hs(ivec3(i,3,55))*float(i)))*(hs(ivec3(i,9,12))-.5)>0.;if(i<26||!one)return one;return over_(q,int(hs(ivec3(i,31,5))*float(i)))*(hs(ivec3(i,29,2))-.5)>0.;}
  // Where it was struck: the same blows as in its floor, as wide as a sea, at five places.
  vec3 blows(vec3 q){vec3 best=vec3(9.,0.,1.);for(int i=0;i<5+stays;i++){vec3 c=normalize(i==0?vec3(.47,-.42,.78):i==1?vec3(-.62,.42,.66):h3(ivec3(i,78,3))-.5);float w=i==0?.27:i==1?.15:.10+.2*hs(ivec3(i,5,66));if(dot(q,c)<cos(w))continue;vec3 u=normalize(cross(vec3(.1,1.,.2),c)),v=cross(c,u);vec2 at=i==0?vec2(-4.9,-16.5):i==1?vec2(6.9,-19.6):i==2?vec2(15.8,-1.):i==3?vec2(20.8,-9.2):vec2(18.6,28.);float k=6.6/w;vec2 to=vec2(dot(q,u),dot(q,v))*k;vec3 s=struck(at+to);s.x/=k;if(abs(s.z-length(to)/(i==0||i==4?6.6:i==1?6.8:6.4))>.03)continue;if(s.z<best.z)best=s;}return best;}
  // Where on the line of bands a place in the ball is. (Closer by, finer and finer folds.)
  const vec3 FOLDS[8]=vec3[8](vec3(2.1,0.,0.),vec3(2.1,9.,0.),vec3(2.1,17.,0.),vec3(1.25,3.,1.15),vec3(3.1,8.,.10),vec3(9.,0.,.012),vec3(31.,0.,.004),vec3(170.,0.,.0022));
  float bent(vec3 q,float px){vec3 w=q;float at=0.,by[3];for(int k=0;k<8+stays;k++){if(k==7&&px>=.0008)break;if(k==3){w=q+.10*(vec3(by[0],by[1],by[2])-.5);at=w.y*1.35;}float one=n3(w*FOLDS[k].x+FOLDS[k].y);if(k<3)by[k]=one;else at+=FOLDS[k].z*one*(k==7?down(.0008,.0002,px):1.);}return at;}
  // (And the bands themselves are of thinner ones, and those again.)
  vec3 lines_(float at,float n_,float px){vec3 c=band(at,.0007+px*.55);if(px<.004)c=mix(c,band(at*17.+n_*.31,.0007+px*9.4),.45*down(.004,.0009,px));if(px<.0003)c=mix(c,band(at*290.+n_*.47,.0007+px*160.),.45*down(.0003,.00006,px));return c;}
  float leaves(vec3 q,vec3 d){float b=dot(q,d);return -b+sqrt(max(0.,b*b-dot(q,q)+1.));}
  // (Whatever asks for its noise many times does it in one loop, and the loops stay loops: the number stays is always 0, which Windows' compiler can't know. Else it writes each out, and took six seconds for this ball.)
  const vec2 GRAIN[10]=vec2[10](vec2(4.,0.),vec2(4.,5.),vec2(4.,11.),vec2(60.,0.),vec2(60.,7.),vec2(60.,15.),vec2(210.,0.),vec2(520.,0.),vec2(11.,0.),vec2(6.,9.));
  vec3 glass_(vec3 P,vec3 d,vec3 S,float px,vec2 spot_){vec3 N=P;float flat_=max(0.,-dot(N,d));
    vec3 at_=P,lean_=vec3(0.);float by[11];for(int k=0;k<11+stays;k++){if(k==3)at_=P+.030*(vec3(by[0],by[1],by[2])-.5);by[k]=n3(k<10?P*GRAIN[k].x+GRAIN[k].y:at_*13.);}float near_=9.;for(int i=0;i<${BREAKS}+stays;i++)if(there_(at_,i)){float s=over_(at_,i);near_=min(near_,abs(s)/max(.2,sqrt(1.-pow(dot(torn_(i).xyz,N),2.))));lean_+=h3(ivec3(i,s>0.?1:2,14))-.5;}
    vec3 hit=blows(P),k2=hit.y>0.?h3(ivec3(int(hit.y*99999.),2,1))-.5:vec3(0.),small=vec3(by[3],by[4],by[5])-.5,M=normalize(N+lean_*.030+k2*.17*(1.-.5*hit.z)+small*.022);if(dot(M,d)>-.02)M=normalize(M-d*(dot(M,d)+.02));
    // Its star, mirrored in it.
    float F=.04+.96*pow(1.-max(0.,-dot(M,d)),5.),shown=st(-.02,.05,dot(N,S)),a_=acos(clamp(dot(reflect(d,M),S),-1.,1.));vec3 o_=F*shown*vec3(1.,.97,1.)*(420.*down(.056,.036,a_)+9.*exp(-a_*a_*120.)+.5*exp(-a_*a_*9.));
    vec3 R_=refract(d,M,1./1.5),T=vec3(1.-F),soak=vec3(1.5,1.2,.55);float most=leaves(P,R_),t=0.,j=hs(ivec3(ivec2(spot_),5));int veil_=0;float next=${VEILS[0]};const int MANY=14;
    for(int i=0;i<MANY+stays;i++){float a=(float(i)+j)/float(MANY),t1=min(most,1.5*a*a+.0015*float(i));vec3 q=P+R_*t1;float deep=1.-length(q);if(veil_<5&&deep>next){t1=min(most,next/max(.12,-dot(R_,N)));q=P+R_*t1;}
      // (Light comes in on the side of its star, goes on through, and is gathered on the far one, as in any ball of glass.)
      float in_=leaves(q,S),m_=dot(normalize(q),S);vec3 come=exp(-soak*in_*1.35)*(st(-.10,.35,m_)*.9+.10)+vec3(.20,.22,.80)*pow(max(0.,-m_),7.)*1.5*exp(-deep*3.);
      if(veil_<5&&deep>next){float n_=float(veil_);vec3 w=q*(1.+n_*.03)+vec3(0.,n_*.37,n_*.21)+lean_*.055+k2*.10,c=lines_(bent(w,px),n_,px*(1.+2./max(.1,flat_)));c*=c;float thick_=0.;for(int k=0;k<2+stays;k++)thick_+=n3(k==0?w*2.2+21.:w*5.+3.)*(k==0?.6:.4);float body=st(.44,.66,thick_),hold=body*(.06+.80*st(.020,.22,bright(c)))+.05*st(.1,.3,bright(c));o_+=T*c*(come*1.3+.002)*hold;T*=1.-hold*.80;veil_++;next=veil_==1?${VEILS[1]}:veil_==2?.050:veil_==3?${VEILS[3]}:${VEILS[4]};}
      T*=exp(-soak*max(0.,t1-t));t=max(t,t1);if(t1>=most||T.z<.02)break;}
    {T*=exp(-soak*max(0.,most-t));vec3 X=P+R_*most;float back_=max(0.,-dot(X,S)),seen_=1.;for(int k=0;k<2+stays;k++)seen_*=n3(k==0?X*9.:X*23.+4.);o_+=T*(vec3(.16,.26,1.)*pow(back_,5.)*.55+vec3(.55,.50,1.)*pow(back_,60.)*3.)*(.55+1.8*seen_);}
    // The walls of the great breaks, seen down through the glass, with the rings of the blow in them.
    for(int i=0;i<${BREAKS}+stays;i++){vec4 k=torn_(i);float v=dot(k.xyz,R_),s=(k.w-dot(k.xyz,P))/(abs(v)<1e-4?1e-4:v);if(s<.002||s>min(most,.5))continue;vec3 q=P+R_*s;if(!there_(q,i))continue;float deep=1.-length(q);vec3 come=exp(-soak*leaves(q,S)*1.2)*(st(-.10,.35,dot(normalize(q),S))*.9+.10);float is[3];for(int k=0;k<3+stays;k++)is[k]=n3(k==0?q*20.:k==1?q*9.+float(i):q*33.);float ring=.5+.5*cos(length(q-normalize(q)*.9-h3(ivec3(i,3,1))*.3)*110.+3.*is[0]),rag=st(.42,.66,is[1]*.6+is[2]*.4)*down(.22,.02,deep);o_+=exp(-soak*s*1.6)*(1.-F)*vec3(.34,.42,.98)*come*(.12+.88*ring*ring)*rag*.55;}
    // Its breaks, where they come up: hairs of light, and splinters along them.
    vec3 lit_=vec3(.55,.62,1.)*(st(-.04,.30,dot(N,S))*1.25+.006);float w1=.0007+.0030*pow(by[10],3.),p1=px*.8/max(.25,flat_),rough_=by[6]*.55+by[7]*.45;o_=mix(o_,lit_,down(w1+p1,.0,near_)*w1/(w1+p1)*(.45+.55*st(.35,.6,by[8])));
    float w2=.0005+.0016*(1.-hit.z);o_=mix(o_,lit_,down(w2+p1,.0,hit.x)*w2/(w2+p1)*.95);float dust_=(.25+.75*down(.0035,.0008,p1))*down(.022,.0,min(near_*1.6,hit.y>0.?hit.x*3.:9.))*st(.50,.72,rough_)+down(.10,.0,hit.y>0.?hit.z:1.)*.8;return mix(o_,lit_*(.5+.7*rough_),dust_*.34*st(.35,.65,by[9]));}`,
  // (There `own` is a colour, so it is turned out here.)
  turned: "vec3 facing_(vec3 v,vec3 sun_,float px,vec2 spot_){return glass_(own(v),own(vec3(0.,0.,-1.)),own(sun_),px,spot_);}",
  ground: "",
  // (Water, green and snow that he has brought there lie over it.)
  light: `{float bare_=(isSea||isLake?0.:1.)*down(.42,.05,grow)*(1.-st(.30,.62,min(col.r,col.g))*st(.05,.2,wat));o=mix(o,facing_(vec3(p,z),SUN,1./R,gl_FragCoord.xy)*vec3(.80,.68,.77),bare_*(1.-k1));tau*=st(.06,.12,air);}`,
  // (With next to no air there is no glow round it.)
  end: `if(r>1.)o*=st(.06,.12,air);`,
});
